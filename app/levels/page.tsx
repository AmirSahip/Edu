import { SectionPage } from "@/components/sections/section-page";
import { pageContents } from "@/data/pages";
import { buildMetadata } from "@/lib/seo";

const slug = "levels" as const;
const page = pageContents[slug];

export const metadata = buildMetadata({
  title: page.title,
  description: page.description,
  path: `/${slug}`,
});

export default function LevelsPage() {
  return <SectionPage slug={slug} />;
}
