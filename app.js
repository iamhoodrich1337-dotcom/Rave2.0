const $ = s => document.querySelector(s);
const FUR = ["#F6C9B0", "#D5CBEA", "#F2C4CE", "#CFC8C2", "#F4EADC", "#BFA796"];
const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };

/* ---------- котики ---------- */
function cat(p = "face", f = FUR[0], big = true) {
  const d = "#3A3640", pk = "#E59AAA";
  const eyes = p === "sleep" ? `<path d="M36 62q7 6 14 0M70 62q7 6 14 0" stroke="${d}" stroke-width="3" fill="none" stroke-linecap="round"/>`
    : (p === "happy" || p === "phones") ? `<path d="M36 65q7-9 14 0M70 65q7-9 14 0" stroke="${d}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`
    : `<g class="eye"><circle cx="43" cy="62" r="5.5" fill="${d}"/><circle cx="77" cy="62" r="5.5" fill="${d}"/><circle cx="45" cy="60" r="1.9" fill="#fff"/><circle cx="79" cy="60" r="1.9" fill="#fff"/></g>`;
  const body = p === "face" ? "" : `<path class="tail" d="M92 118c24 0 26-24 8-28" stroke="${f}" stroke-width="10" fill="none" stroke-linecap="round"/><ellipse cx="60" cy="108" rx="34" ry="22" fill="${f}"/><ellipse cx="46" cy="124" rx="9" ry="6" fill="${f}" stroke="${d}" stroke-opacity=".12"/><ellipse cx="74" cy="124" rx="9" ry="6" fill="${f}" stroke="${d}" stroke-opacity=".12"/>`;
  let extra = "";
  if (p === "sleep") extra = `<text x="92" y="26" font-family="Nunito" font-weight="800" font-size="16" fill="#8E86A8">z</text><text x="102" y="14" font-family="Nunito" font-weight="800" font-size="11" fill="#8E86A8">z</text>`;
  if (p === "phones") extra = `<path d="M18 60Q60-12 102 60" stroke="#6F5FA3" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="9" y="52" width="15" height="26" rx="7.5" fill="#B9ABE0"/><rect x="96" y="52" width="15" height="26" rx="7.5" fill="#B9ABE0"/>`;
  if (p === "hi") extra = `<ellipse class="wave" cx="100" cy="86" rx="8" ry="15" fill="${f}" stroke="${d}" stroke-opacity=".12"/>`;
  if (p === "empty") extra = `<circle cx="98" cy="22" r="14" fill="#E3DCF1"/><text x="98" y="29" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="20" fill="#6F5FA3">?</text>`;
  const sh = p === "watch" ? `<rect x="30" y="96" width="60" height="16" rx="6" fill="#3A3640" opacity=".85"/><path d="M52 100l12 4-12 4z" fill="#F6C9B0"/>` : "";
  return `<svg class="cat" viewBox="0 0 120 ${big ? 134 : 100}" aria-hidden="true">${body}<path d="M22 46 24 14 50 31Z M98 46 96 14 70 31Z" fill="${f}"/><path d="M28 38 29 22 41 31Z M92 38 91 22 79 31Z" fill="${pk}" opacity=".55"/><ellipse cx="60" cy="62" rx="40" ry="34" fill="${f}"/><circle cx="31" cy="73" r="6" fill="${pk}" opacity=".4"/><circle cx="89" cy="73" r="6" fill="${pk}" opacity=".4"/>${eyes}<path d="M56 70h8l-4 5Z" fill="${pk}"/><path d="M60 75q-4 5-9 3M60 75q4 5 9 3" stroke="${d}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M26 72l-12-3M26 78l-12 3M94 72l12-3M94 78l12 3" stroke="${d}" stroke-opacity=".35" stroke-width="1.6" stroke-linecap="round"/>${sh}${extra}</svg>`;
}
const ICON = {
  moon: '<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  link: '<svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
  share: '<svg viewBox="0 0 24 24"><path d="M12 15V3M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>',
  img: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="4"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-6-5-9 9"/></svg>',
  send: '<svg viewBox="0 0 24 24"><path d="M5 12l15-8-5 17-3-7z"/></svg>',
  play: '<svg viewBox="0 0 24 24" style="fill:currentColor"><path d="M8 5l11 7-11 7z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" style="fill:currentColor"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>',
  full: '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
};
const setIcon = (el, n) => { const old = el.querySelector(":scope > svg"); if (old) old.remove(); el.insertAdjacentHTML("afterbegin", ICON[n]); };
document.querySelectorAll("[data-i]").forEach(el => setIcon(el, el.dataset.i));
const avHTML = (i, st) => `<div class="av">${cat("face", FUR[i % 6], false)}${st ? `<i class="${st === "away" ? "away" : ""}"></i>` : ""}</div>`;
$("#logoCat").innerHTML = cat("face", FUR[0], false);
$("#heroCat").innerHTML = cat("hi", FUR[0]);
$("#emptyCat").innerHTML = cat("watch", FUR[1]);
$("#pickCat").innerHTML = cat("empty", FUR[2]);
$("#connCat").innerHTML = cat("sleep", FUR[0]);
[["watch", "Синхронный просмотр", "Пауза и перемотка у обоих сразу", 1], ["happy", "Уютный чат", "Ответы свайпом и быстрые реакции", 2], ["phones", "Фото", "Присылайте снимки прямо в чат", 3], ["sleep", "Комнаты по коду", "Без регистрации, просто код", 0]].forEach(([p, t, s, i], n) => {
  const d = document.createElement("div"); d.className = "feat"; d.style.animationDelay = n * 0.08 + "s";
  d.innerHTML = cat(p, FUR[i], false) + `<b>${t}</b><span>${s}</span>`; $("#feats").append(d);
});

