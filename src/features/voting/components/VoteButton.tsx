import { Link } from "react-router-dom";
import { Button } from "@/shared/ui";
import { useVotingCountdown } from "@/features/voting/hooks";
import { candidatePath } from "@/features/voting/paths";
import type { Candidate } from "@/features/voting/types";

// The one place that decides what the vote button says.
export function VoteButton({ candidate, size }: { candidate: Candidate; size?: "lg" }) {
  const { isOpen, status, votedFor } = useVotingCountdown();

  if (isOpen && !votedFor && candidate.votable) {
    return (
      <Button size={size} variant="secondary" asChild>
        <Link to={`${candidatePath(candidate)}/vote`}>Vote Now</Link>
      </Button>
    );
  }

  const label = votedFor
    ? votedFor === candidate.id
      ? "Your vote ✓"
      : "You've voted"
    : status === "closed"
      ? "Voting closed"
      : "Not yet opened";

  return (
    <Button size={size} variant="secondary" disabled>
      {label}
    </Button>
  );
}
