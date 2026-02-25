"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  LiveKitRoom,
  RoomAudioRenderer,
  BarVisualizer,
  useVoiceAssistant,
  useLocalParticipant,
  useConnectionState,
} from "@livekit/components-react";
import { ConnectionState } from "livekit-client";
import { voiceApi, VoiceSessionResponse } from "@/app/lib/api/voice";
import {
  MicrophoneIcon,
  MicrophoneSlashIcon,
  XIcon,
  SpinnerGapIcon,
} from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useVoiceAgentStore } from "@/app/stores/voice-store";

export default function VoiceAgent() {
  const { isOpen, closeVoiceAgent } = useVoiceAgentStore();
  const [isConnecting, setIsConnecting] = useState(false);
  const [session, setSession] = useState<VoiceSessionResponse | null>(null);

  // Ref to track the active room for cleanup — avoids stale closures and
  // double-cleanup issues that plague the useEffect approach.
  const roomRef = useRef<string | null>(null);
  const endingRef = useRef(false);

  // Single cleanup path — idempotent, safe to call multiple times.
  const endSession = useCallback(async () => {
    const room = roomRef.current;
    if (!room || endingRef.current) return;
    endingRef.current = true;

    try {
      await voiceApi.endSession(room);
    } catch (e) {
      console.error("[VoiceAgent] Failed to clean up session:", e);
    } finally {
      roomRef.current = null;
      endingRef.current = false;
    }
  }, []);

  const connectingRef = useRef(false);

  // Start session when panel opens
  useEffect(() => {
    if (!isOpen || session || connectingRef.current) return;

    let cancelled = false;
    connectingRef.current = true;
    setIsConnecting(true);

    voiceApi
      .createSession()
      .then((newSession) => {
        if (cancelled) {
          // Component closed before the request finished — tear down immediately
          voiceApi.endSession(newSession.room_name).catch(console.error);
          return;
        }
        roomRef.current = newSession.room_name;
        setSession(newSession);
      })
      .catch((error) => {
        if (cancelled) return;
        console.error("[VoiceAgent] Failed to start:", error);
        toast.error("Failed to start voice agent");
        closeVoiceAgent();
      })
      .finally(() => {
        connectingRef.current = false;
        if (!cancelled) setIsConnecting(false);
      });

    return () => {
      cancelled = true;
      connectingRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, session, closeVoiceAgent]);

  // User-initiated or SDK-initiated disconnect
  const handleDisconnect = useCallback(async () => {
    await endSession();
    setSession(null);
    closeVoiceAgent();
  }, [endSession, closeVoiceAgent]);

  // Safety net: clean up if the whole component unmounts while a session exists
  useEffect(() => {
    return () => {
      if (roomRef.current) {
        voiceApi.endSession(roomRef.current).catch(console.error);
        roomRef.current = null;
      }
    };
  }, []);

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-8 right-8 z-[100] flex items-end justify-end pointer-events-none">
      {/* Content */}
      <AnimatePresence mode="wait">
        {isConnecting ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="pointer-events-auto bg-white rounded-3xl p-8 flex flex-col items-center gap-4 border border-gray-200"
          >
            <SpinnerGapIcon className="w-12 h-12 animate-spin text-neutral-400" />
            <p className="text-sm text-neutral-500">Connecting to MIRA...</p>
          </motion.div>
        ) : session ? (
          <div className="pointer-events-auto">
            <VoiceConsole session={session} onClose={handleDisconnect} />
          </div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

/**
 * Voice Console
 * The active call interface. Wraps everything in LiveKitRoom.
 */
interface VoiceConsoleProps {
  session: VoiceSessionResponse | null;
  onClose: () => void;
}

function VoiceConsole({ session, onClose }: VoiceConsoleProps) {
  if (!session) return null;

  return (
    <LiveKitRoom
      token={session.token}
      serverUrl={session.livekit_url}
      connect={true}
      audio={true}
      video={false}
      onDisconnected={onClose}
      onError={(e) => {
        console.error("[VoiceAgent] Room Error:", e);
        toast.error("Connection error");
        onClose();
      }}
      className="relative"
    >
      <VoiceInterface onClose={onClose} />
      <RoomAudioRenderer />
    </LiveKitRoom>
  );
}

/**
 * Voice Interface
 * Inner component that has access to LiveKit hooks.
 */
function VoiceInterface({ onClose }: { onClose: () => void }) {
  // 1. Connection State
  const connectionState = useConnectionState();

  // 2. Local Mic State
  const { isMicrophoneEnabled, localParticipant } = useLocalParticipant();

  // 3. Agent State
  const { state: agentState, audioTrack: agentAudioTrack } =
    useVoiceAssistant();

  // 4. Handle Disconnect — parent owns the backend cleanup via handleDisconnect
  const handleDisconnect = () => {
    onClose();
  };

  return (
    <motion.div
      initial={{ y: 20, opacity: 0, scale: 0.95 }}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      exit={{ y: 20, opacity: 0, scale: 0.95 }}
      drag
      dragConstraints={{ left: -3000, right: 3000, top: -3000, bottom: 3000 }}
      dragElastic={0}
      dragMomentum={false}
      className="w-[360px] bg-white/90 backdrop-blur-xl border border-gray-200 rounded-3xl overflow-hidden flex flex-col shadow-2xl cursor-grab active:cursor-grabbing"
    >
      {/* Header */}
      <div className="p-4 border-b border-neutral-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div
            className={cn(
              "w-2 h-2 rounded-full",
              connectionState === ConnectionState.Connected
                ? "bg-green-500"
                : "bg-amber-500 animate-pulse"
            )}
          />
          <span className="font-semibold text-sm text-neutral-600">
            {connectionState === ConnectionState.Connected
              ? "MIRA AI"
              : "Connecting..."}
          </span>
        </div>
        <button
          onClick={handleDisconnect}
          className="p-2 hover:bg-neutral-100 rounded-full transition-colors"
        >
          <XIcon className="w-4 h-4 text-neutral-500" />
        </button>
      </div>

      {/* Main Visualizer Area */}
      <div className="h-48 bg-gradient-to-b from-neutral-50 to-white flex flex-col items-center justify-center relative p-6">
        {agentAudioTrack ? (
          <div className="w-full h-24 flex items-center justify-center">
            <BarVisualizer
              state={agentState}
              barCount={7}
              track={agentAudioTrack}
              className="h-full w-full"
              options={{ minHeight: 4 }}
            />
          </div>
        ) : (
          <div className="text-neutral-400 text-sm font-medium animate-pulse">
            {agentState === "thinking" ? "Thinking..." : "Listening..."}
          </div>
        )}

        {/* Agent Status Label */}
        <div className="mt-4 text-xs font-mono uppercase tracking-wider text-neutral-400">
          {agentState}
        </div>
      </div>

      {/* Controls */}
      <div className="p-4 bg-white border-t border-neutral-100 flex items-center justify-center gap-4">
        <button
          onClick={() =>
            localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled)
          }
          className={cn(
            "p-4 rounded-full transition-all duration-200",
            isMicrophoneEnabled
              ? "bg-black text-white hover:bg-neutral-800 border border-black"
              : "bg-red-50 text-red-500 hover:bg-red-100"
          )}
        >
          {isMicrophoneEnabled ? (
            <MicrophoneIcon className="w-6 h-6" />
          ) : (
            <MicrophoneSlashIcon className="w-6 h-6" />
          )}
        </button>

        <button
          onClick={handleDisconnect}
          className="p-4 rounded-full bg-red-500 text-white hover:bg-red-600 border border-red-500"
        >
          <XIcon className="w-6 h-6" />
        </button>
      </div>
    </motion.div>
  );
}
