export interface PictureNewsItem {
  id: string;
  title: string;
  summary: string;
  coverImage: string;
  images?: string[];
  // YouTube links Media attached to the post (admin frontend's NewsPost.videoUrls).
  videoUrls?: string[];
  body: string[];
  publishedAt: string;
}
