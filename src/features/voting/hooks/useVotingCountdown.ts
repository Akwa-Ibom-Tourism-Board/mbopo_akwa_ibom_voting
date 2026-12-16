import { useEffect, useState } from "react";
import { useVotingState } from "@/features/voting/api";
import type { VotingStatus } from "@/features/voting/types";

const SECOND_MS = 1000;

export interface VotingCountdown {
  isLoading: boolean;
  isError: boolean;
  status: VotingStatus | null;
  isOpen: boolean;
  votedFor: string | null;
  // False when voting is open with no set closing time.
  hasDeadline: boolean;
  hours: number;
  minutes: number;
  seconds: number;
}

// Counts down to opening, then to closing, on the server's clock so a wrong
// phone clock doesn't matter. Time is in total hours, e.g. 71h 59m 12s.
export function useVotingCountdown(): VotingCountdown {
  const { data, isLoading, isError, dataUpdatedAt, refetch } = useVotingState();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), SECOND_MS);
    return () => clearInterval(interval);
  }, []);

  const offset = data ? new Date(data.serverTime).getTime() - dataUpdatedAt : 0;
  const target =
    data?.status === "upcoming" ? data.opensAt : data?.status === "open" ? data.closesAt : null;
  const remainingMs = target ? Math.max(0, new Date(target).getTime() - (now + offset)) : 0;
  const reached = Boolean(target) && remainingMs === 0;

  // The window just opened or closed: ask the server for the new state.
  useEffect(() => {
    if (reached) void refetch();
  }, [reached, refetch]);

  const totalSeconds = Math.floor(remainingMs / SECOND_MS);
  return {
    isLoading,
    isError,
    status: data?.status ?? null,
    isOpen: data?.status === "open" && !reached,
    votedFor: data?.votedFor ?? null,
    hasDeadline: Boolean(target),
    hours: Math.floor(totalSeconds / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}
