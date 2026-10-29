import type { ReactNode } from "react";
import styled, { keyframes } from "styled-components";
import { Link } from "react-router-dom";
import { Frown } from "lucide-react";
import { Button } from "@/shared/ui";

const Frame = styled.div`
  padding: 40px 24px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii["2xl"]};
  background: ${({ theme }) => theme.colors.card};
  text-align: center;
`;

const float = keyframes`
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
`;

const IconWrap = styled.div`
  display: grid;
  place-items: center;
  width: 60px;
  height: 60px;
  margin: 0 auto 14px;
  border-radius: 50%;
  background: ${({ theme }) => theme.alpha(theme.colors.primary.DEFAULT, 0.08)};
  color: ${({ theme }) => theme.colors.primary.DEFAULT};
  animation: ${float} 2.8s ease-in-out infinite;
`;

const Title = styled.h2`
  margin: 0 0 8px;
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 1.5rem;
  color: ${({ theme }) => theme.colors.primary.DEFAULT};
`;

const Copy = styled.p`
  margin: 0 auto;
  max-width: 440px;
  color: ${({ theme }) => theme.colors.muted.foreground};
  line-height: 1.7;
`;

const Action = styled.div`
  margin-top: 20px;
`;

export interface StateMessageProps {
  title: string;
  message?: ReactNode;
  // Defaults to a plain frown glyph for empty/error/not-found states —
  // pass null to show no icon at all (used for the plain "Loading…" calls,
  // which render their own spinner instead; see shared/ui's Spinner).
  icon?: ReactNode | null;
  actionTo?: string;
  actionLabel?: string;
}

// One treatment for empty / error / not-found states across the app — see
// shared/ui's Spinner/LoadingState for the loading case instead.
export function StateMessage({ title, message, icon, actionTo, actionLabel }: StateMessageProps) {
  return (
    <Frame role="status">
      {icon !== null && <IconWrap>{icon ?? <Frown size={28} />}</IconWrap>}
      <Title>{title}</Title>
      {message && <Copy>{message}</Copy>}
      {actionTo && actionLabel && (
        <Action>
          <Button asChild>
            <Link to={actionTo}>{actionLabel}</Link>
          </Button>
        </Action>
      )}
    </Frame>
  );
}
