const express = require("express");
const http = require("http");
const path = require("path");
const { WebSocketServer } = require("ws");

const app = express();
app.get("/", (_, res) => res.sendFile(path.join(__dirname, "index.html")));

const server = http.createServer(app);
const wss = new WebSocketServer({ server });
const rooms = new Map();

const now = () => Date.now();
const curTime = (s) => s.time + (s.playing ? (now() - s.ts) / 1000 : 0);

function getRoom(id) {
  if (!rooms.has(id)) {
    rooms.set(id, { clients: new Set(), state: { kind: null, src: null, playing: false, time: 0, ts: now() } });
  }
  return rooms.get(id);
}

function broadcast(room, msg, except) {
  const data = JSON.stringify(msg);
  for (const c of room.clients) if (c !== except && c.readyState === 1) c.send(data);
}

function snapshot(s) {
  return { kind: s.kind, src: s.src, playing: s.playing, time: curTime(s) };
}

wss.on("connection", (ws) => {
  ws.alive = true;
  ws.on("pong", () => (ws.alive = true));

  ws.on("message", (raw) => {
    let m;
    try { m = JSON.parse(raw); } catch { return; }

    if (m.t === "join") {
      ws.roomId = String(m.room || "").slice(0, 40);
      ws.name = String(m.name || "Гость").slice(0, 30);
      const room = getRoom(ws.roomId);
      room.clients.add(ws);
      ws.send(JSON.stringify({ t: "state", state: snapshot(room.state) }));
      broadcast(room, { t: "sys", text: ws.name + " зашёл(а)" }, ws);
      broadcast(room, { t: "count", n: room.clients.size });
      return;
    }

    const room = rooms.get(ws.roomId);
    if (!room) return;
    const s = room.state;

    if (m.t === "sync") {
      ws.send(JSON.stringify({ t: "state", state: snapshot(s) }));
    } else if (m.t === "load") {
      Object.assign(s, { kind: m.kind, src: String(m.src), playing: false, time: 0, ts: now() });
      broadcast(room, { t: "state", state: snapshot(s) });
      broadcast(room, { t: "sys", text: ws.name + " включил(а) новое видео" });
    } else if (m.t === "ctl") {
      Object.assign(s, { playing: !!m.playing, time: Number(m.time) || 0, ts: now() });
      broadcast(room, { t: "ctl", playing: s.playing, time: s.time }, ws);
    } else if (m.t === "chat") {
      broadcast(room, { t: "chat", name: ws.name, text: String(m.text || "").slice(0, 500) });
    }
  });

  ws.on("close", () => {
    const room = rooms.get(ws.roomId);
    if (!room) return;
    room.clients.delete(ws);
    if (room.clients.size === 0) rooms.delete(ws.roomId);
    else {
      broadcast(room, { t: "sys", text: ws.name + " вышел(а)" });
      broadcast(room, { t: "count", n: room.clients.size });
    }
  });
});

setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.alive) { ws.terminate(); continue; }
    ws.alive = false;
    ws.ping();
  }
}, 30000);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log("Listening on " + PORT));
