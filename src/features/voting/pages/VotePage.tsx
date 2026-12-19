import { useEffect, useRef, useState } from "react";
import styled from "styled-components";
import ReCAPTCHA from "react-google-recaptcha";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Clock3, Lock, UserX } from "lucide-react";
import { Container, PageSection, StateMessage } from "@/shared/components";
import {
  Button,
  Card,
  Input,
  Label,
  LoadingState,
  OtpInput,
  OtpInputSlots,
  sonnerToast,
} from "@/shared/ui";
import { digitsOnlyOnChange, voterEmailSchema } from "@/lib/validation";
import { friendlyMessage } from "@/lib/http";
import { RECAPTCHA_SITE_KEY } from "@/lib/config";
import { media } from "@/theme";
import { useCandidate, useCastVote, useRequestVoteCode } from "@/features/voting/api";
import { VotingCountdown } from "@/features/voting/components";
import { useVotingCountdown } from "@/features/voting/hooks";
import { candidatePath } from "@/features/voting/paths";
import type { VoteConfirmationState } from "@/features/voting/types";

const BackLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 20px;
  color: ${({ theme }) => theme.colors.primary.DEFAULT};
  font-size: 0.875rem;
  font-weight: 700;
`;

const CountdownWrap = styled.div`
  display: flex;
  justify-content: center;
  margin-bottom: 24px;
  padding: 20px;
  border-radius: ${({ theme }) => theme.radii["2xl"]};
  background: ${({ theme }) => theme.gradients.panel};
`;

const CandidateSummary = styled(Card)`
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
  padding: 16px;

  img {
    width: 72px;
    height: 72px;
    object-fit: cover;
    object-position: top;
    border-radius: ${({ theme }) => theme.radii["2xl"]};
  }

  h1 {
    margin: 0;
    font-family: ${({ theme }) => theme.fonts.display};
    font-size: 1.35rem;
    color: ${({ theme }) => theme.colors.primary.DEFAULT};
  }

  p {
    margin: 2px 0 0;
    color: ${({ theme }) => theme.colors.muted.foreground};
    font-size: 0.8rem;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }
`;

const Panel = styled(Card)`
  display: grid;
  gap: 20px;
  padding: 24px;

  ${media.md} {
    padding: 32px;
  }
`;

const PanelTitle = styled.h2`
  margin: 0;
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 1.35rem;
`;

const Field = styled.div`
  display: grid;
  gap: 8px;
`;

const FieldError = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.destructive.DEFAULT};
  font-size: 0.8125rem;
`;

const Muted = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.muted.foreground};
  font-size: 0.875rem;
  line-height: 1.6;
`;

const Checkout = styled.div`
  display: grid;
  gap: 12px;

  button {
    width: 100%;
  }
