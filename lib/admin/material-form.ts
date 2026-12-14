import {
  type Material,
  type MaterialType,
} from "@/types/material";
import type { CardColorId } from "@/types/card-settings";

export type MaterialFormState = {
  title: string;
  slug: string;
  type: MaterialType;
  excerpt: string;
  contentText: string;
  original?: Material;
  seoTitle: string;
  seoDescription: string;
  buttonLabel: string;
  buttonHref: string;
  notifyTelegram: boolean;
  cover: string;
  mediaUrl: string;
  interactiveUrl: string;
  readingMinutes: string;
  sortOrder: string;
  cardColor: CardColorId;
  badge: string;
};

export function emptyMaterialForm(cover = ""): MaterialFormState {
  return {
    title: "",
    slug: "",
    type: "article",
    excerpt: "",
    contentText: "",
    seoTitle: "",
    seoDescription: "",
    buttonLabel: "",
    buttonHref: "",
    notifyTelegram: false,
    cover,
    mediaUrl: "",
    interactiveUrl: "",
    readingMinutes: "5",
    sortOrder: "100",
    cardColor: "default",
    badge: "",
  };
}

export function materialToForm(material: Material): MaterialFormState {
  return {
    title: material.title,
    slug: material.slug,
    type: material.type,
    excerpt: material.excerpt,
    original: material,
    contentText: Array.isArray(material.content) ? material.content.join("\n\n") : material.content,
    seoTitle: material.seo?.title ?? "",
    seoDescription: material.seo?.description ?? "",
    buttonLabel: material.relatedCta?.label ?? "",
    buttonHref: material.relatedCta?.href ?? "",
    notifyTelegram: material.notifyTelegram !== false,
    cover: material.cover ?? "",
    mediaUrl: material.mediaUrl ?? "",
    interactiveUrl: material.interactiveUrl ?? "",
    readingMinutes: String(material.readingMinutes),
    sortOrder: String(material.sortOrder ?? 100),
    cardColor: material.cardColor ?? "default",
    badge: material.badge ?? "",
  };
}

export function formToMaterial(
  form: MaterialFormState,
  options?: { publishedAt?: string },
): Material {
  if (!form.title.trim()) throw new Error("Укажите название");
  if (!form.slug.trim()) throw new Error("Укажите slug (латиницей)");
  if (!form.excerpt.trim()) throw new Error("Укажите краткое описание");

  const content = form.contentText.trim();
  if (!content) {
    throw new Error("Добавьте текст материала");
  }

  const readingMinutes = Number(form.readingMinutes.replace(",", "."));
  if (!Number.isFinite(readingMinutes) || readingMinutes < 1) {
    throw new Error("Укажите время чтения (минуты)");
  }
  const sortOrder = Number(form.sortOrder);
  if (!Number.isInteger(sortOrder) || sortOrder < 0) {
    throw new Error("Порядок должен быть целым числом от 0");
  }

  const slug = form.slug.trim();
  const title = form.title.trim();
  const excerpt = form.excerpt.trim();
  const cover = form.cover.trim() || undefined;
  const mediaUrl = form.mediaUrl.trim() || undefined;
  const interactiveUrl = form.interactiveUrl.trim();
  if (form.type === "interactive" && (!interactiveUrl.startsWith("/") || interactiveUrl.startsWith("//"))) {
    throw new Error("Укажите адрес интерактива на сайте, начиная с /");
  }

  if (form.type === "podcast" && !mediaUrl) {
    throw new Error("Для подкаста загрузите OGG-файл или укажите ссылку на выпуск");
  }
  if (mediaUrl && !isAllowedMediaUrl(mediaUrl)) {
    throw new Error(
      "Загрузите OGG через форму или укажите ссылку, начиная с https://",
    );
  }

  const label = form.buttonLabel.trim();
  const href = form.buttonHref.trim();
  if (Boolean(label) !== Boolean(href)) {
    throw new Error("Заполните и текст, и адрес кнопки или очистите оба поля");
  }
  if (href && !validPageUrl(href)) throw new Error("Проверьте ссылку кнопки");
  return {
    ...form.original,
    id: form.original?.id ?? `mat-${slug}`,
    slug,
    type: form.type,
    title,
    excerpt,
    content,
    cover,
    mediaUrl,
    interactiveUrl: form.type === "interactive" ? interactiveUrl : undefined,
    relatedCta: label ? { ...form.original?.relatedCta, label, href } : undefined,
    notifyTelegram: form.notifyTelegram,
    sortOrder,
    cardColor: form.cardColor,
    badge: form.badge.trim() || undefined,
    publishedAt: options?.publishedAt ?? form.original?.publishedAt ?? new Date().toISOString().slice(0, 10),
    readingMinutes: Math.round(readingMinutes),
    seo: {
      ...form.original?.seo,
      title: form.seoTitle.trim() || undefined,
      description: form.seoDescription.trim() || undefined,
    },
  };
}

function isAllowedMediaUrl(value: string): boolean {
  if (value.startsWith("/media/podcasts/") && /\.ogg(?:\?.*)?$/i.test(value)) {
    return true;
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function validPageUrl(value: string) {
  if (!value || /[\s\\]/.test(value)) return false;
  if (value.startsWith("/")) return !value.startsWith("//");
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) && Boolean(url.hostname);
  } catch {
    return false;
  }
}

export function willNotify(form: MaterialFormState) {
  return form.notifyTelegram && (!form.original || form.original.notifyTelegram === false);
}