/* ---------- тема ---------- */
function theme(t) { document.documentElement.dataset.theme = t; store.set("theme", t); document.querySelector('meta[name=theme-color]').content = t === "dark" ? "#26242B" : "#FBF6EF"; }
theme(store.get("theme") || "light");
["#th1", "#th2"].forEach(s => $(s).onclick = () => theme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));

let tt; function toast(t) { const e = $("#toast"); e.textContent = t; e.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => e.classList.remove("on"), 3200); }

/* ---------- вход ---------- */
let cid = store.get("cid"); if (!cid) { cid = Math.random().toString(36).slice(2) + Date.now().toString(36); store.set("cid", cid); }
let myAv = parseInt(store.get("av")) || 0, me = "", room = "", myAvFinal = 0;
const avs = $("#avs");
FUR.forEach((c, i) => { const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", "Котик " + (i + 1)); b.innerHTML = cat("face", c, false); b.onclick = () => { myAv = i; paint(); }; avs.append(b); });
const paint = () => [...avs.children].forEach((b, i) => b.setAttribute("aria-pressed", i === myAv));
paint();
$("#name").value = store.get("name") || "";
const qr = new URLSearchParams(location.search).get("r"); if (qr) $("#room").value = qr;
const WORDS = ["плед", "мур", "кекс", "пушок", "чай", "лапка", "мяу", "тапки", "клубок"];
$("#create").onclick = () => enter(WORDS[Math.random() * WORDS.length | 0] + "-" + (10 + Math.random() * 90 | 0));
$("#join").onclick = () => enter($("#room").value);
$("#room").addEventListener("keydown", e => e.key === "Enter" && enter($("#room").value));
function enter(code) {
  code = String(code).trim().toLowerCase();
  const name = $("#name").value.trim();
  if (!name) { $("#err").textContent = "Напиши, как тебя зовут"; return $("#name").focus(); }
  if (!code) { $("#err").textContent = "Введи код комнаты или нажми «Создать»"; return $("#room").focus(); }
  me = name; room = code; store.set("name", me); store.set("av", myAv);
  history.replaceState(null, "", "?r=" + encodeURIComponent(room));
  $("#home").hidden = true; $("#roomv").hidden = false; fit(); stageSize();
  $("#rt").textContent = "Комната"; $("#rc").textContent = room;
  connect();
}
$("#back").onclick = () => { location.href = "/"; };
$("#copy").onclick = async () => { try { await navigator.clipboard.writeText(room); toast("Код скопирован"); } catch { toast("Код: " + room); } };
$("#share").onclick = async () => {
  const url = location.origin + "/?r=" + encodeURIComponent(room);
  if (navigator.share) { try { await navigator.share({ title: "Смотрим вместе", text: "Заходи в нашу комнату", url }); } catch {} }
  else { try { await navigator.clipboard.writeText(url); toast("Ссылка скопирована"); } catch { prompt("Ссылка:", url); } }
};

/* ---------- размеры и клавиатура ---------- */
const vv = window.visualViewport, rv = $("#roomv");
let baseH = 0, lastW = 0, lastFit = "", fitQ = 0;
function fitNow() {
  fitQ = 0;
  const h = Math.round(vv ? vv.height : innerHeight), top = Math.round(vv ? vv.offsetTop : 0), k = h + "/" + top;
  if (k === lastFit) return; lastFit = k;
  rv.style.height = h + "px"; rv.style.top = top + "px";
  rv.style.setProperty("--stage-t", Math.round(Math.max(90, Math.min(h * 0.3, (innerWidth - 24) * 9 / 16))) + "px");
  if (rv.classList.contains("typing")) toBottom();
}
const fit = () => { if (!fitQ) fitQ = requestAnimationFrame(fitNow); };
function stageSize() {
  const w = Math.min(innerWidth, 1200) - 24, h = Math.max(innerHeight, vv ? vv.height : 0);
  if (w !== lastW || h > baseH) { lastW = w; baseH = h; rv.style.setProperty("--stage", Math.round(Math.min(w * 9 / 16, baseH * 0.4)) + "px"); }
}
if (vv) { vv.addEventListener("resize", fit); vv.addEventListener("scroll", fit); }
addEventListener("resize", () => { fit(); stageSize(); });
const ct = $("#ct");
const ctText = () => ct.value.replace(/\s+/g, " ").trim().slice(0, 1000);
const toBottom = () => { box.scrollTop = box.scrollHeight; };
const canFS = window.CSS && CSS.supports && CSS.supports("field-sizing", "content");
const grow = () => { if (canFS) return; ct.style.height = "auto"; ct.style.height = Math.min(ct.scrollHeight, 96) + "px"; };
ct.addEventListener("input", grow);
ct.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); $("#cf .send").click(); } });
ct.addEventListener("beforeinput", e => { if (e.inputType === "insertParagraph" || e.inputType === "insertLineBreak") { e.preventDefault(); $("#cf .send").click(); } });
ct.addEventListener("focus", () => { rv.classList.add("typing"); fit(); setTimeout(toBottom, 120); setTimeout(toBottom, 380); });
ct.addEventListener("blur", () => setTimeout(() => { if (document.activeElement !== ct) rv.classList.remove("typing"); }, 150));
$("#cf .send").addEventListener("mousedown", e => e.preventDefault());