`;

// Matches the server's one-code-a-minute rule.
const RESEND_SECONDS = 60;

interface FormValues {
  email: string;
}

export function VotePage() {
  const { referenceCode = "" } = useParams();
  const navigate = useNavigate();
  const { data: candidate, isLoading, isError } = useCandidate(referenceCode);
  const { isOpen, status, votedFor, isLoading: stateLoading } = useVotingCountdown();
  const sendCode = useRequestVoteCode();
  const vote = useCastVote();

  // Set once a code has been emailed; the form then asks for it.
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [captcha, setCaptcha] = useState<string | null>(null);
  const captchaRef = useRef<ReCAPTCHA>(null);
  // Seconds until another code may be requested; counts down once a code is sent.
  const [cooldown, setCooldown] = useState(0);
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(voterEmailSchema),
    defaultValues: { email: "" },
  });

  const blocked = (icon: React.ReactNode, title: string, message: string) => (
    <PageSection $clearHeader>
      <Container $maxWidth={720}>
        <StateMessage
          icon={icon}
          title={title}
          message={message}
          actionTo="/voting"
          actionLabel="Back to voting"
        />
      </Container>
    </PageSection>
  );

  if (isLoading || stateLoading) {
    return (
      <PageSection $clearHeader>
        <Container $maxWidth={720}>
          <LoadingState />
        </Container>
      </PageSection>
    );
  }
  if (isError || !candidate) {
    return blocked(
      <UserX size={28} />,
      "Candidate not found",
      "We couldn't find the candidate you're trying to vote for.",
    );
  }
  if (votedFor) {
    return blocked(
      <CheckCircle2 size={28} />,
      "You've already voted",
      "Each person can vote once. Thank you for taking part.",
    );
  }
  if (!isOpen) {
    return status === "closed"
      ? blocked(<Lock size={28} />, "Voting has closed", "No more votes can be cast.")
      : blocked(<Clock3 size={28} />, "Voting isn't open yet", "Please check back soon.");
  }
  if (!candidate.votable) {
    return blocked(<Lock size={28} />, "Not open for voting", "Only finalists can receive votes.");
  }

  const onEmail = handleSubmit(async ({ email }) => {
    try {
      await sendCode.mutateAsync({
        candidateId: candidate.id,
        email,
        captchaToken: captcha ?? "",
      });
      setSentTo(email);
      setCode("");
      setCooldown(RESEND_SECONDS);
      sonnerToast.success("Code sent. Check your email.");
    } catch (error) {
      sonnerToast.error(friendlyMessage(error, "Couldn't send the code."));
    } finally {
      // A captcha token works only once.
      captchaRef.current?.reset();
      setCaptcha(null);
    }
  });

  const onResend = async () => {
    if (!sentTo || cooldown > 0 || sendCode.isPending) return;
    try {
      await sendCode.mutateAsync({ candidateId: candidate.id, email: sentTo, resend: true });
      setCode("");
      setCooldown(RESEND_SECONDS);
      sonnerToast.success("New code sent. Check your email.");
    } catch (error) {
      sonnerToast.error(friendlyMessage(error, "Couldn't send a new code."));
    }
  };

  const onCode = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!sentTo || code.length !== 6) return;
    try {
      await vote.mutateAsync({ candidateId: candidate.id, email: sentTo, code });
      const state: VoteConfirmationState = { voted: true };
      navigate(`${candidatePath(candidate)}/vote/confirmation`, { state });
    } catch (error) {
      setCode("");
      sonnerToast.error(friendlyMessage(error, "Couldn't record your vote."));
    }
  };

  return (
    <PageSection $clearHeader>
      <Container $maxWidth={720}>
        <BackLink to={candidatePath(candidate)}>
          <ArrowLeft size={16} aria-hidden /> Back to {candidate.name}
        </BackLink>

        <CountdownWrap>
          <VotingCountdown />
        </CountdownWrap>

        <CandidateSummary>
          <img src={candidate.photo ?? undefined} alt="" />
          <div>
            <h1>{candidate.name}</h1>
            <p>{candidate.lga}</p>
          </div>
        </CandidateSummary>

        {!sentTo ? (
          <Panel as="form" onSubmit={onEmail} noValidate>
            <PanelTitle>Cast your vote</PanelTitle>
            <Muted>
              Each person gets one vote for the whole contest. We'll email you a code to confirm
              it's you.
            </Muted>
            <Field>
              <Label htmlFor="voter-email">Email address</Label>
              <Input
                id="voter-email"
                type="email"
                autoComplete="email"
                invalid={Boolean(errors.email)}
                {...register("email")}
              />
              {errors.email && <FieldError role="alert">{errors.email.message}</FieldError>}
            </Field>
            {RECAPTCHA_SITE_KEY && (
              <ReCAPTCHA
                ref={captchaRef}
                sitekey={RECAPTCHA_SITE_KEY}
                onChange={setCaptcha}
                onExpired={() => setCaptcha(null)}
              />
            )}
            <Checkout>
              <Button
                type="submit"
                size="lg"
                variant="secondary"
                disabled={sendCode.isPending || (Boolean(RECAPTCHA_SITE_KEY) && !captcha)}
              >
                {sendCode.isPending ? "Sending code…" : "Email me a code"}
              </Button>
            </Checkout>
          </Panel>
        ) : (
          <Panel as="form" onSubmit={onCode} noValidate>
            <PanelTitle>Enter your code</PanelTitle>
            <Muted>
              We sent a 6-digit code to <strong>{sentTo}</strong>. It expires in 10 minutes; check
              spam if you don't see it.
            </Muted>
            <OtpInput
              maxLength={6}
              value={code}
              onChange={(value) => setCode(digitsOnlyOnChange(value))}
              inputMode="numeric"
              autoFocus
              aria-label="Voting code"
            >
              <OtpInputSlots length={6} />
            </OtpInput>
            <Checkout>
              <Button
                type="submit"
                size="lg"
                variant="secondary"
                disabled={code.length !== 6 || vote.isPending}
              >
                {vote.isPending ? "Recording your vote…" : `Vote for ${candidate.name}`}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={cooldown > 0 || sendCode.isPending}
                onClick={onResend}
              >
                {sendCode.isPending
                  ? "Sending…"
                  : cooldown > 0
                    ? `Send me a new code (${cooldown}s)`
                    : "Send me a new code"}
              </Button>
              <Button type="button" variant="ghost" onClick={() => setSentTo(null)}>
                Use a different email
              </Button>
            </Checkout>
          </Panel>
        )}
      </Container>
    </PageSection>
  );
}
