import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { request } from "@/lib/http";
import { getDeviceId } from "@/lib/device";
import type {
  Candidate,
  VoteRequest,
  VoteResult,
  VotingOverview,
  VotingState,
} from "@/features/voting/types";

export interface CandidateFilters {
  search?: string;
  lga?: string;
}

// The backend only filters by LGA (GET /public/candidates?lga=) — search is
// done here.
export async function getCandidates(params?: CandidateFilters): Promise<Candidate[]> {
  const query = params?.lga ? `?lga=${encodeURIComponent(params.lga)}` : "";
  const { candidates } = await request<{ candidates: Candidate[] }>(`/public/candidates${query}`);

  const search = params?.search?.trim().toLowerCase() ?? "";
  if (!search) return candidates;
  return candidates.filter(
    (candidate) =>
      candidate.name.toLowerCase().includes(search) ||
      (candidate.lga ?? "").toLowerCase().includes(search),
  );
}

export async function getCandidate(id: string): Promise<Candidate | null> {
  try {
    return await request<Candidate>(`/public/candidates/${id}`);
  } catch {
    return null;
  }
}

export async function getVotingOverview(): Promise<VotingOverview> {
  const candidates = await getCandidates();
  const totalVotes = candidates.reduce((sum, candidate) => sum + candidate.voteCount, 0);
  const leaderboard = [...candidates]
    .sort((a, b) => b.voteCount - a.voteCount)
    .map((candidate, index) => ({
      rank: index + 1,
      candidate,
      percent: totalVotes ? (candidate.voteCount / totalVotes) * 100 : 0,
    }));

  return { candidateCount: candidates.length, totalVotes, leaderboard };
}

// The voting window and whether this device has voted.
export function getVotingState(): Promise<VotingState> {
  return request<VotingState>(`/public/voting?deviceId=${getDeviceId()}`);
}

// `resend` asks again for the code already sent to this address, which
// needs no new captcha.
export async function requestVoteCode(
  input: VoteRequest & { captchaToken?: string; resend?: boolean },
) {
  await request("/public/votes/code", {
    method: "POST",
    body: JSON.stringify({ ...input, deviceId: getDeviceId() }),
  });
}

export function castVote(input: VoteRequest & { code: string }): Promise<VoteResult> {
  return request<VoteResult>("/public/votes", {
    method: "POST",
    body: JSON.stringify({ ...input, deviceId: getDeviceId() }),
  });
}

export function useCandidates(params?: CandidateFilters) {
  return useQuery({
    queryKey: ["candidates", params],
    queryFn: () => getCandidates(params),
    placeholderData: keepPreviousData,
  });
}

export function useCandidate(id: string) {
  return useQuery({
    queryKey: ["candidate", id],
    queryFn: () => getCandidate(id),
    enabled: Boolean(id),
  });
}

export function useVotingOverview() {
  return useQuery({ queryKey: ["voting-overview"], queryFn: getVotingOverview });
}

export function useVotingState() {
  return useQuery({
    queryKey: ["voting-state"],
    queryFn: getVotingState,
    // Picks up a changed schedule without a reload.
    refetchInterval: 60_000,
  });
}

export function useRequestVoteCode() {
  return useMutation({ mutationFn: requestVoteCode });
}

export function useCastVote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: castVote,
    // Also on failure: "already voted" means the page is out of date.
    onSettled: () =>
      Promise.all(
        ["candidates", "candidate", "voting-overview", "voting-state"].map((key) =>
          queryClient.invalidateQueries({ queryKey: [key] }),
        ),
      ),
  });
}
