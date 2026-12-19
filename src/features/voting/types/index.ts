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
  // Used in the candidate's web address.
  referenceCode: string | null;
  name: string;
  lga: string | null;
  senatorialDistrict?: string;
  stage: "grand_finale";
  photo: string | null;
  gallery: string[];
  additionalVideos: CandidateVideo[];
  bio: string | null;
  voteCount: number;
  // True for finalists still in the running.
  votable: boolean;
}

export type VotingStatus = "unscheduled" | "upcoming" | "open" | "closed";

export interface VotingState {
  status: VotingStatus;
  opensAt: string | null;
  closesAt: string | null;
  serverTime: string;
  // How voting codes are sent: chosen by admins.
  codeChannel: "email" | "sms" | "both";
  // The candidate this device voted for, if it has voted.
  votedFor: string | null;
}

// A voter is an email address or a phone number, never both.
export interface VoteRequest {
  candidateId: string;
  email?: string;
  phone?: string;
}

export interface VoteResult {
  candidateId: string;
  voteCount: number;
}

// Passed via router state to the thank-you page.
export interface VoteConfirmationState {
  voted: true;
}

export interface LeaderboardEntry {
  rank: number;
  candidate: Candidate;
  percent: number;
}

export interface VotingOverview {
  candidateCount: number;
  totalVotes: number;
  leaderboard: LeaderboardEntry[];
}
