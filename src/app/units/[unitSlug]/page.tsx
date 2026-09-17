import { notFound } from "next/navigation";
import { getUnitBySlug } from "@/content/units";
import { Card } from "@/components/ui/Card";
import { UnitLessonList } from "@/components/lesson/UnitLessonList";

export default async function UnitPage({
  params,
}: {
  params: Promise<{ unitSlug: string }>;
}) {
  const { unitSlug } = await params;
  const unit = getUnitBySlug(unitSlug);
  if (!unit) notFound();

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-8">
      <div>
        <p className="text-xs font-mono text-text-muted mb-2">UNIT {unit.order}</p>
        <h1 className="text-2xl md:text-3xl font-bold text-text-primary mb-2">{unit.title}</h1>
        <p className="text-text-secondary">{unit.description}</p>
      </div>

      {unit.status === "coming-soon" ? (
        <Card className="text-center py-12">
          <p className="text-text-secondary">This unit is being built next — check back soon.</p>
        </Card>
      ) : (
        <UnitLessonList unit={unit} />
      )}
    </div>
  );
}
