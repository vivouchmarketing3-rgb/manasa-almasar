import { getLessonContent } from "@/lib/data/student-queries";
import { LessonRenderer } from "@/components/student/LessonRenderer";

export const dynamic = "force-dynamic";

export default async function LessonPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const lesson = await getLessonContent(id);

  return <LessonRenderer lessonId={lesson.id} title={lesson.title} contentJson={lesson.content_json} />;
}
