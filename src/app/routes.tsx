import { Navigate, Route, Routes } from "react-router-dom";
import { Compass } from "lucide-react";
import { Container, PageSection, PageShell, StateMessage } from "@/shared/components";
import { PictureNewsDetailPage, PictureNewsListPage } from "@/features/picture-news/pages";
import {
  CandidateDetailPage,
  CandidatesPage,
  VoteConfirmationPage,
  VotePage,
} from "@/features/voting/pages";
import { SponsorsPage } from "@/features/sponsors/pages";

function NotFoundPage() {
  return (
    <PageSection $clearHeader>
      <Container $maxWidth={720}>
        <StateMessage
          icon={<Compass size={28} />}
          title="Page not found"
          message="The page you are looking for does not exist."
          actionTo="/picture-news"
          actionLabel="Back to home"
        />
      </Container>
    </PageSection>
  );
}

export function AppRoutes() {
  return (
    <PageShell>
      <Routes>
        <Route path="/" element={<Navigate to="/picture-news" replace />} />
        <Route path="/picture-news" element={<PictureNewsListPage />} />
        <Route path="/picture-news/:id" element={<PictureNewsDetailPage />} />
        <Route path="/voting" element={<CandidatesPage />} />
        <Route path="/voting/:referenceCode" element={<CandidateDetailPage />} />
        <Route path="/voting/:referenceCode/vote" element={<VotePage />} />
        <Route path="/voting/:referenceCode/vote/confirmation" element={<VoteConfirmationPage />} />
        <Route path="/sponsors" element={<SponsorsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </PageShell>
  );
}
