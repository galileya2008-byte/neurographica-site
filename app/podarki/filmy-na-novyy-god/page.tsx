import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { SiteImage } from "@/components/ui/site-image";
import { winterFilms } from "@/lib/content/updates";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "4 фильма для зимнего вечера: о выборе и переменах",
  description: "Новогодняя подборка: «Отпуск по обмену», «Клаус», «Эта замечательная жизнь» и «Рождественская история». Без спойлеров, с вопросами для обсуждения.",
  path: "/podarki/filmy-na-novyy-god/",
  image: "/images/covers/winter-films.webp",
});

export default function WinterFilmsPage() {
  return <section className="section-padding pt-32"><Container className="max-w-4xl">
    <Breadcrumbs items={[{ label: "Главная", href: "/" }, { label: "Для себя", href: "/podarki/" }, { label: "Кино для зимнего вечера" }]} />
    <p className="text-sm font-medium uppercase tracking-[0.2em] text-gold">Подборка · 4 декабря 2026</p>
    <h1 className="mt-4 text-4xl leading-tight md:text-5xl">Кино для зимнего вечера</h1>
    <p className="mt-5 text-lg leading-relaxed text-muted">Четыре истории о выборе, поддержке и переменах. Выберите фильм под своё настроение, а после просмотра — один вопрос для разговора с близкими или размышления наедине.</p>
    <div className="relative mt-8 aspect-[3/2] overflow-hidden rounded-3xl"><SiteImage src="/images/covers/winter-films.webp" alt="Кино для зимнего вечера: четыре истории о выборе и переменах" fill priority sizes="(max-width: 900px) 100vw, 900px" className="object-cover" /></div>
    <div className="mt-10 space-y-6">{winterFilms.map((film) => <article key={film.title} className="rounded-3xl border border-gold/20 bg-card p-6 md:p-8">
      <p className="text-sm text-gold">{film.year}</p><h2 className="mt-2 text-3xl">{film.title}</h2>
      <p className="mt-4 text-lg leading-relaxed text-muted">{film.description}</p>
      <div className="mt-5 rounded-2xl bg-warm/60 p-5"><p className="text-sm font-medium uppercase tracking-wider text-gold">Вопрос после просмотра</p><p className="mt-2 text-lg leading-relaxed">{film.question}</p></div>
      <a href={film.source} target="_blank" rel="noopener noreferrer" className="mt-5 inline-block text-sm text-accent underline underline-offset-4">Подробнее о фильме</a>
    </article>)}</div>
    <p className="mt-8 text-base leading-relaxed text-muted">Сохраните подборку к каникулам. Не обязательно смотреть всё: начните с одной истории, которая подходит вам по настроению.</p>
    <div className="mt-10 rounded-3xl border border-gold/25 bg-card p-7"><h2 className="text-3xl">Оставьте вечер и для своей истории</h2><p className="mt-4 text-lg leading-relaxed text-muted">В Адвенте НейроГалины каждый день открывается новое окошко с практиками и творческими заданиями. Вход бесплатный, через регистрацию в школе.</p><div className="mt-6 flex flex-wrap gap-3"><Button href="https://neirogalina.ru/advent-2026">Открыть Адвент</Button><Button href="/podarki/" variant="secondary">Все материалы и предложения</Button></div></div>
  </Container></section>;
}
