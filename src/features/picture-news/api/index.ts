import { useQuery } from "@tanstack/react-query";
import { request } from "@/lib/http";
import type { PictureNewsItem } from "@/features/picture-news/types";

interface BackendNewsPost {
  id: string;
  title: string;
  summary: string;
  body: string[];
  coverImageUrl: string | null;
  images: string[];
  videoUrls: string[];
  publishedAt: string;
}

const fromBackend = (p: BackendNewsPost): PictureNewsItem => ({
  id: p.id,
  title: p.title,
  summary: p.summary,
  coverImage: p.coverImageUrl ?? "",
  images: p.images,
  videoUrls: p.videoUrls,
  body: p.body,
  publishedAt: p.publishedAt,
});

export async function getPictureNewsList(): Promise<PictureNewsItem[]> {
  const posts = await request<BackendNewsPost[]>("/public/news");
  return posts.map(fromBackend);
}

export async function getPictureNewsItem(id: string): Promise<PictureNewsItem | undefined> {
  const posts = await getPictureNewsList();
  return posts.find((item) => item.id === id);
}

export function usePictureNewsList() {
  return useQuery({
    queryKey: ["picture-news"],
    queryFn: getPictureNewsList,
  });
}

export function usePictureNewsItem(id: string) {
  return useQuery({
    queryKey: ["picture-news", id],
    queryFn: () => getPictureNewsItem(id),
    enabled: Boolean(id),
  });
}
