"use client";

import { useState, useTransition } from "react";
import { publishLessonAction } from "@/features/admin/actions";
import type { AdminLessonRow } from "@/lib/data/admin-queries";

export function LessonsTable({ lessons }: { lessons: AdminLessonRow[] }) {
  const [rows, setRows] = useState(lessons);
  const [isPending, startTransition] = useTransition();

  function togglePublish(lessonId: string, current: boolean) {
    setRows((prev) => prev.map((r) => (r.id === lessonId ? { ...r, is_published: !current } : r)));
    startTransition(async () => {
      await publishLessonAction(lessonId, !current);
    });
  }

  return (
    <div className="overflow-x-auto rounded-xl2 bg-white shadow-sm" dir="rtl">
      <table className="w-full text-right text-sm">
        <thead className="border-b border-brand-blue-light text-brand-navy/60">
          <tr>
            <th className="p-3">الترتيب</th>
            <th className="p-3">عنوان الدرس</th>
            <th className="p-3">الحالة</th>
            <th className="p-3">آخر تحديث</th>
            <th className="p-3"></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((lesson) => (
            <tr key={lesson.id} className="border-b border-brand-blue-lighter last:border-0">
              <td className="p-3 text-brand-navy/60">{lesson.order_index}</td>
              <td className="p-3 font-medium text-brand-navy">{lesson.title}</td>
              <td className="p-3">
                <span
                  className={
                    lesson.is_published
                      ? "rounded-full bg-brand-teal/10 px-2 py-1 text-xs text-brand-teal"
                      : "rounded-full bg-brand-amber/10 px-2 py-1 text-xs text-brand-amber"
                  }
                >
                  {lesson.is_published ? "منشور" : "مسودة"}
                </span>
              </td>
              <td className="p-3 text-brand-navy/60">
                {new Date(lesson.updated_at).toLocaleDateString("ar-EG")}
              </td>
              <td className="p-3">
                <button
                  disabled={isPending}
                  onClick={() => togglePublish(lesson.id, lesson.is_published)}
                  className="text-xs text-brand-blue underline disabled:opacity-50"
                >
                  {lesson.is_published ? "إلغاء النشر" : "نشر"}
                </button>
              </td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={5} className="p-6 text-center text-brand-navy/50">
                لا توجد دروس بعد
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
