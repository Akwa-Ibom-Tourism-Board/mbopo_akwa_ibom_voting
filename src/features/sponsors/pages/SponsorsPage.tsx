import { Handshake, WifiOff } from "lucide-react";
import { Container, PageHeroBanner, PageSection, StateMessage } from "@/shared/components";
import { LoadingState } from "@/shared/ui";
import { useSponsors } from "@/features/sponsors/api";
import { SponsorGrid } from "@/features/sponsors/components";

export function SponsorsPage() {
  const { data, isLoading, isError } = useSponsors();

  return (
    <>
      <PageHeroBanner
        eyebrow="With Gratitude"
        title="Thank You to Our Partners"
        subtitle="We are grateful to the partners helping make Mbopo Akwa Ibom possible."
      />
      <PageSection>
        <Container>
          {isLoading && <LoadingState label="Loading partners…" />}
          {isError && (
            <StateMessage
              icon={<WifiOff size={28} />}
              title="Unable to load partners"
              message="Something went wrong. Please try again shortly."
            />
          )}
          {data && data.length === 0 && (
            <StateMessage
              icon={<Handshake size={28} />}
              title="No partners yet"
              message="Check back soon — our sponsors will be listed here."
            />
          )}
          {data && data.length > 0 && <SponsorGrid sponsors={data} />}
        </Container>
      </PageSection>
    </>
  );
}
