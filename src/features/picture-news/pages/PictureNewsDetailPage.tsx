import styled from "styled-components";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, FileX } from "lucide-react";
import { Container, PageSection, StateMessage } from "@/shared/components";
import { LoadingState } from "@/shared/ui";
import { formatDate } from "@/lib/formatters";
import { usePictureNewsItem } from "@/features/picture-news/api";
import { NewsGallery } from "@/features/picture-news/components";
import { parseYoutubeId, youtubeEmbedUrl } from "@/lib/youtube";

const BackLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 20px;
  color: ${({ theme }) => theme.colors.primary.DEFAULT};
  font-size: 0.875rem;
  font-weight: 700;
`;

// The photo at its own shape, shrunk only if it's taller than the screen.
const Hero = styled.img`
  display: block;
  max-width: 100%;
  max-height: 80vh;
  margin: 0 auto;
  border-radius: ${({ theme }) => theme.radii["2xl"]};
  box-shadow: ${({ theme }) => theme.shadows.lg};
`;

const Article = styled.article`
  margin-top: 32px;
`;

const PublishedAt = styled.time`
  color: ${({ theme }) => theme.colors.secondary.DEFAULT};
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
`;

const Title = styled.h1`
  margin: 8px 0 24px;
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: clamp(1.9rem, 4vw, 2.75rem);
  line-height: 1.15;
  color: ${({ theme }) => theme.colors.primary.DEFAULT};
`;

const Paragraph = styled.p`
  margin: 0 0 18px;
  color: ${({ theme }) => theme.colors.gray700};
  font-size: 1.02rem;
  line-height: 1.9;
`;

const GallerySection = styled.section`
  margin-top: 40px;
`;

const Videos = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 16px;
  margin-top: 40px;
`;

const VideoFrame = styled.div`
  position: relative;
  overflow: hidden;
  padding-top: 56.25%;
  border-radius: ${({ theme }) => theme.radii["2xl"]};
  background: ${({ theme }) => theme.colors.black};

  iframe {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    border: 0;
  }
`;

export function PictureNewsDetailPage() {
  const { id = "" } = useParams();
  const { data: item, isLoading, isError } = usePictureNewsItem(id);

  if (isLoading) {
    return (
      <PageSection $clearHeader>
        <Container $maxWidth={820}>
          <LoadingState label="Loading story…" />
        </Container>
      </PageSection>
    );
  }

  if (isError || !item) {
    return (
      <PageSection $clearHeader>
        <Container $maxWidth={720}>
          <StateMessage
            icon={<FileX size={28} />}
            title="Story not found"
            message="This story doesn't exist or has been removed."
            actionTo="/picture-news"
            actionLabel="Back to Photo News"
          />
        </Container>
      </PageSection>
    );
  }

  const embeddedVideos = (item.videoUrls ?? [])
    .map((url) => parseYoutubeId(url))
    .filter((id): id is string => Boolean(id))
    .map(youtubeEmbedUrl);

  return (
    <PageSection $clearHeader>
      <Container $maxWidth={820}>
        <BackLink to="/picture-news">
          <ArrowLeft size={16} aria-hidden /> Back to Photo News
        </BackLink>
        <Hero src={item.coverImage} alt={item.title} />
        <Article>
          <PublishedAt dateTime={item.publishedAt}>{formatDate(item.publishedAt)}</PublishedAt>
          <Title>{item.title}</Title>
          {item.body.map((paragraph) => (
            <Paragraph key={paragraph}>{paragraph}</Paragraph>
          ))}
        </Article>

        {item.images && item.images.length > 1 && (
          <GallerySection>
            <NewsGallery images={item.images} title={item.title} />
          </GallerySection>
        )}

        {embeddedVideos.length > 0 && (
          <Videos>
            {embeddedVideos.map((url, index) => (
              <VideoFrame key={url}>
                <iframe
                  src={url}
                  title={`${item.title} video ${index + 1}`}
                  loading="lazy"
                  allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </VideoFrame>
            ))}
          </Videos>
        )}
      </Container>
    </PageSection>
  );
}
