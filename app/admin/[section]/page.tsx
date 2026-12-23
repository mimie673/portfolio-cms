import { notFound } from "next/navigation";
import { CONTENT_SECTIONS } from "@/lib/adminNav";

export default async function SectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  const current = CONTENT_SECTIONS.find((s) => s.slug === section);
  if (!current) notFound();

  return (
    <>
      <p className="text-sm text-soft">Site content</p>
      <h1 className="font-display text-4xl">{current.label}</h1>
      <p className="mt-6 max-w-xl text-soft">
        The editor for this section arrives in Week 5. For now, content is still
        edited in the Convex dashboard.
      </p>
    </>
  );
}