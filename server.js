const express = require("express");
const http = require("http");
const path = require("path");
const { WebSocketServer } = require("ws");

const app = express();
app.get("/", (_, res) => res.sendFile(path.join(__dirname, "index.html")));
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const rooms = new Map();
const PAL = 8;
const now = () => Date.now();
const cur = (s) => s.time + (s.playing ? (now() - s.ts) / 1000 : 0);
const snap = (s) => ({ kind: s.kind, src: s.src, playing: s.playing, time: cur(s) });
const hasCid = (r, c) => [...r.clients].some((x) => x.cid === c);
const countOf = (r) => new Set([...r.clients].map((x) => x.cid)).size;
const out = (ws, m) => ws.readyState === 1 && ws.send(JSON.stringify(m));

function getRoom(id) {
  if (!rooms.has(id)) {
    rooms.set(id, {
      clients: new Set(), history: [], seq: 0, colors: new Map(), leave: new Map(), emptySince: null,
      state: { kind: null, src: null, playing: false, time: 0, ts: now() },
    });
  }
  const r = rooms.get(id);
  r.emptySince = null;
  return r;
}
function bc(room, msg, except) {
  const d = JSON.stringify(msg);
  for (const c of room.clients) if (c !== except && c.readyState === 1) c.send(d);
}

wss.on("connection", (ws) => {
  ws.alive = true;
  ws.on("pong", () => (ws.alive = true));
  ws.on("error", () => {});

  ws.on("message", (raw) => {
    let m;
    try { m = JSON.parse(raw); } catch { return; }
    if (m.t === "ping") return out(ws, { t: "pong" });

    if (m.t === "join") {
      if (ws.roomId) return;
      ws.roomId = String(m.room || "").slice(0, 40);
      ws.name = String(m.name || "Гость").slice(0, 30);
      ws.cid = String(m.cid || "").slice(0, 64) || Math.random().toString(36).slice(2);
      const room = getRoom(ws.roomId);
      let quick = false;
      // убираем «призрачное» старое соединение этого же человека
      for (const c of [...room.clients]) {
        if (c.cid === ws.cid) { c.replaced = true; room.clients.delete(c); try { c.terminate(); } catch {} quick = true; }
      }
      if (room.leave.has(ws.cid)) { clearTimeout(room.leave.get(ws.cid)); room.leave.delete(ws.cid); quick = true; }
      if (!room.colors.has(ws.cid)) room.colors.set(ws.cid, room.colors.size % PAL);
      ws.color = room.colors.get(ws.cid);
      room.clients.add(ws);
      out(ws, { t: "history", msgs: room.history });
      out(ws, { t: "state", state: snap(room.state) });
      if (!quick) bc(room, { t: "sys", text: ws.name + " зашёл(а)" }, ws);
      bc(room, { t: "count", n: countOf(room) });
      return;
    }

    const room = rooms.get(ws.roomId);
    if (!room) return;
    const s = room.state;

    if (m.t === "sync") out(ws, { t: "state", state: snap(s) });
    else if (m.t === "load") {
      if (m.kind === null) {
        Object.assign(s, { kind: null, src: null, playing: false, time: 0, ts: now() });
        bc(room, { t: "state", state: snap(s) });
        bc(room, { t: "sys", text: ws.name + " закрыл(а) видео" });
        return;
      }
      if (!["yt", "url", "file"].includes(m.kind)) return;
      const src = String(m.src || "").slice(0, 2000);
      if (m.kind === "yt" && !/^[\w-]{11}$/.test(src)) return;
      Object.assign(s, { kind: m.kind, src, playing: false, time: 0, ts: now() });
      bc(room, { t: "state", state: snap(s) });
      bc(room, { t: "sys", text: ws.name + " включил(а) новое видео" });
    } else if (m.t === "ctl") {
      if (!s.kind) return;
      Object.assign(s, { playing: !!m.playing, time: Number(m.time) || 0, ts: now() });
      bc(room, { t: "ctl", playing: s.playing, time: s.time }, ws);
    } else if (m.t === "chat") {
      const text = String(m.text || "").trim().slice(0, 1000);
      if (!text) return;
      let reply = null;
      if (m.replyTo) {
        const o = room.history.find((x) => x.id === m.replyTo);
        if (o) reply = { id: o.id, name: o.name, color: o.color, text: o.text.slice(0, 120) };
      }
      const msg = { id: ++room.seq, cid: ws.cid, name: ws.name, color: ws.color, text, reply, ts: now() };
      room.history.push(msg);
      if (room.history.length > 300) room.history.shift();
      bc(room, { t: "chat", ...msg });
    }
  });

  ws.on("close", () => {
    if (ws.replaced || !ws.roomId) return;
    const room = rooms.get(ws.roomId);
    if (!room) return;
    room.clients.delete(ws);
    bc(room, { t: "count", n: countOf(room) });
    if (!hasCid(room, ws.cid)) {
      clearTimeout(room.leave.get(ws.cid));
      room.leave.set(ws.cid, setTimeout(() => {
        room.leave.delete(ws.cid);
        if (!hasCid(room, ws.cid)) bc(room, { t: "sys", text: ws.name + " вышел(а)" });
      }, 10000));
    }
    if (room.clients.size === 0) {
      const s = room.state;
      s.time = cur(s); s.playing = false; s.ts = now();
      room.emptySince = now();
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

// пустые комнаты (с чатом и видео) живут 12 часов
setInterval(() => {
  for (const [id, r] of rooms) if (r.emptySince && now() - r.emptySince > 12 * 3600e3) rooms.delete(id);
}, 30 * 60e3);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log("Listening on " + PORT));
