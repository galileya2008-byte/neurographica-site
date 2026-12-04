import { Button } from "@/components/ui/button";
import { Section } from "@/components/layout/section";
import { SiteImage } from "@/components/ui/site-image";

export function RewardsTeaser() {
  return <Section tone="accent" lines="left">
    <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
      <div><p className="text-sm font-medium uppercase tracking-[0.2em] text-gold">Для себя</p>
        <h2 className="mt-4 text-balance text-3xl md:text-4xl lg:text-5xl">Полезное, к которому хочется вернуться</h2>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">Подборки для вдохновения, практики, статьи и предложения на занятия. Сохраните страницу: новые материалы появляются вверху.</p>
        <div className="mt-8"><Button href="/podarki/" size="lg">Открыть подборки и предложения</Button></div>
      </div>
      <div className="relative aspect-[3/2] overflow-hidden rounded-3xl"><SiteImage src="/images/covers/winter-films.webp" alt="Кино для зимнего вечера — новая полезная подборка" fill sizes="(max-width: 1023px) 100vw, 45vw" className="object-cover" /></div>
    </div>
  </Section>;
}
