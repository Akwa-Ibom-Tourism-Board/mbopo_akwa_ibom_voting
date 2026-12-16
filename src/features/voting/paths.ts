import type { Candidate } from "@/features/voting/types";

export const candidatePath = (candidate: Candidate) =>
  `/voting/${candidate.referenceCode ?? candidate.id}`;
