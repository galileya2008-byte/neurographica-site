import { Button } from "@/components/ui/button";
import { SiteImage } from "@/components/ui/site-image";

export function AnnouncementView({ values, preview = false }: { values: Record<string, string>; preview?: boolean }) {
  const field = (name: string) => values["home.mandala." + name]?.trim() ?? "";
  const image = field("image");
  const showImage = /^\/(?!\/)/.test(image) && !image.includes("\\");
  if (!field("title")) return null;
  return (
    <section aria-labelledby="mandala-course" className={"grid items-center gap-6 overflow-hidden rounded-[2rem] border border-border bg-card p-4 shadow-card md:p-8 lg:gap-10 " + (showImage ? "lg:grid-cols-2" : "")}>
      {showImage && <SiteImage
        src={image}
        alt={field("alt")}
        width={1200}
        height={628}
        sizes="(max-width: 1023px) 95vw, 580px"
        className="h-auto w-full rounded-[1.4rem]"
      />}
      <div className="min-w-0 px-1 pb-2">
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-accent">
          {field("start")}
        </p>
        <h2 id="mandala-course" className="mt-3 text-balance text-3xl md:text-4xl">
          {field("title")}
        </h2>
        <p className="mt-4 whitespace-pre-line leading-relaxed text-muted">
          {field("description")}
        </p>
        <p className="mt-3 text-sm whitespace-pre-line leading-relaxed text-muted">
          {field("details")}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          {field("courseLabel") && <Button type="button" disabled={preview} href={preview ? undefined : field("courseUrl")}>{field("courseLabel")}</Button>}
          {field("articleLabel") && <a className="text-sm font-medium text-accent underline underline-offset-4" href={preview ? undefined : field("articleUrl")}>
            {field("articleLabel")}
          </a>}
        </div>
      </div>
    </section>
  );
}