/* ---------- соединение ---------- */
let ws = null, online = false, lastRx = 0, ready = false;
function send(o) { if (ws && ws.readyState === 1) { ws.send(JSON.stringify(o)); return true; } return false; }
function setSync(s) { const e = $("#sync"); e.dataset.s = s; e.querySelector("em").textContent = s === "ok" ? "Синхронно" : s === "sync" ? "Подстраиваемся…" : "Нет связи"; }
function connect() {
  const sock = new WebSocket((location.protocol === "https:" ? "wss://" : "ws://") + location.host);
  ws = sock;
  sock.onopen = () => { lastRx = Date.now(); online = true; setSync("sync"); send({ t: "join", room, name: me, cid, av: myAv }); };
  sock.onmessage = e => { lastRx = Date.now(); handle(JSON.parse(e.data)); };
  sock.onclose = () => { if (ws !== sock) return; online = false; setSync("off"); if (ready) toast("Связь потеряна, переподключаемся…"); setTimeout(connect, 1500); };
}
function reconnect() { if (ws) { ws.onclose = null; ws.onmessage = null; try { ws.close(); } catch {} } online = false; setSync("off"); connect(); }
setInterval(() => { if (!ws || $("#roomv").hidden) return; if (ws.readyState === 1) { if (Date.now() - lastRx > 35000) reconnect(); else send({ t: "ping" }); } else if (ws.readyState === 3) reconnect(); }, 10000);
document.addEventListener("visibilitychange", () => {
  if ($("#roomv").hidden) return;
  send({ t: "status", s: document.hidden ? "away" : "online" });
  if (!document.hidden && (!ws || ws.readyState !== 1 || Date.now() - lastRx > 20000)) reconnect(); else if (!document.hidden) send({ t: "sync" });
});
addEventListener("online", () => !$("#roomv").hidden && reconnect());

