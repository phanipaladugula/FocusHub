"use client";

import { ChatMessage } from "@/lib/types";
import { create } from "zustand";

type RoomState = {
  messages: ChatMessage[];
  onlineCount: number;
  participantIds: string[];
  setMessages: (messages: ChatMessage[]) => void;
  addMessage: (message: ChatMessage) => void;
  setOnlineCount: (count: number) => void;
  setParticipantIds: (participantIds: string[]) => void;
};

export const useRoomStore = create<RoomState>((set) => ({
  messages: [],
  onlineCount: 0,
  participantIds: [],
  setMessages: (messages) => set({ messages }),
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  setOnlineCount: (onlineCount) => set({ onlineCount }),
  setParticipantIds: (participantIds) => set({ participantIds })
}));
