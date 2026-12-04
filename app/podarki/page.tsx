import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Container } from "@/components/layout/container";
import { CurvedLines } from "@/components/decor/curved-lines";
import { UpdatesHub } from "@/components/updates/updates-hub";
import { curatedUpdates, type UpdateCard } from "@/lib/content/updates";
import { getAllMaterials } from "@/lib/content/materials";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Для себя: полезные материалы, подборки и предложения",
  description: "Подборки фильмов, практики, статьи и предложения НейроГалины. Сохраняйте понравившееся и возвращайтесь за новыми материалами.",
  path: "/podarki/",
  image: "/images/covers/winter-films.webp",
  keywords: ["полезные материалы", "новогодние фильмы", "НейроГалина", "практики для себя"],
});

export default function UpdatesPage() {
  const materials: UpdateCard[] = getAllMaterials().map((material) => ({
    id: `material-${material.id}`,
    category: "Полезное",
    title: material.title,
    description: material.excerpt,
    image: material.cover || "/images/galina/at-work.png",
    href: `/materials/${material.slug}/`,
    date: material.publishedAt,
    action: material.type === "podcast" ? "Открыть выпуск" : "Открыть материал",
    note: "Бесплатно",
  }));
  const cards = [...curatedUpdates, ...materials].sort((a, b) => b.date.localeCompare(a.date));
  const latest = cards[0]?.date;
  return (
    <section className="relative overflow-hidden section-padding pt-32">
      <CurvedLines variant="hero" className="opacity-55" />
      <Container className="relative z-10">
        <Breadcrumbs items={[{ label: "Главная", href: "/" }, { label: "Для себя" }]} />
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-gold">Ваша полка полезного</p>
        <h1 className="mt-4 max-w-4xl text-balance text-4xl md:text-6xl">Для себя: полезное и предложения</h1>
        <p className="mt-6 max-w-3xl text-lg leading-relaxed text-muted">Идеи для тёплого вечера, практики для ясности, новые материалы и занятия. Выбирайте то, что нужно сейчас, и возвращайтесь за обновлениями.</p>
        {latest && <p className="mt-4 text-sm text-muted">Последнее обновление: <time dateTime={latest}>{new Date(`${latest}T12:00:00+03:00`).toLocaleDateString("ru-RU", { timeZone: "Europe/Moscow", day: "numeric", month: "long", year: "numeric" })}</time></p>}
        <div className="mt-10"><UpdatesHub cards={cards} /></div>
      </Container>
    </section>
  );
}
