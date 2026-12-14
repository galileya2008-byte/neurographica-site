"use client";

import { useRef, useState } from "react";
import { MarkdownContent } from "@/components/ui/markdown-content";
import { Button } from "@/components/ui/button";
import { SiteImage } from "@/components/ui/site-image";
import { type MaterialFormState, willNotify } from "@/lib/admin/material-form";

const field = "mt-2 block w-full rounded-2xl border border-border bg-background px-4 py-3 text-base font-normal";

type Props = {
  form: MaterialFormState;
  setForm: React.Dispatch<React.SetStateAction<MaterialFormState>>;
  pending: string | null;
  demo?: boolean;
};

export function ArticleOptions({ form, setForm, pending, demo }: Props) {
  const preview = useRef<HTMLDialogElement>(null);
  const [phone, setPhone] = useState(false);
  const patch = (change: Partial<MaterialFormState>) => setForm(prev => ({ ...prev, ...change }));
  return (
    <>
      <div className="space-y-4 rounded-3xl border border-border bg-warm/40 p-4 md:p-6">
        <h3 className="text-xl">Кнопка под статьёй</h3>
        <div className="grid gap-4 md:grid-cols-2">
          <label>Текст кнопки
            <input className={field} value={form.buttonLabel} placeholder="Посмотреть программу"
              required={!!form.buttonHref.trim()} onChange={e => patch({ buttonLabel: e.target.value })} />
          </label>
          <label>Адрес перехода
            <input className={field} inputMode="url" value={form.buttonHref} placeholder="https://… или /programs/"
              required={!!form.buttonLabel.trim()} onChange={e => patch({ buttonHref: e.target.value })} />
          </label>
        </div>
        <p className="text-sm text-muted">Если оставить оба поля пустыми, появится обычная кнопка выбора практики.</p>
      </div>
      <details className="rounded-3xl border border-border p-5">
        <summary className="cursor-pointer text-lg font-medium">SEO · Как страница выглядит в поиске</summary>
        <label className="mt-4 block">Заголовок для поиска
          <input className={field} value={form.seoTitle} placeholder={form.title}
            onChange={e => patch({ seoTitle: e.target.value })} />
        </label>
        <label className="mt-4 block">Описание для поиска
          <textarea className={field} rows={3} value={form.seoDescription} placeholder={form.excerpt}
            onChange={e => patch({ seoDescription: e.target.value })} />
        </label>
        <p className="mt-2 text-sm text-muted">Пустые поля заполняются из названия и анонса статьи.</p>
        <div className="mt-4 break-words rounded-xl bg-warm/60 p-4">
          <p className="text-lg text-accent">{form.seoTitle || form.title}</p>
          <p className="text-sm text-muted">{form.seoDescription || form.excerpt}</p>
        </div>
      </details>
      <div className="rounded-3xl border border-border p-5">
        <label className="flex items-center gap-3 font-medium">
          <input type="checkbox" className="size-5 shrink-0 accent-accent" checked={form.notifyTelegram}
            onChange={e => patch({ notifyTelegram: e.target.checked })} />
          Анонс в Telegram · @neiro_galina
        </label>
        <p className="mt-2 text-sm text-muted" role="status">{demo ? "В учебной копии анонсы не отправляются." : willNotify(form)
          ? "После подтверждения и публикации на сайте анонс уйдёт подписчикам."
          : form.notifyTelegram ? "При обычной правке повторной отправки не будет."
          : "Сохранится только на сайте. Позже можно включить отправку и сохранить ещё раз."}</p>
      </div>
      <Button type="button" variant="secondary" onClick={() => preview.current?.showModal()}>Предпросмотр статьи</Button>
      <dialog ref={preview} aria-label="Предпросмотр статьи"
        className="m-auto max-h-[92dvh] w-[96vw] max-w-4xl overflow-auto rounded-3xl bg-background text-foreground shadow-xl backdrop:bg-black/50">
        <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 border-b border-border bg-background p-3">
          <button type="button" className="rounded-full border border-border px-3 py-2 text-sm" onClick={() => setPhone(!phone)}>
            {phone ? "На всю ширину" : "На телефоне"}
          </button>
          <Button type="button" size="sm" onClick={() => preview.current?.close()}>К правкам</Button>
        </div>
        <article className={"mx-auto break-words p-5 [overflow-wrap:anywhere] " + (phone ? "max-w-[390px]" : "max-w-3xl md:p-10")}>
          <h1 className={phone ? "text-3xl" : "text-4xl"}>{form.title || "Без названия"}</h1>
          <p className="my-5 text-lg text-muted">{form.excerpt}</p>
          {pending || form.cover ? (
            <SiteImage src={pending || form.cover} alt="" width={900} height={560} unoptimized
              className="mb-6 aspect-[16/10] w-full rounded-3xl object-cover" />
          ) : null}
          <div onClick={e => { if ((e.target as Element).closest("a")) e.preventDefault(); }}>
            <MarkdownContent content={form.contentText} />
          </div>
          <div className="mt-8 border-t border-border pt-5">
            <span className="inline-block rounded-full bg-accent px-5 py-3 text-accent-foreground">{form.buttonLabel || "Выбрать практику по теме"}</span>
            <p className="mt-2 text-sm text-muted">{form.buttonHref || "/topics/"}</p>
          </div>
        </article>
      </dialog>
    </>
  );
}
