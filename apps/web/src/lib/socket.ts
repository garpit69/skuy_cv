"use client";

import { io, type Socket } from "socket.io-client";
import { WS_URL, api, getAccessToken, onTokenChange } from "./api";

let socket: Socket | null = null;
const eventRegistry = new Map<string, Set<(payload: unknown) => void>>();

function attachRegisteredListeners(target: Socket): void {
  for (const [event, handlers] of eventRegistry.entries()) {
    for (const handler of handlers) {
      target.off(event, handler);
      target.on(event, handler);
    }
  }
}

export function connectSocket(): Socket {
  if (socket?.connected) return socket;
  socket?.disconnect();
  socket = io(WS_URL, {
    path: "/ws",
    auth: { token: getAccessToken() },
    transports: ["websocket"],
    reconnectionDelayMax: 10_000,
  });
  attachRegisteredListeners(socket);
  socket.on("connect", () => {
    void flushPendingSync();
  });
  return socket;
}

export function disconnectSocket(): void {
  socket?.disconnect();
  socket = null;
}

export function getSocket(): Socket | null {
  return socket;
}

export function onSocketEvent(event: string, handler: (payload: unknown) => void): () => void {
  let set = eventRegistry.get(event);
  if (!set) {
    set = new Set();
    eventRegistry.set(event, set);
  }
  set.add(handler);
  socket?.on(event, handler);
  return () => {
    set?.delete(handler);
    socket?.off(event, handler);
  };
}

export function emitWithAck<T>(event: string, payload: unknown): Promise<T> {
  return new Promise((resolve, reject) => {
    if (!socket?.connected) {
      reject(new Error("SOCKET_DISCONNECTED"));
      return;
    }
    socket.timeout(8000).emit(event, payload, (err: Error | null, response?: T) => {
      if (err) reject(err);
      else resolve(response as T);
    });
  });
}

const PENDING_KEY = "skuy_pending_sync";

export interface PendingPatch {
  cvId: string;
  patch: Record<string, unknown>;
  revision: number;
}

export function queuePendingSync(item: PendingPatch): void {
  try {
    const list = JSON.parse(localStorage.getItem(PENDING_KEY) ?? "[]") as PendingPatch[];
    list.push(item);
    localStorage.setItem(PENDING_KEY, JSON.stringify(list.slice(-20)));
  } catch {
    // storage penuh atau tidak tersedia
  }
}

/** Antrean edit saat offline dikirim ulang (REST) saat koneksi pulih. */
export async function flushPendingSync(): Promise<void> {
  let list: PendingPatch[] = [];
  try {
    list = JSON.parse(localStorage.getItem(PENDING_KEY) ?? "[]");
  } catch {
    return;
  }
  if (!Array.isArray(list) || list.length === 0) return;
  const remaining: PendingPatch[] = [];
  for (const item of list) {
    if (!item?.cvId || !item?.patch) continue;
    try {
      await api(`/cvs/${item.cvId}`, { method: "PATCH", body: JSON.stringify(item.patch) });
    } catch {
      remaining.push(item);
    }
  }
  try {
    localStorage.setItem(PENDING_KEY, JSON.stringify(remaining));
  } catch {
    // abaikan
  }
}

onTokenChange(() => {
  if (socket) socket.auth = { token: getAccessToken() };
});
