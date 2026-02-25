import { create } from "zustand";

interface VoiceAgentState {
  isOpen: boolean;
  openVoiceAgent: () => void;
  closeVoiceAgent: () => void;
}

export const useVoiceAgentStore = create<VoiceAgentState>((set) => ({
  isOpen: false,
  openVoiceAgent: () => set({ isOpen: true }),
  closeVoiceAgent: () => set({ isOpen: false }),
}));
