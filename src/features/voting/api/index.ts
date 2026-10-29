import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { request } from "@/lib/http";
import { VOTING_DEADLINE_ISO } from "@/features/voting/data/voting-deadline";
import { VOTE_PRICE_NAIRA } from "@/features/voting/data/vote-tiers";
import type { Candidate, VotePurchase, VotePurchaseResult, VoteTier, VotingOverview } from "@/features/voting/types";

export interface CandidateFilters {
  search?: string;
  lga?: string;
}

// The backend only filters by LGA (GET /public/candidates?lga=) — search is
// done here, same as the dummy layer did over its in-memory list.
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
  const [candidates, tiers] = await Promise.all([getCandidates(), getVoteTiers()]);
  const totalVotes = candidates.reduce((sum, candidate) => sum + candidate.voteCount, 0);
  const leaderboard = [...candidates]
    .sort((a, b) => b.voteCount - a.voteCount)
    .map((candidate, index) => ({
      rank: index + 1,
      candidate,
      percent: totalVotes ? (candidate.voteCount / totalVotes) * 100 : 0,
    }));

  return {
    deadline: VOTING_DEADLINE_ISO,
    pricePerVote: tiers[0]?.priceNaira && tiers[0]?.votes ? tiers[0].priceNaira / tiers[0].votes : VOTE_PRICE_NAIRA,
    candidateCount: candidates.length,
    totalVotes,
    leaderboard,
  };
}

interface BackendVoteTier {
  id: string;
  votes: number;
  priceNaira: number;
}

export async function getVoteTiers(): Promise<VoteTier[]> {
  const tiers = await request<BackendVoteTier[]>("/public/pricing");
  return tiers.map((t) => ({ votes: t.votes, priceNaira: t.priceNaira }));
}

// Payment stays simulated here deliberately (per the product decision for
// this stage of the build) — the ~1s delay and "Redirecting to payment…"
// state are untouched. Only the final step is real: crediting the vote
// count through the backend, which itself re-checks that this candidate
// has actually reached the Grand Finale (POST /public/votes) — so this
// amount check is a client-side convenience only, not the source of truth.
export async function submitVotePurchase({
  candidateId,
  votes,
  amountNaira,
}: VotePurchase): Promise<VotePurchaseResult> {
  await new Promise((resolve) => setTimeout(resolve, 1000));

  if (amountNaira !== votes * VOTE_PRICE_NAIRA) {
    throw new Error("Payment amount does not match the number of votes");
  }

  const result = await request<{ candidateId: string; voteCount: number }>("/public/votes", {
    method: "POST",
    body: JSON.stringify({ candidateId, votes }),
  });

  return {
    candidateId,
    votes,
    amountNaira,
    updatedVoteCount: result.voteCount,
  };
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
  return useQuery({
    queryKey: ["voting-overview"],
    queryFn: getVotingOverview,
  });
}

export function useVoteTiers() {
  return useQuery({
    queryKey: ["vote-tiers"],
    queryFn: getVoteTiers,
  });
}

export function useSubmitVotePurchase() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: submitVotePurchase,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["candidates"] }),
        queryClient.invalidateQueries({ queryKey: ["candidate"] }),
        queryClient.invalidateQueries({ queryKey: ["voting-overview"] }),
      ]),
  });
}
