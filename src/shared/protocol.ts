// What the client and the relay say to each other. Shared, so the two can't
// disagree; the relay checks everything it receives with these.

export const FIELD = { width: 800, height: 450 };
export const MAX_PLAYERS = 8;
export const ROOM_CODE = /^[A-Z0-9]{4,8}$/;

export type Dot = { id: string; name: string; x: number; y: number; hue: number };

/** Client → relay. */
export type ClientMsg = { t: "move"; x: number; y: number } | { t: "hello"; name: string };

/** Relay → client. */
export type ServerMsg = { t: "state"; you: string; dots: Dot[] } | { t: "full" };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Parse a client message, or null if it is not one. Never trust the wire. */
export function parseClientMsg(raw: string): ClientMsg | null {
  if (raw.length > 512) return null;
  let m: unknown;
  try {
    m = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!m || typeof m !== "object") return null;
  const o = m as Record<string, unknown>;
  if (o.t === "move" && typeof o.x === "number" && typeof o.y === "number" && Number.isFinite(o.x) && Number.isFinite(o.y)) {
    return { t: "move", x: clamp(o.x, 0, FIELD.width), y: clamp(o.y, 0, FIELD.height) };
  }
  if (o.t === "hello" && typeof o.name === "string") {
    const name = o.name.replace(/[^\p{L}\p{N} _-]/gu, "").trim().slice(0, 16);
    return { t: "hello", name: name || "player" };
  }
  return null;
}
