const express = require("express");
const http = require("http");
const path = require("path");
const { WebSocketServer } = require("ws");

const app = express();
const f = (n) => (_, res) => res.sendFile(path.join(__dirname, n));
app.get("/", f("index.html"));
app.get("/style.css", f("style.css"));
app.get("/app.js", f("app.js"));
const server = http.createServer(app);
const wss = new WebSocketServer({ server, maxPayload: 3 * 1024 * 1024 });

const rooms = new Map();
const now = () => Date.now();
const cur = (s) => s.time + (s.playing ? (now() - s.ts) / 1000 : 0);
const snap = (s) => ({ kind: s.kind, src: s.src, playing: s.playing, time: cur(s) });
const hasCid = (r, c) => [...r.clients].some((x) => x.cid === c);
const out = (ws, m) => ws.readyState === 1 && ws.send(JSON.stringify(m));

function getRoom(id) {
  if (!rooms.has(id)) rooms.set(id, { clients: new Set(), history: [], seq: 0, leave: new Map(), emptySince: null, state: { kind: null, src: null, playing: false, time: 0, ts: now() } });
  const r = rooms.get(id); r.emptySince = null; return r;
}
function bc(room, msg, except) {
  const d = JSON.stringify(msg);
  for (const c of room.clients) if (c !== except && c.readyState === 1) c.send(d);
}
function members(room) {
  const m = new Map();
  for (const c of room.clients) m.set(c.cid, { cid: c.cid, name: c.name, av: c.av, s: c.status });
  return [...m.values()];
}
const pushMembers = (room) => bc(room, { t: "members", list: members(room) });

wss.on("connection", (ws) => {
  ws.alive = true; ws.status = "online";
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
      for (const c of [...room.clients]) if (c.cid === ws.cid) { c.replaced = true; room.clients.delete(c); try { c.terminate(); } catch {} quick = true; }
      if (room.leave.has(ws.cid)) { clearTimeout(room.leave.get(ws.cid)); room.leave.delete(ws.cid); quick = true; }
      const taken = new Set([...room.clients].map((c) => c.av));
      let av = Math.max(0, Math.min(5, parseInt(m.av) || 0));
      if (taken.has(av)) for (let i = 0; i < 6; i++) if (!taken.has(i)) { av = i; break; }
      ws.av = av;
      room.clients.add(ws);
      out(ws, { t: "me", av });
      out(ws, { t: "history", msgs: room.history });
      out(ws, { t: "state", state: snap(room.state) });
      if (!quick) bc(room, { t: "sys", text: ws.name + " зашёл(а)" }, ws);
      pushMembers(room);
      return;
    }

    const room = rooms.get(ws.roomId);
    if (!room) return;
    const s = room.state;

    if (m.t === "status") { ws.status = m.s === "away" ? "away" : "online"; pushMembers(room); }
    else if (m.t === "sync") out(ws, { t: "state", state: snap(s) });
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
      let img = null;
      if (typeof m.img === "string" && m.img.length < 1200000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(m.img)) img = m.img;
      if (!text && !img) return;
      let reply = null;
      if (m.replyTo) {
        const o = room.history.find((x) => x.id === m.replyTo);
        if (o) reply = { id: o.id, name: o.name, av: o.av, text: o.text ? o.text.slice(0, 120) : "Фото" };
      }
      const msg = { id: ++room.seq, cid: ws.cid, name: ws.name, av: ws.av, text, img, reply, ts: now() };
      room.history.push(msg);
      if (room.history.length > 300) room.history.shift();
      // храним не больше 12 последних фото, чтобы не раздувать память
      const withImg = room.history.filter((x) => x.img);
      withImg.slice(0, Math.max(0, withImg.length - 12)).forEach((x) => { x.img = null; x.gone = true; });
      bc(room, { t: "chat", ...msg });
    }
  });

  ws.on("close", () => {
    if (ws.replaced || !ws.roomId) return;
    const room = rooms.get(ws.roomId);
    if (!room) return;
    room.clients.delete(ws);
    pushMembers(room);
    if (!hasCid(room, ws.cid)) {
      clearTimeout(room.leave.get(ws.cid));
      room.leave.set(ws.cid, setTimeout(() => {
        room.leave.delete(ws.cid);
        if (!hasCid(room, ws.cid)) bc(room, { t: "sys", text: ws.name + " вышел(а)" });
      }, 10000));
    }
    if (room.clients.size === 0) { const s = room.state; s.time = cur(s); s.playing = false; s.ts = now(); room.emptySince = now(); }
  });
});

setInterval(() => { for (const ws of wss.clients) { if (!ws.alive) { ws.terminate(); continue; } ws.alive = false; ws.ping(); } }, 30000);
setInterval(() => { for (const [id, r] of rooms) if (r.emptySince && now() - r.emptySince > 12 * 3600e3) rooms.delete(id); }, 30 * 60e3);

server.listen(process.env.PORT || 3000, () => console.log("Listening"));
