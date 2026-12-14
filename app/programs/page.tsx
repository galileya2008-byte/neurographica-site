import { MandalaAnnouncement } from "@/components/sections/products/mandala-announcement";
import type { Metadata } from "next";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Container } from "@/components/layout/container";
import { CatalogClient } from "@/components/catalog/catalog-client";
import { ProductGrid } from "@/components/catalog/product-grid";
import { getAllPrograms } from "@/lib/content/products";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Программы по нейрографике и развитию эксперта",
  description:
    "Онлайн-курсы по нейрографике и ИИ. Научитесь рисовать нейромандалы, изучите нейрокомпозицию и работу с намерением. Программы и условия обучения на GetCourse.",
  path: "/programs",
  keywords: [
    "программы нейрографика",
    "рисование мандал",
    "нейромандалы",
    "нейрокомпозиция",
    "ИИ для экспертов",
    "продвижение услуги",
    "намерение",
    "планирование",
  ],
});

export default function ProgramsPage() {
  const products = getAllPrograms();

  return (
    <section className="section-padding pt-32">
      <Container size="wide">
        <Breadcrumbs
          items={[
            { label: "Главная", href: "/" },
            { label: "Программы" },
          ]}
        />

        <div className="mb-10 max-w-3xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-gold">
            Каталог
          </p>
          <h1 className="mt-3 text-4xl md:text-5xl">
            Программы по нейрографике и развитию эксперта
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-muted">
            Выберите тему для обучения — рисование мандал, нейрокомпозицию,
            работу с намерением или продвижение услуг с ИИ.
          </p>
        </div>

        <div className="mb-12">
          <MandalaAnnouncement />
        </div>

        <Suspense
          fallback={<ProductGrid products={products} />}
        >
          <CatalogClient products={products} typeLabel="программу" />
        </Suspense>
      </Container>
    </section>
  );
}
