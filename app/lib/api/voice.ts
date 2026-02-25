import { apiClient } from "../api-client";

export interface VoiceSessionResponse {
  room_name: string;
  token: string;
  livekit_url: string;
}

export const voiceApi = {
  /**
   * POST /api/v1/voice/session
   * Create a new voice session with MIRA AI.
   * Returns LiveKit credentials.
   */
  createSession: async (): Promise<VoiceSessionResponse> => {
    const response = await apiClient.post<{ data: VoiceSessionResponse }>(
      "/voice/session"
    );
    return response.data;
  },

  /**
   * DELETE /api/v1/voice/session/{room_name}
   * End a voice session and clean up the room.
   */
  endSession: async (roomName: string): Promise<void> => {
    return apiClient.delete(`/voice/session/${roomName}`);
  },

  /**
   * GET /api/v1/voice/sessions
   * List active voice sessions (admin only).
   */
  listSessions: async (): Promise<unknown[]> => {
    return apiClient.get<unknown[]>("/voice/sessions");
  },
};
