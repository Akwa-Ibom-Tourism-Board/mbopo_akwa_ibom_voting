// Mirrors the backend's GET /public/candidates(/:id) response exactly
// (serializeCandidateForPublic — mbopo_akwa_ibom_backend's
// src/public/helpers/public-candidate.helpers.ts). No "number" or "tagline"
// field exists on the real record, so neither appears here.
export interface CandidateVideo {
  title: string;
  youtubeUrl: string;
}

export interface Candidate {
  id: string;
  name: string;
  lga: string | null;
  senatorialDistrict?: string;
  stage: "senatorial_selection" | "grand_finale";
  photo: string | null;
  gallery: string[];
  videoPitchUrl: string | null;
  additionalVideos: CandidateVideo[];
  bio: string | null;
  voteCount: number;
  // Only true once stage === "grand_finale" — the single gate the Vote
  // button/page is built around (see Q2's answer: visible once past LGA
  // Selection, votable only at the Grand Finale).
  votable: boolean;
}

export interface VoteTier {
  votes: number;
  priceNaira: number;
}

export interface VotePurchase {
  candidateId: string;
  votes: number;
  amountNaira: number;
}

export interface VotePurchaseResult extends VotePurchase {
  updatedVoteCount: number;
}

// Passed via router state by VotePurchasePage. When a real payment gateway
// is wired in, this page becomes the callback target: read the payment
// reference from the URL, verify it with the backend, then render this view.
export interface VoteConfirmationState {
  votes: number;
  amountNaira: number;
  updatedVoteCount: number;
}

export interface LeaderboardEntry {
  rank: number;
  candidate: Candidate;
  percent: number;
}

export interface VotingOverview {
  deadline: string; // ISO date
  pricePerVote: number;
  candidateCount: number;
  totalVotes: number;
  leaderboard: LeaderboardEntry[];
}
