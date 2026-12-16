import styled from "styled-components";
import { Clock } from "lucide-react";
import { useVotingCountdown } from "@/features/voting/hooks/useVotingCountdown";

const Frame = styled.div`
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
`;

const Label = styled.p`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  color: ${({ theme }) => theme.colors.highlightMuted};
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
`;

const Units = styled.div`
  display: flex;
  gap: 10px;
`;

const Unit = styled.div`
  min-width: 72px;
  padding: 10px 12px;
  border: 1px solid ${({ theme }) => theme.alpha(theme.colors.white, 0.16)};
  border-radius: ${({ theme }) => theme.radii.xl};
  background: ${({ theme }) => theme.colors.sectionDarkCard};
  color: ${({ theme }) => theme.colors.white};
  text-align: center;

  strong {
    display: block;
    font-family: ${({ theme }) => theme.fonts.display};
    font-size: 1.75rem;
    line-height: 1.1;
    font-variant-numeric: tabular-nums;
  }

  span {
    color: ${({ theme }) => theme.alpha(theme.colors.white, 0.65)};
    font-size: 0.625rem;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }
`;

const pad = (value: number) => String(value).padStart(2, "0");

// Built for dark-green surfaces (the page banner and the candidate page).
export function VotingCountdown() {
  const { isLoading, status, hasDeadline, hours, minutes, seconds } = useVotingCountdown();

  // Nothing to show while loading, or if the state couldn't be fetched.
  if (isLoading || !status) return null;

  if (status === "closed" || status === "unscheduled" || !hasDeadline) {
    return (
      <Frame>
        <Label>
          <Clock size={14} aria-hidden />{" "}
          {status === "closed"
            ? "Voting has closed"
            : status === "open"
              ? "Voting is open"
              : "Voting opens soon"}
        </Label>
      </Frame>
    );
  }

  const heading = status === "upcoming" ? "Voting opens in" : "Voting closes in";
  return (
    <Frame role="timer" aria-label={heading}>
      <Label>
        <Clock size={14} aria-hidden /> {heading}
      </Label>
      <Units>
        <Unit>
          <strong>{hours}</strong>
          <span>Hours</span>
        </Unit>
        <Unit>
          <strong>{pad(minutes)}</strong>
          <span>Minutes</span>
        </Unit>
        <Unit>
          <strong>{pad(seconds)}</strong>
          <span>Seconds</span>
        </Unit>
      </Units>
    </Frame>
  );
}
