import { notFound } from "next/navigation";
import { getUnitBySlug } from "@/content/units";
import { LessonShell } from "@/components/lesson/LessonShell";

export default async function LessonPage({
  params,
}: {
  params: Promise<{ unitSlug: string; lessonSlug: string }>;
}) {
  const { unitSlug, lessonSlug } = await params;
  const unit = getUnitBySlug(unitSlug);
  const lesson = unit?.lessons.find((l) => l.slug === lessonSlug);
  if (!unit || !lesson) notFound();

  return <LessonShell unit={unit} lesson={lesson} />;
}
