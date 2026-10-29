// The relay: one Durable Object per room code, holding that room's sockets.
//   GET /ws?room=CODE   join (or start) a room over a WebSocket
//   GET /health         200 when the relay is up; the platform checks it after a deploy
//
// The platform deploys this with ALLOWED_ORIGINS set to the game's own
// address, and every upgrade is checked against it, so other sites can't open
// rooms here. Sockets use the hibernation API: an idle room costs nothing.

import { DurableObject } from "cloudflare:workers";
import { MAX_PLAYERS, ROOM_CODE, parseClientMsg, type Dot, type ServerMsg } from "../shared/protocol.ts";

export interface Env {
  ROOMS: DurableObjectNamespace<Room>;
  /** Comma-separated; set by the platform. Localhost is always allowed for development. */
  ALLOWED_ORIGINS?: string;
}

function originAllowed(origin: string | null, env: Env): boolean {
  if (!origin) return false;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return true;
  return (env.ALLOWED_ORIGINS ?? "").split(",").map((s) => s.trim()).includes(origin);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/health") return new Response("ok");
    if (url.pathname !== "/ws") return new Response("Not found", { status: 404 });
    if (request.headers.get("Upgrade") !== "websocket") return new Response("Expected a WebSocket", { status: 426 });
    if (!originAllowed(request.headers.get("Origin"), env)) return new Response("Origin not allowed", { status: 403 });
    const room = (url.searchParams.get("room") ?? "").toUpperCase();
    if (!ROOM_CODE.test(room)) return new Response("Bad room code", { status: 400 });
    return env.ROOMS.get(env.ROOMS.idFromName(room)).fetch(request);
  },
} satisfies ExportedHandler<Env>;

export class Room extends DurableObject<Env> {
  async fetch(): Promise<Response> {
    const { 0: client, 1: server } = new WebSocketPair();
    if (this.ctx.getWebSockets().length >= MAX_PLAYERS) {
      this.ctx.acceptWebSocket(server);
      server.send(JSON.stringify({ t: "full" } satisfies ServerMsg));
      server.close(1013, "room full");
      return new Response(null, { status: 101, webSocket: client });
    }
    const dot: Dot = { id: crypto.randomUUID().slice(0, 8), name: "player", x: 400, y: 225, hue: Math.floor(Math.random() * 360) };
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment(dot);
    this.broadcast();
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer): Promise<void> {
    if (typeof raw !== "string") return;
    const msg = parseClientMsg(raw);
    if (!msg) return;
    const dot = ws.deserializeAttachment() as Dot;
    if (msg.t === "move") Object.assign(dot, { x: msg.x, y: msg.y });
    else dot.name = msg.name;
    ws.serializeAttachment(dot);
    this.broadcast();
  }

  async webSocketClose(): Promise<void> {
    this.broadcast();
  }

  private broadcast(): void {
    const sockets = this.ctx.getWebSockets().filter((ws) => ws.readyState === WebSocket.OPEN);
    const dots = sockets.map((ws) => ws.deserializeAttachment() as Dot);
    for (const ws of sockets) {
      const you = (ws.deserializeAttachment() as Dot).id;
      ws.send(JSON.stringify({ t: "state", you, dots } satisfies ServerMsg));
    }
  }
}
