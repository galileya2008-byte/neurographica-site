"use client";

import { useEffect, useState } from "react";
import { Bookmark, Check, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteImage } from "@/components/ui/site-image";
import type { UpdateCard } from "@/lib/content/updates";

const storageKey = "neirogalina-saved-updates-v1";
const categories = ["Все", "Подборки", "Полезное", "Предложения", "Избранное"] as const;
type Filter = typeof categories[number];
const pageUrl = "https://siteneirogalina.ru/podarki/";

export function UpdatesHub({ cards }: { cards: UpdateCard[] }) {
  const [filter, setFilter] = useState<Filter>("Все");
  const [saved, setSaved] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const [bookmarkHelp, setBookmarkHelp] = useState(false);

  useEffect(() => {
    try {
      const value: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
      if (Array.isArray(value)) setSaved(value.filter((id): id is string => typeof id === "string"));
    } catch { /* Избранное остаётся доступным в текущем сеансе. */ }
  }, []);

  function toggleSaved(id: string) {
    const next = saved.includes(id) ? saved.filter((item) => item !== id) : [...saved, id];
    setSaved(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setNotice(next.includes(id) ? "Карточка сохранена в избранное на этом устройстве." : "Карточка удалена из избранного.");
    } catch {
      setNotice("Браузер не разрешил сохранение. Избранное доступно до закрытия страницы.");
    }
  }

  async function sharePage() {
    try {
      if (navigator.share) {
        await navigator.share({ title: "Для себя — НейроГалина", url: pageUrl });
        setNotice("Ссылка готова для отправки.");
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(pageUrl);
        setNotice("Ссылка скопирована. Отправьте её себе в «Избранное» Telegram.");
      } else {
        setBookmarkHelp(true);
        setNotice("Скопируйте адрес страницы из адресной строки браузера.");
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setBookmarkHelp(true);
      setNotice("Не удалось скопировать ссылку автоматически. Скопируйте её из адресной строки.");
    }
  }

  const visible = cards.filter((card) => filter === "Все" || (filter === "Избранное" ? saved.includes(card.id) : card.category === filter));

  return (
    <>
      <div className="rounded-3xl border border-gold/25 bg-card/80 p-6 md:p-8">
        <h2 className="text-2xl">Сохраните место для новых открытий</h2>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-muted">Новые материалы появляются вверху страницы. Сохраните ссылку, чтобы вернуться, а интересные карточки добавляйте в своё избранное.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button onClick={() => setBookmarkHelp(!bookmarkHelp)} variant="secondary" aria-expanded={bookmarkHelp}><Bookmark size={18} aria-hidden="true" />Как сохранить страницу</Button>
          <Button onClick={sharePage} variant="secondary"><Share2 size={18} aria-hidden="true" />Сохранить или поделиться ссылкой</Button>
          <Button href="https://t.me/neiro_galina">Узнавать об обновлениях в Telegram</Button>
        </div>
        {bookmarkHelp && <div className="mt-5 rounded-2xl bg-warm/60 p-5 text-base leading-relaxed"><p><strong>На компьютере:</strong> нажмите Ctrl+D, на Mac — ⌘+D.</p><p className="mt-2"><strong>На телефоне:</strong> откройте меню браузера или «Поделиться» и выберите добавление в закладки. Название пункта зависит от браузера.</p><p className="mt-2">Или отправьте себе ссылку в «Избранное» Telegram: <a className="break-all underline" href={pageUrl}>{pageUrl}</a></p></div>}
        <p role="status" aria-live="polite" className="mt-3 text-sm text-muted">{notice}</p>
      </div>

      <nav aria-label="Разделы подборки" className="my-8 flex flex-wrap gap-2">
        {categories.map((category) => <button key={category} type="button" aria-pressed={filter === category} onClick={() => setFilter(category)} className={`min-h-12 rounded-full border px-5 py-3 text-base transition-colors focus-visible:outline-2 focus-visible:outline-gold ${filter === category ? "border-accent bg-accent text-accent-foreground" : "border-gold/25 bg-card hover:border-gold"}`}>{category}{category === "Избранное" && saved.length > 0 ? ` (${saved.length})` : ""}</button>)}
      </nav>

      <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((card) => <article key={card.id} className="flex h-full flex-col overflow-hidden rounded-3xl border border-gold/20 bg-card shadow-soft">
          <a href={card.href} className="relative block aspect-[3/2] overflow-hidden" {...(card.href.startsWith("https:") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            <SiteImage src={card.image} alt={card.title} fill sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw" className="object-cover transition-transform duration-300 hover:scale-[1.03]" />
          </a>
          <div className="flex flex-1 flex-col p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted"><span className="font-medium text-gold">{card.category}</span><time dateTime={card.date}>{new Date(`${card.date}T12:00:00+03:00`).toLocaleDateString("ru-RU", { timeZone: "Europe/Moscow" })}</time></div>
            <h2 className="mt-4 text-2xl leading-snug"><a href={card.href}>{card.title}</a></h2>
            <p className="mt-3 flex-1 text-base leading-relaxed text-muted">{card.description}</p>
            {card.note && <p className="mt-4 text-sm font-medium text-accent">{card.note}</p>}
            <div className="mt-5 flex flex-wrap items-center gap-3"><Button href={card.href} size="sm">{card.action}</Button><button type="button" onClick={() => toggleSaved(card.id)} aria-pressed={saved.includes(card.id)} aria-label={`${saved.includes(card.id) ? "Убрать из избранного" : "В избранное"}: ${card.title}`} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-gold/25 px-4 py-2 text-sm hover:bg-warm focus-visible:outline-2 focus-visible:outline-gold">{saved.includes(card.id) ? <Check size={17} aria-hidden="true" /> : <Bookmark size={17} aria-hidden="true" />}{saved.includes(card.id) ? "Сохранено" : "Сохранить"}</button></div>
          </div>
        </article>)}
      </div>
      {visible.length === 0 && <div className="rounded-3xl border border-gold/20 p-8 text-base leading-relaxed text-muted">Пока здесь нет сохранённых карточек. Нажмите «Сохранить» у понравившегося материала в разделе «Все».</div>}
      <p className="mt-6 text-sm leading-relaxed text-muted">Избранное хранится только в этом браузере на этом устройстве. После очистки данных браузера оно может исчезнуть.</p>
    </>
  );
}
