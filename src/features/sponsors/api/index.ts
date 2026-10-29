import { useQuery } from "@tanstack/react-query";
import { request } from "@/lib/http";
import type { Sponsor } from "@/features/sponsors/types";

interface BackendSponsor {
  id: string;
  name: string;
  description: string | null;
  websiteUrl: string | null;
  logoUrl: string | null;
}

const fromBackend = (s: BackendSponsor): Sponsor => ({
  id: s.id,
  name: s.name,
  logo: s.logoUrl ?? "",
  description: s.description ?? "",
  websiteUrl: s.websiteUrl ?? undefined,
});

export async function getSponsors(): Promise<Sponsor[]> {
  const sponsors = await request<BackendSponsor[]>("/public/sponsors");
  return sponsors.map(fromBackend);
}

export function useSponsors() {
  return useQuery({
    queryKey: ["sponsors"],
    queryFn: getSponsors,
  });
}
