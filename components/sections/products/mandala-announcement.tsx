import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SiteImage } from "@/components/ui/site-image";

export function MandalaAnnouncement() {
  return (
    <section aria-labelledby="mandala-course" className="grid items-center gap-6 overflow-hidden rounded-[2rem] border border-border bg-card p-4 shadow-card md:p-8 lg:grid-cols-2 lg:gap-10">
      <SiteImage
        src="/images/covers/neiro-mandaly.webp"
        alt="НейроМандалы. Архитектура твоих возможностей — золотой лотос на изумрудном фоне"
        width={1200}
        height={628}
        sizes="(max-width: 1023px) 95vw, 580px"
        className="h-auto w-full rounded-[1.4rem]"
      />
      <div className="min-w-0 px-1 pb-2">
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-accent">
          Старт обучения · <time dateTime="2026-12-15">15 декабря 2026</time>
        </p>
        <h2 id="mandala-course" className="mt-3 text-balance text-3xl md:text-4xl">
          НейроМандалы. Архитектура твоих возможностей
        </h2>
        <p className="mt-4 leading-relaxed text-muted">
          На онлайн-курсе Галины Оноприенко вы научитесь рисовать мандалы с нуля.
          За 12 уроков разберёте основы композиции, подберёте личные символы и создадите
          восемь мандал. Вспомните, на кого в семье можно опереться, разложите свой
          проект на четыре шага и нарисуете спираль новых возможностей.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Доступ на GetCourse на 6 месяцев, в закрытом Telegram-канале — бессрочно.
          Есть обратная связь. Для получения сертификата сдайте две работы.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <Button href="https://neirogalina.getcourse.ru/neiro-mandaly">Программа на GetCourse</Button>
          <Link className="text-sm font-medium text-accent underline underline-offset-4" href="/materials/pochemu-risuyut-mandaly/">
            В чём сила мандалы?
          </Link>
        </div>
      </div>
    </section>
  );
}
