import { useEffect, useRef, useState } from "react";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { API_URL } from "@/const";
import type { PublicChat } from "./publicChatService";

export type ChatConnection = "connecting" | "live" | "offline";
export const PUBLIC_CHAT_TOPIC = "/topic/public_chat_all";

/** STOMP endpoint of the API (…/ws, a Spring SockJS endpoint). */
const sockJsUrl = () => `${(API_URL || "http://localhost:401").replace(/\/+$/, "")}/ws`;
/** The same endpoint as a plain WebSocket (Spring serves it at /ws/websocket). */
const webSocketUrl = () => sockJsUrl().replace(/^http/, "ws") + "/websocket";

/** Plain WebSocket first; every third try uses SockJS, for networks that block WebSockets. */
const makeSocketFactory = () => {
  let tries = 0;
  const factory = () => (tries++ % 3 === 2 ? new SockJS(sockJsUrl()) : new WebSocket(webSocketUrl()));
  return { factory, connected: () => (tries = 0) };
};

const isChat = (x: unknown): x is PublicChat => !!x && typeof x === "object" && typeof (x as PublicChat).id === "number";

/** Messages may come one at a time, as a list, or as a page ({ result: [...] }). */
const toChats = (body: string): PublicChat[] => {
  try {
    const data = JSON.parse(body);
    const list = Array.isArray(data) ? data : Array.isArray(data?.result) ? data.result : [data];
    return list.filter(isChat);
  } catch {
    return [];
  }
};

/**
 * Listens to /topic/public_chat_all. `onChats` gets every message that arrives (new or edited);
 * `onNew` only the ones not seen before. Reconnects by itself.
 */
export const usePublicChatStream = (onChats: (chats: PublicChat[]) => void, onNew?: (chat: PublicChat) => void) => {
  const [connection, setConnection] = useState<ChatConnection>("connecting");
  const onChatsRef = useRef(onChats);
  const onNewRef = useRef(onNew);
  onChatsRef.current = onChats;
  onNewRef.current = onNew;

  useEffect(() => {
    const seenIds = new Set<number>();
    const socket = makeSocketFactory();
    const client = new Client({
      webSocketFactory: socket.factory,
      reconnectDelay: 5000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
    });

    client.onConnect = () => {
      socket.connected();
      setConnection("live");
      client.subscribe(PUBLIC_CHAT_TOPIC, (frame) => {
        const incoming = toChats(frame.body);
        if (!incoming.length) return;
        for (const chat of incoming) {
          if (!seenIds.has(chat.id)) {
            seenIds.add(chat.id);
            onNewRef.current?.(chat);
          }
        }
        onChatsRef.current(incoming);
      });
    };
    client.onWebSocketClose = () => setConnection((c) => (c === "live" ? "connecting" : "offline"));
    client.onStompError = () => setConnection("offline");

    client.activate();
    return () => {
      client.deactivate();
    };
  }, []);

  return connection;
};
