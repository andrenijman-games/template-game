// Dots: move with the arrow keys. Alone it runs entirely in the page; with
// ?room=CODE it joins that room on the relay and draws everyone in it.
import "./style.css";
import { FIELD, type Dot, type ServerMsg } from "./shared/protocol.ts";

const canvas = document.querySelector<HTMLCanvasElement>("#field")!;
const status = document.querySelector<HTMLParagraphElement>("#status")!;
const ctx = canvas.getContext("2d")!;
canvas.width = FIELD.width;
canvas.height = FIELD.height;

// The relay sits beside the game: x.andrenijman.com → x-relay.andrenijman.com.
// Local development talks to `npm run relay:dev`. If the registry gives the
// relay another address, set VITE_RELAY_URL (e.g. in .env.production).
function relayUrl(room: string): string {
  const { hostname } = location;
  const base = import.meta.env.VITE_RELAY_URL
    ?? (hostname === "localhost" || hostname === "127.0.0.1"
      ? "ws://localhost:8787"
      : `wss://${hostname.replace(/^([^.]+)\./, "$1-relay.")}`);
  return `${base}/ws?room=${encodeURIComponent(room)}`;
}

const me: Dot = { id: "me", name: "you", x: FIELD.width / 2, y: FIELD.height / 2, hue: 200 };
let dots: Dot[] = [me];
let myId = "me";
let socket: WebSocket | null = null;

const room = new URLSearchParams(location.search).get("room");
if (room) {
  socket = new WebSocket(relayUrl(room));
  socket.onopen = () => {
    status.textContent = `Room ${room.toUpperCase()}`;
    socket!.send(JSON.stringify({ t: "hello", name: localStorage.getItem("name") ?? "player" }));
  };
  socket.onmessage = (e) => {
    const msg = JSON.parse(e.data) as ServerMsg;
    if (msg.t === "full") status.textContent = "That room is full.";
    else {
      dots = msg.dots;
      myId = msg.you;
    }
  };
  socket.onclose = () => (status.textContent = "Disconnected. Reload to rejoin.");
} else {
  status.textContent = "Playing alone. Add ?room=ABCD to the address to play with friends.";
}

const held = new Set<string>();
addEventListener("keydown", (e) => held.add(e.key));
addEventListener("keyup", (e) => held.delete(e.key));

let last = performance.now();
let sent = 0;
function frame(now: number) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const self = dots.find((d) => d.id === myId) ?? me;
  const speed = 220 * dt;
  const dx = (held.has("ArrowRight") ? 1 : 0) - (held.has("ArrowLeft") ? 1 : 0);
  const dy = (held.has("ArrowDown") ? 1 : 0) - (held.has("ArrowUp") ? 1 : 0);
  if (dx || dy) {
    self.x = Math.min(FIELD.width, Math.max(0, self.x + dx * speed));
    self.y = Math.min(FIELD.height, Math.max(0, self.y + dy * speed));
    // Twenty updates a second is plenty for a dot.
    if (socket?.readyState === WebSocket.OPEN && now - sent > 50) {
      socket.send(JSON.stringify({ t: "move", x: self.x, y: self.y }));
      sent = now;
    }
  }
  ctx.fillStyle = "#14161c";
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  for (const d of dots) {
    ctx.fillStyle = `hsl(${d.hue} 80% 60%)`;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.id === myId ? 14 : 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#c9ccd6";
    ctx.font = "12px system-ui";
    ctx.textAlign = "center";
    ctx.fillText(d.name, d.x, d.y + 28);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
