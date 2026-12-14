"use client";

import { useEffect, useRef, useState } from "react";
import { Link2, Send, Share2 } from "lucide-react";

const platforms = {
  Instagram: { href: "https://www.instagram.com/", hint: "Вставьте ссылку в личное сообщение или в стикер «Ссылка» в истории." },
  Дзен: { href: "https://dzen.ru/profile/editor", hint: "Вставьте ссылку в свой пост в Дзене." },
};
type Target = keyof typeof platforms | "link";
const chip = "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium text-accent transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export function ArticleShare({ title, url }: { title: string; url: string }) {
  const [native, setNative] = useState(false);
  const [result, setResult] = useState<{ target: Target; copied: boolean } | null>(null);
  const latest = useRef(0);
  useEffect(() => { setNative(typeof navigator.share === "function"); }, []);
  const encoded = encodeURIComponent(url);
  const platform = result && result.target !== "link" ? platforms[result.target] : null;

  async function copy(target: Target) {
    const id = ++latest.current;
    try {
      await navigator.clipboard.writeText(url);
      if (latest.current === id) setResult({ target, copied: true });
    } catch {
      if (latest.current === id) setResult({ target, copied: false });
    }
  }

  async function share() {
    try {
      await navigator.share({ title, url });
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      await copy("link");
    }
  }

  return (
    <section aria-label="Поделиться статьёй" className="mt-10 rounded-3xl border border-border bg-warm/50 p-5 md:p-7">
      <h2 className="flex items-center gap-3 text-2xl"><Share2 size={20} aria-hidden="true" />Поделиться статьёй</h2>
      <div className="mt-5 flex flex-wrap gap-2">
        <a className={chip} href={"https://vk.com/share.php?url=" + encoded} target="_blank" rel="noopener noreferrer">
          <span aria-hidden="true" className="font-bold text-[#0077ff]">VK</span>ВКонтакте
        </a>
        <a className={chip} href={"https://t.me/share/url?url=" + encoded + "&text=" + encodeURIComponent(title)} target="_blank" rel="noopener noreferrer">
          <Send size={17} aria-hidden="true" className="text-[#168ac2]" />Telegram
        </a>
        {(["Instagram", "Дзен"] as const).map(name => (
          <button key={name} type="button" className={chip} onClick={() => copy(name)} aria-label={"Скопировать ссылку для " + name}>
            {name === "Instagram" ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#bf3977" strokeWidth="2" aria-hidden="true">
                <rect x="2" y="2" width="20" height="20" rx="6" /><circle cx="12" cy="12" r="4.5" /><circle cx="18" cy="6" r="1" fill="#bf3977" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <rect width="24" height="24" rx="6" /><path fill="white" d="M12 0C11.5 10 10 11.5 0 12c10 .5 11.5 2 12 12 .5-10 2-11.5 12-12C14 11.5 12.5 10 12 0Z" />
              </svg>
            )}
            {name}
          </button>
        ))}
        <button type="button" className={chip} onClick={() => copy("link")}><Link2 size={17} aria-hidden="true" />Скопировать ссылку</button>
        {native && <button type="button" className={chip} onClick={share}>Другие приложения</button>}
      </div>
      <div role="status" aria-live="polite">
        {result && (
          <div className="mt-4 text-sm leading-relaxed">
            <p>{result.copied ? "Ссылка скопирована." : "Скопируйте ссылку вручную."} {platform?.hint}</p>
            {!result.copied && <input readOnly aria-label="Ссылка на статью" value={url} onFocus={e => e.currentTarget.select()} className="mt-2 w-full rounded-lg border border-border bg-card p-3" />}
            {platform && <a className="mt-2 inline-block font-medium text-accent underline underline-offset-4" href={platform.href} target="_blank" rel="noopener noreferrer">Открыть {result.target} ↗</a>}
          </div>
        )}
      </div>
    </section>
  );
}
