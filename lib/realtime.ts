"use client";

type MessageHandler = (data: unknown) => void;

class RealtimeClient {
  private ws: WebSocket | null = null;
  private handlers = new Map<string, MessageHandler[]>();
  private reconnectDelay = 1000;

  connect(url: string, token: string) {
    this.ws = new WebSocket(`${url}?token=${token}`);
    this.ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        const handlers = this.handlers.get(msg.type) ?? [];
        handlers.forEach((h) => h(msg.data));
      } catch {}
    };
    this.ws.onclose = () => {
      setTimeout(() => this.connect(url, token), this.reconnectDelay);
    };
  }

  on(type: string, handler: MessageHandler) {
    const existing = this.handlers.get(type) ?? [];
    this.handlers.set(type, [...existing, handler]);
  }

  off(type: string, handler: MessageHandler) {
    this.handlers.set(type, (this.handlers.get(type) ?? []).filter((h) => h !== handler));
  }

  disconnect() {
    this.ws?.close();
    this.ws = null;
  }
}

export const realtimeClient = new RealtimeClient();
