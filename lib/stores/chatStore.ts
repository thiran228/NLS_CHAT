import { create } from "zustand";
import { persist } from "zustand/middleware";

export type MessageRole = "user" | "ai" | "provider" | "system";
export type MessageStatus = "sending" | "ok" | "error" | "partial";
export type ActiveTab = "request" | "documents" | "summary";

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  status: MessageStatus;
  timestamp: string;
  attachment?: {
    name: string;
    size: number;
    type: string;
  };
}

interface ChatStore {
  // ── Messages keyed by conversationId ───────────────────────
  // Persisted so chat history survives a page refresh
  messagesByConversation: Record<string, ChatMessage[]>;

  // ── UI state keyed by caseId ────────────────────────────────
  // Not persisted — resets on refresh intentionally
  activeTabByCaseId: Record<string, ActiveTab>;
  dismissedBannerByCaseId: Record<string, boolean>;
  typingByCaseId: Record<string, boolean>;

  // ── Message actions ─────────────────────────────────────────
  addMessage: (conversationId: string, message: ChatMessage) => void;
  updateMessage: (
    conversationId: string,
    messageId: string,
    patch: Partial<ChatMessage>
  ) => void;
  clearMessages: (conversationId: string) => void;

  // ── Tab actions ──────────────────────────────────────────────
  setActiveTab: (caseId: string, tab: ActiveTab) => void;
  getActiveTab: (caseId: string) => ActiveTab;

  // ── Banner actions ───────────────────────────────────────────
  dismissBanner: (caseId: string) => void;
  isBannerDismissed: (caseId: string) => boolean;

  // ── Typing indicator ─────────────────────────────────────────
  setTyping: (caseId: string, isTyping: boolean) => void;
  isTyping: (caseId: string) => boolean;

  // ── Selectors ────────────────────────────────────────────────
  getMessages: (conversationId: string) => ChatMessage[];
}

export const useChatStore = create<ChatStore>()(
  persist(
    (set, get) => ({
      messagesByConversation: {},
      activeTabByCaseId: {},
      dismissedBannerByCaseId: {},
      typingByCaseId: {},

      // ── Messages ──────────────────────────────────────────────
      addMessage: (conversationId, message) =>
        set((state) => ({
          messagesByConversation: {
            ...state.messagesByConversation,
            [conversationId]: [
              ...(state.messagesByConversation[conversationId] ?? []),
              message,
            ],
          },
        })),

      updateMessage: (conversationId, messageId, patch) =>
        set((state) => ({
          messagesByConversation: {
            ...state.messagesByConversation,
            [conversationId]: (
              state.messagesByConversation[conversationId] ?? []
            ).map((m) => (m.id === messageId ? { ...m, ...patch } : m)),
          },
        })),

      clearMessages: (conversationId) =>
        set((state) => {
          const next = { ...state.messagesByConversation };
          delete next[conversationId];
          return { messagesByConversation: next };
        }),

      getMessages: (conversationId) =>
        get().messagesByConversation[conversationId] ?? [],

      // ── Tabs ──────────────────────────────────────────────────
      setActiveTab: (caseId, tab) =>
        set((state) => ({
          activeTabByCaseId: { ...state.activeTabByCaseId, [caseId]: tab },
        })),

      getActiveTab: (caseId) =>
        get().activeTabByCaseId[caseId] ?? "request",

      // ── Banner ────────────────────────────────────────────────
      dismissBanner: (caseId) =>
        set((state) => ({
          dismissedBannerByCaseId: {
            ...state.dismissedBannerByCaseId,
            [caseId]: true,
          },
        })),

      isBannerDismissed: (caseId) =>
        get().dismissedBannerByCaseId[caseId] ?? false,

      // ── Typing ────────────────────────────────────────────────
      setTyping: (caseId, isTyping) =>
        set((state) => ({
          typingByCaseId: { ...state.typingByCaseId, [caseId]: isTyping },
        })),

      isTyping: (caseId) => get().typingByCaseId[caseId] ?? false,
    }),
    {
      name: "nls-chat",
      partialize: (state) => ({
        messagesByConversation: state.messagesByConversation,
      }),
      skipHydration: true,
    }
  )
);
