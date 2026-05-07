"use client";

import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";

const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? "http://localhost:8080";

export function createSocketClient(onConnect: (client: Client) => void) {
  const client = new Client({
    webSocketFactory: () => new SockJS(`${WS_URL}/ws`),
    reconnectDelay: 5000,
    onConnect: () => onConnect(client)
  });

  client.activate();
  return client;
}

