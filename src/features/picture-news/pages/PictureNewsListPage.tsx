import { useSearchParams } from "react-router-dom";
import { ImageOff, WifiOff } from "lucide-react";
import { Container, PageHeroBanner, PageSection, StateMessage } from "@/shared/components";
import { LoadingState } from "@/shared/ui";
import { usePictureNewsList } from "@/features/picture-news/api";
import { NewsGrid, NewsPager } from "@/features/picture-news/components";

// Fills three rows on wide screens.
const PAGE_SIZE = 9;

export function PictureNewsListPage() {
  const { data, isLoading, isError } = usePictureNewsList();
  // The page number lives in the address, so Back and shared links keep it.
  const [params, setParams] = useSearchParams();
  const total = Math.max(1, Math.ceil((data?.length ?? 0) / PAGE_SIZE));
  const page = Math.min(total, Math.max(1, Math.floor(Number(params.get("page"))) || 1));

  const goTo = (next: number) => {
    setParams(next === 1 ? {} : { page: String(next) });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <PageHeroBanner
        eyebrow="Highlights"
        title="Photo News"
        subtitle="Stories, culture, and destination moments from across Akwa Ibom."
      />
      <PageSection>
        <Container>
          {isLoading && <LoadingState label="Loading stories…" />}
          {isError && (
            <StateMessage
              icon={<WifiOff size={28} />}
              title="Unable to load photo news"
              message="Something went wrong. Please try again shortly."
            />
          )}
          {data && data.length === 0 && (
            <StateMessage
              icon={<ImageOff size={28} />}
              title="No stories yet"
              message="Check back soon for new updates."
            />
          )}
          {data && data.length > 0 && (
            <>
              <NewsGrid items={data.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)} />
              <NewsPager page={page} total={total} onChange={goTo} />
            </>
          )}
        </Container>
      </PageSection>
    </>
  );
}
