"use client";

import { useState } from "react";
import Link from "next/link";
import { VisualEditor } from "@/components/admin/visual-editor";
import { ArticleOptions } from "@/components/admin/article-options";
import { emptyMaterialForm, materialToForm } from "@/lib/admin/material-form";
import type { Material } from "@/types/material";

export function EditorDemo({ article }: { article?: Material }) {
  const [form, setForm] = useState(() => article ? materialToForm(article) : emptyMaterialForm());
  return (
    <section className="mx-auto max-w-4xl space-y-6 px-4 pb-20 pt-32">
      <h1 className="text-3xl">Попробуйте редактор</h1>
      <p>Это учебная копия. Правки исчезнут после обновления страницы. Публикация и отправка в Telegram отключены.</p>
      <Link className="block text-accent underline" href="/admin/">Перейти в админку</Link>
      <label className="block">Название
        <input value={form.title} className="mt-2 block w-full rounded-2xl border border-border p-3" onChange={e => setForm({ ...form, title: e.target.value })} />
      </label>
      <VisualEditor value={form.contentText} onChange={contentText => setForm(prev => ({ ...prev, contentText }))} />
      <ArticleOptions form={form} setForm={setForm} pending={null} demo />
    </section>
  );
}