function handle(m) {
  if (m.t === "me") { myAvFinal = m.av; }
  else if (m.t === "history") { renderHistory(m.msgs); ready = true; $("#conn").hidden = true; setSync("ok"); }
  else if (m.t === "state") onState(m.state);
  else if (m.t === "ctl") { target = { ...target, playing: m.playing, time: m.time, at: Date.now() }; applyTarget(); }
  else if (m.t === "chat") addChat(m, false);
  else if (m.t === "sys") addSys(m.text);
  else if (m.t === "members") renderMembers(m.list);
}
function renderMembers(list) {
  $("#stack").innerHTML = list.slice(0, 4).map(x => avHTML(x.av, x.s)).join("");
  $("#members").innerHTML = list.map(x => `<div class="chip">${avHTML(x.av, x.s)}<span></span><small>${x.s === "away" ? "отошёл(а)" : "в сети"}</small></div>`).join("");
  [...$("#members").children].forEach((c, i) => c.querySelector("span").textContent = list[i].name + (list[i].cid === cid ? " (вы)" : ""));
}

/* ---------- чат ---------- */
const box = $("#msgs"), msgs = new Map(), els = new Map(); let replyTo = null;
const nearBottom = () => box.scrollHeight - box.scrollTop - box.clientHeight < 140;
const hhmm = ts => new Date(ts).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
function emptyState() { if (!box.children.length) box.innerHTML = `<div class="empt">${cat("sleep", FUR[0])}<div><b>Здесь пока тихо</b></div><small>Напишите первое сообщение</small></div>`; }
function dropEmpty() { const e = box.querySelector(".empt"); if (e) e.remove(); }
function addSys(t) { dropEmpty(); const d = document.createElement("div"); d.className = "m sys"; d.textContent = t; box.append(d); if (nearBottom()) box.scrollTop = box.scrollHeight; }
function addChat(m, quiet) {
  dropEmpty(); const near = nearBottom(), mine = m.cid === cid;
  const d = document.createElement("div"); d.className = "m " + (mine ? "me" : "them"); d.dataset.id = m.id; if (quiet) d.style.animation = "none";
  if (!mine) d.insertAdjacentHTML("beforeend", avHTML(m.av));
  const b = document.createElement("div"); b.className = "bub";
  if (!mine) { const n = document.createElement("div"); n.className = "nm n" + (m.av % 6); n.textContent = m.name; b.append(n); }
  if (m.reply) { const q = document.createElement("div"); q.className = "rq"; q.dataset.rid = m.reply.id; const qb = document.createElement("b"); qb.className = "n" + (m.reply.av % 6); qb.textContent = m.reply.name; q.append(qb, document.createTextNode(m.reply.text)); b.append(q); }
  if (m.img) { const i = document.createElement("img"); i.src = m.img; i.alt = "Фото"; i.onclick = () => { $("#viewer img").src = m.img; $("#viewer").hidden = false; }; i.onload = () => { if (near || mine) box.scrollTop = box.scrollHeight; }; b.append(i); }
  else if (m.gone) { const g = document.createElement("div"); g.className = "gone"; g.textContent = "Фото удалено (хранятся последние 12)"; b.append(g); }
  if (m.text) { const t = document.createElement("div"); t.textContent = m.text; b.append(t); }
  const tm = document.createElement("div"); tm.className = "tm"; tm.textContent = hhmm(m.ts); b.append(tm);
  d.append(b); box.append(d); msgs.set(m.id, m); els.set(m.id, d);
  if (!quiet && (near || mine)) box.scrollTop = box.scrollHeight;
}
function renderHistory(list) { box.innerHTML = ""; msgs.clear(); els.clear(); list.forEach(m => addChat(m, true)); emptyState(); box.scrollTop = box.scrollHeight; }
function setReply(id) {
  const m = msgs.get(+id); if (!m) return; replyTo = m; const r = $("#rtxt"); r.textContent = "";
  const b = document.createElement("b"); b.textContent = m.name + ": "; r.append(b, document.createTextNode(m.text || "Фото")); $("#rbar").hidden = false; ct.focus();
}
$("#rx").onclick = () => { replyTo = null; $("#rbar").hidden = true; };
box.addEventListener("click", e => { const q = e.target.closest(".rq"); if (!q) return; const el = els.get(+q.dataset.rid); if (el) { el.scrollIntoView({ block: "center", behavior: "smooth" }); el.classList.add("flash"); setTimeout(() => el.classList.remove("flash"), 1200); } });
let sw = null, sx = 0, sy = 0, sdx = 0;
box.addEventListener("touchstart", e => { sw = e.target.closest(".m:not(.sys) .bub"); if (!sw) return; sx = e.touches[0].clientX; sy = e.touches[0].clientY; sdx = 0; sw.style.transition = "none"; }, { passive: true });
box.addEventListener("touchmove", e => { if (!sw) return; const dx = e.touches[0].clientX - sx, dy = e.touches[0].clientY - sy; if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 10) { sw.style.transform = ""; sw = null; return; } sdx = Math.max(0, Math.min(dx, 70)); sw.style.transform = "translateX(" + sdx + "px)"; }, { passive: true });
box.addEventListener("touchend", () => { if (!sw) return; sw.style.transition = ""; sw.style.transform = ""; if (sdx >= 50) setReply(sw.closest(".m").dataset.id); sw = null; });
$("#viewer").onclick = () => $("#viewer").hidden = true;
$("#cf").onsubmit = e => {
  e.preventDefault(); const t = ctText(); if (!t) return;
  if (!send({ t: "chat", text: t, replyTo: replyTo ? replyTo.id : null })) return toast("Нет связи, сообщение не отправлено");
  ct.value = ""; grow(); replyTo = null; $("#rbar").hidden = true; ct.focus({ preventScroll: true });
};
$("#img").onchange = e => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; if (!f.type.startsWith("image/")) return toast("Это не картинка"); sendImg(f); };
function sendImg(file) {
  const r = new FileReader();
  r.onerror = () => toast("Не удалось прочитать фото");
  r.onload = () => { const im = new Image(); im.onerror = () => toast("Этот формат фото не открывается"); im.onload = () => {
    const k = Math.min(1, 1280 / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = im.width * k | 0; c.height = im.height * k | 0;
    c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
    let q = .8, u = c.toDataURL("image/jpeg", q); while (u.length > 900000 && q > .4) { q -= .1; u = c.toDataURL("image/jpeg", q); }
    if (u.length > 900000) return toast("Фото слишком большое");
    if (send({ t: "chat", img: u, text: "", replyTo: replyTo ? replyTo.id : null })) { replyTo = null; $("#rbar").hidden = true; } else toast("Нет связи, фото не отправлено");
  }; im.src = r.result; };
  r.readAsDataURL(file);
}

/* ---------- видео ---------- */
const vid = $("#vid");
let kind = null, src = null, yt = null, ytReady = false, ytWanted = null, ytLoaded = null, localReady = false, lock = false, lockT = 0, emitAt = 0, lastSample = null;
let target = { kind: null, src: null, playing: false, time: 0, at: 0 };
const expected = () => target.time + (target.playing ? (Date.now() - target.at) / 1000 : 0);
const setLock = (ms = 900) => { lock = true; clearTimeout(lockT); lockT = setTimeout(() => lock = false, ms); };
function show(w) { $("#empty").hidden = w !== "empty"; $("#ytw").hidden = w !== "yt"; vid.hidden = w !== "vid"; $("#pick").hidden = w !== "pick"; $("#tap").hidden = true; $("#ctl").hidden = w !== "vid"; $("#stop").hidden = w === "empty"; }
const ytId = u => { const m = u.match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/); return m ? m[1] : null; };
$("#stop").onclick = () => send({ t: "load", kind: null });
$("#load").onsubmit = e => { e.preventDefault(); const u = $("#url").value.trim(); if (!u) return; const id = ytId(u); if (!id && !/^https?:\/\//i.test(u)) return toast("Нужна ссылка на YouTube или на видео-файл"); send(id ? { t: "load", kind: "yt", src: id } : { t: "load", kind: "url", src: u }); $("#url").value = ""; };
function pickFile(f, announce) { vid.src = URL.createObjectURL(f); localReady = true; kind = "file"; src = f.name; if (ytReady) yt.pauseVideo(); show("vid"); if (announce) send({ t: "load", kind: "file", src: f.name }); else applyTarget(); }
$("#file").onchange = e => { if (e.target.files[0]) pickFile(e.target.files[0], true); e.target.value = ""; };
$("#file2").onchange = e => { if (e.target.files[0]) pickFile(e.target.files[0], false); e.target.value = ""; };
vid.addEventListener("error", () => toast("Это видео не открывается. Лучше всего подходит MP4 (H.264)"));
vid.addEventListener("playing", () => { $("#tap").hidden = true; setIcon($("#cplay"), "pause"); });
vid.addEventListener("pause", () => setIcon($("#cplay"), "play"));
$("#tap").onclick = () => { $("#tap").hidden = true; applyTarget(); };
const fmt = s => { s = Math.max(0, s | 0); const h = s / 3600 | 0, m = (s % 3600) / 60 | 0; return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(s % 60).padStart(2, "0"); };
vid.addEventListener("timeupdate", () => { if (vid.duration) { $("#cseek").value = vid.currentTime / vid.duration * 1000; $("#ctime").textContent = fmt(vid.currentTime) + " / " + fmt(vid.duration); } });
$("#cplay").onclick = () => vid.paused ? vid.play().catch(() => {}) : vid.pause();
$("#cseek").oninput = e => { if (vid.duration) vid.currentTime = e.target.value / 1000 * vid.duration; };
$("#cfull").onclick = () => { const f = vid.requestFullscreen || vid.webkitRequestFullscreen || vid.webkitEnterFullscreen; if (f) f.call(vid); };

function onState(s) {
  target = { kind: s.kind, src: s.src, playing: s.playing, time: s.time, at: Date.now() };
  if (!s.kind) { if (kind) { kind = src = null; if (ytReady) yt.pauseVideo(); vid.pause(); } show("empty"); return; }
  if (s.kind !== kind || s.src !== src) { kind = s.kind; src = s.src; startMedia(); } else applyTarget();
}
function startMedia() {
  if (kind === "yt") { vid.pause(); loadYT(src); return; }
  if (ytReady) yt.pauseVideo();
  if (kind === "url") { localReady = true; show("vid"); vid.src = src; applyTarget(); }
  else { localReady = false; vid.pause(); $("#pickt").textContent = "Выберите на своём устройстве тот же файл: " + src; show("pick"); }
}
function loadYT(id) {
  ytWanted = id; show("yt");
  if (!(window.YT && YT.Player)) return void setTimeout(() => loadYT(ytWanted), 300);
  if (!yt) { ytLoaded = id; yt = new YT.Player("yt", { videoId: id, playerVars: { playsinline: 1, start: Math.floor(Math.max(0, expected())) }, events: { onReady: () => { ytReady = true; pushYT(); }, onStateChange: ytState, onError: () => toast("YouTube не разрешает показать это видео. Попробуйте другое") } }); }
  else if (ytReady) pushYT();
}
function pushYT() { if (ytLoaded !== ytWanted) { ytLoaded = ytWanted; setLock(2500); yt.loadVideoById({ videoId: ytWanted, startSeconds: Math.max(0, expected()) }); setTimeout(applyTarget, 1200); } else applyTarget(); }
const whenReady = fn => { if (vid.readyState >= 1) fn(); else vid.addEventListener("loadedmetadata", fn, { once: true }); };
function applyTarget() {
  if (!target.kind) return;
  const t = expected(); setSync("sync"); setTimeout(() => setSync(online ? "ok" : "off"), 1300);
  if (kind === "yt") { if (!ytReady) return; setLock(); if (Math.abs(yt.getCurrentTime() - t) > 1) yt.seekTo(t, true); target.playing ? yt.playVideo() : yt.pauseVideo(); }
  else if ((kind === "url" || kind === "file") && localReady) whenReady(() => { setLock(); const t2 = expected(); if (Math.abs(vid.currentTime - t2) > 1) vid.currentTime = t2; if (target.playing) vid.play().catch(() => $("#tap").hidden = false); else vid.pause(); });
}
function emit(playing, time) { target = { ...target, playing, time, at: Date.now() }; emitAt = Date.now(); send({ t: "ctl", playing, time }); }
function vidEv(ev) {
  if (lock || (kind !== "url" && kind !== "file")) return;
  const t = vid.currentTime, playing = !vid.paused, ex = expected();
  if (ev !== "seeked") { if (playing === target.playing) { if (playing && Math.abs(t - ex) > 1.5) { setLock(); vid.currentTime = ex; } return; } emit(playing, t); }
  else if (Math.abs(t - ex) > 1.5) emit(playing, t);
}
["play", "pause", "seeked"].forEach(n => vid.addEventListener(n, () => vidEv(n)));
function ytState(e) {
  if (lock || kind !== "yt" || (e.data !== 1 && e.data !== 2)) return;
  const playing = e.data === 1, t = yt.getCurrentTime();
  if (playing === target.playing) { const ex = expected(); if (playing && Math.abs(t - ex) > 1.5) { setLock(); yt.seekTo(ex, true); } return; }
  emit(playing, t);
}
setInterval(() => {
  if (kind !== "yt" || !ytReady || lock) { lastSample = null; return; }
  const st = yt.getPlayerState(), t = yt.getCurrentTime(), n = Date.now();
  if ((st === 1 || st === 2) && lastSample) { const ex = lastSample.t + (lastSample.st === 1 ? (n - lastSample.at) / 1000 : 0); if (Math.abs(t - ex) > 1.5) emit(st === 1, t); }
  lastSample = (st === 1 || st === 2) ? { t, st, at: n } : null;
}, 1000);
setInterval(() => {
  if (!target.kind || lock || !target.playing || Date.now() - emitAt < 3000) return;
  const ex = expected();
  if (kind === "yt" && ytReady && yt.getPlayerState() === 1 && Math.abs(yt.getCurrentTime() - ex) > 3) { setLock(); yt.seekTo(ex, true); }
  else if ((kind === "url" || kind === "file") && localReady && !vid.paused && Math.abs(vid.currentTime - ex) > 3) { setLock(); vid.currentTime = ex; }
}, 4000);
