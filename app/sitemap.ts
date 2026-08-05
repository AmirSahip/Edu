import type { MetadataRoute } from "next";
import { getStore } from "@/lib/db/store";
import { SITE_URL } from "@/lib/constants";

export default function sitemap(): MetadataRoute.Sitemap {
  const store = getStore();
  const categories = store.categories.map((c) => ({
    url: `${SITE_URL}/${c.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const lessons = store.lessons
    .filter((l) => l.published)
    .map((l) => ({
      url: `${SITE_URL}/lessons/${l.slug}`,
      lastModified: new Date(l.publishedAt),
      changeFrequency: "weekly" as const,
      priority: 0.85,
    }));

  const articles = store.articles
    .filter((a) => a.published)
    .map((a) => ({
      url: `${SITE_URL}/articles/${a.slug}`,
      lastModified: new Date(a.publishedAt),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    }));

  return [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${SITE_URL}/pricing`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/dictionary`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.7,
    },
    ...categories,
    ...lessons,
    ...articles,
  ];
}
