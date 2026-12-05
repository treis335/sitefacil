import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import SiteView from "@/components/SiteView";

export const dynamic = "force-dynamic";

export default async function SitePage({ params }: { params: { slug: string } }) {
  const site = await db.siteBySlug(params.slug);
  if (!site || site.estado !== "publicado") notFound();
  return <SiteView data={site} />;
}
