"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { adminConfig } from "@/config/admin";
import { directions } from "@/config/site";
import {
  deleteMasterclass,
  deleteMaterial,
  deleteProgram,
  getMasterclass,
  getMaterial,
  getProgram,
  listCoverPaths,
  listMasterclassFiles,
  listMaterialFiles,
  listProgramFiles,
  saveMasterclass,
  saveMaterial,
  saveProgram,
  uploadCover,
  uploadPodcastAudio,
  getSiteThemeConfig,
  saveSiteThemeConfig,
  getSiteCopyConfig,
  saveSiteCopyConfig,
} from "@/lib/admin/github";
import {
  emptyMasterclassForm,
  formToProduct,
  productToForm,
  type MasterclassFormState,
} from "@/lib/admin/masterclass-form";
import {
  emptyProgramForm,
  productToProgramForm,
  programFormToProduct,
  type ProgramFormState,
} from "@/lib/admin/program-form";
import {
  emptyMaterialForm,
  formToMaterial,
  willNotify,
  validPageUrl,
  materialToForm,
  type MaterialFormState,
} from "@/lib/admin/material-form";
import {
  getGithubToken,
  isAdminAuthenticated,
  setAdminAuthenticated,
  setGithubToken,
} from "@/lib/admin/session";
import { slugify } from "@/lib/admin/slugify";
import { withBasePath } from "@/lib/paths";
import {
  materialTypeLabels,
  type MaterialType,
} from "@/types/material";
import {
  formatLabels,
  levelLabels,
  type DirectionId,
  type ProductFormat,
  type ProductLevel,
} from "@/types/product";
import { VisualEditor } from "@/components/admin/visual-editor";
import { ArticleOptions } from "@/components/admin/article-options";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/container";
import { ThemeEditor } from "@/components/admin/theme-editor";
import { SiteCopyEditor } from "@/components/admin/site-copy-editor";
import { TopicManager } from "@/components/admin/topic-manager";
import { siteCopyKeys } from "@/lib/content/site-copy-schema";
import type { SiteThemePresetId } from "@/types/site-theme";
import {
  cardColorIds,
  cardColorLabels,
  type CardColorId,
} from "@/types/card-settings";

type ContentSection =
  | "masterclasses"
  | "programs"
  | "materials"
  | "topics"
  | "texts"
  | "theme";
type Mode = "list" | "create" | "edit";

type ListItem = {
  name: string;
  slug: string;
  title: string;
  sha: string;
  subtitle?: string;
  sortOrder?: number;
};

export function AdminApp() {
  const [ready, setReady] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [section, setSection] = useState<ContentSection>("masterclasses");
  const [mode, setMode] = useState<Mode>("list");
  const [items, setItems] = useState<ListItem[]>([]);
  const [masterclassForm, setMasterclassForm] = useState<MasterclassFormState>(() =>
    emptyMasterclassForm(adminConfig.covers[0]),
  );
  const [programForm, setProgramForm] = useState<ProgramFormState>(() =>
    emptyProgramForm(adminConfig.covers[0]),
  );
  const [materialForm, setMaterialForm] = useState<MaterialFormState>(() =>
    emptyMaterialForm(adminConfig.covers[0]),
  );
  const [editingSha, setEditingSha] = useState<string | undefined>();
  const [editingPublishedAt, setEditingPublishedAt] = useState<string | undefined>();
  const [slugLocked, setSlugLocked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [pendingCoverFile, setPendingCoverFile] = useState<File | null>(null);
  const [pendingCoverPreview, setPendingCoverPreview] = useState<string | null>(
    null,
  );
  const [pendingAudioFile, setPendingAudioFile] = useState<File | null>(null);
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [covers, setCovers] = useState<string[]>([...adminConfig.covers]);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [themePresetId, setThemePresetId] = useState<SiteThemePresetId>("autumn");
  const [themeSha, setThemeSha] = useState<string | undefined>();
  const [siteCopyValues, setSiteCopyValues] = useState<Record<string, string>>(
    () => Object.fromEntries(siteCopyKeys.map((key) => [key, ""])),
  );
  const [siteCopySha, setSiteCopySha] = useState<string | undefined>();

  useEffect(() => {
    setAuthed(isAdminAuthenticated());
    setToken(getGithubToken());
    setReady(true);
  }, []);

  useEffect(() => {
    return () => {
      if (pendingCoverPreview) URL.revokeObjectURL(pendingCoverPreview);
    };
  }, [pendingCoverPreview]);

  const canSave = useMemo(() => token.trim().length > 0, [token]);

  function clearPendingCover() {
    if (pendingCoverPreview) URL.revokeObjectURL(pendingCoverPreview);
    setPendingCoverFile(null);
    setPendingCoverPreview(null);
  }

  function clearPendingAudio() {
    setPendingAudioFile(null);
  }

  async function refreshCovers(currentToken = token) {
    if (!currentToken.trim()) {
      setCovers([...adminConfig.covers]);
      return;
    }
    try {
      const paths = await listCoverPaths(currentToken.trim());
      setCovers(paths);
    } catch {
      setCovers([...adminConfig.covers]);
    }
  }

  async function loadTheme(currentToken = token) {
    if (!currentToken.trim()) {
      setThemeSha(undefined);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { config, sha } = await getSiteThemeConfig(currentToken.trim());
      setThemePresetId(config.presetId);
      setThemeSha(sha);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось загрузить тему");
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveTheme() {
    if (!canSave) {
      setError("Сначала сохраните GitHub token");
      return;
    }
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      await saveSiteThemeConfig(
        token.trim(),
        { presetId: themePresetId },
        themeSha,
      );
      const refreshed = await getSiteThemeConfig(token.trim());
      setThemePresetId(refreshed.config.presetId);
      setThemeSha(refreshed.sha);
      setMessage("Тема сохранена. Сайт обновится через 1–2 минуты.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось сохранить тему");
    } finally {
      setLoading(false);
    }
  }

  async function loadSiteCopy(currentToken = token) {
    if (!currentToken.trim()) {
      setSiteCopySha(undefined);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { copy, sha } = await getSiteCopyConfig(currentToken.trim());
      const next = Object.fromEntries(
        siteCopyKeys.map((key) => [key, copy[key] ?? ""]),
      );
      setSiteCopyValues(next);
      setSiteCopySha(sha);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Не удалось загрузить тексты сайта",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveSiteCopy() {
    if (!canSave) {
      setError("Сначала сохраните GitHub token");
      return;
    }
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const payload = Object.fromEntries(
        siteCopyKeys.map((key) => [key, siteCopyValues[key] ?? ""]),
      );
      if (!payload["home.mandala.title"]?.trim()) throw new Error("Заполните заголовок анонса на главной");
      const image = payload["home.mandala.image"]?.trim();
      if (image && (!image.startsWith("/") || !validPageUrl(image))) throw new Error("Укажите путь к обложке на сайте, например /images/covers/neiro-mandaly.webp");
      for (const key of ["home.mandala.courseUrl", "home.mandala.articleUrl"]) {
        if (!validPageUrl(payload[key])) throw new Error("Проверьте ссылки в разделе «Анонс на главной»");
      }
      await saveSiteCopyConfig(token.trim(), payload, siteCopySha);
      const refreshed = await getSiteCopyConfig(token.trim());
      const next = Object.fromEntries(
        siteCopyKeys.map((key) => [key, refreshed.copy[key] ?? ""]),
      );
      setSiteCopyValues(next);
      setSiteCopySha(refreshed.sha);
      setMessage("Тексты сохранены. Сайт обновится через 1–2 минуты.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Не удалось сохранить тексты",
      );
    } finally {
      setLoading(false);
    }
  }

  async function refreshList(
    currentToken = token,
    currentSection: ContentSection = section,
  ) {
    if (currentSection === "theme") {
      await loadTheme(currentToken);
      return;
    }
    if (currentSection === "texts") {
      await loadSiteCopy(currentToken);
      return;
    }
    if (currentSection === "topics") {
      setItems([]);
      return;
    }
    if (!currentToken.trim()) {
      setItems([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      if (currentSection === "masterclasses") {
        const files = await listMasterclassFiles(currentToken.trim());
        const detailed = await Promise.all(
          files.map(async (file) => {
            const { product, sha } = await getMasterclass(
              currentToken.trim(),
              file.name,
            );
            return {
              name: file.name,
              slug: product.slug,
              title: product.title,
              sha,
              sortOrder: product.sortOrder ?? 1000,
              subtitle: [
                `порядок ${product.sortOrder ?? 1000}`,
                product.badge,
              ]
                .filter(Boolean)
                .join(" · "),
            };
          }),
        );
        setItems(
          detailed.sort(
            (a, b) =>
              (a.sortOrder ?? 1000) - (b.sortOrder ?? 1000) ||
              a.title.localeCompare(b.title, "ru"),
          ),
        );
      } else if (currentSection === "programs") {
        const files = await listProgramFiles(currentToken.trim());
        const detailed = await Promise.all(
          files.map(async (file) => {
            const { product, sha } = await getProgram(currentToken.trim(), file.name);
            return {
              name: file.name,
              slug: product.slug,
              title: product.title,
              sha,
              sortOrder: product.sortOrder ?? 1000,
              subtitle: [
                `порядок ${product.sortOrder ?? 1000}`,
                product.badge,
              ]
                .filter(Boolean)
                .join(" · "),
            };
          }),
        );
        setItems(
          detailed.sort(
            (a, b) =>
              (a.sortOrder ?? 1000) - (b.sortOrder ?? 1000) ||
              a.title.localeCompare(b.title, "ru"),
          ),
        );
      } else {
        const files = await listMaterialFiles(currentToken.trim());
        const detailed = await Promise.all(
          files.map(async (file) => {
            const { material, sha } = await getMaterial(
              currentToken.trim(),
              file.name,
            );
            return {
              name: file.name,
              slug: material.slug,
              title: material.title,
              sha,
              sortOrder: material.sortOrder ?? 1000,
              subtitle: [
                materialTypeLabels[material.type],
                `порядок ${material.sortOrder ?? 1000}`,
                material.badge,
              ]
                .filter(Boolean)
                .join(" · "),
            };
          }),
        );
        setItems(
          detailed.sort(
            (a, b) =>
              (a.sortOrder ?? 1000) - (b.sortOrder ?? 1000) ||
              a.title.localeCompare(b.title, "ru"),
          ),
        );
      }
      await refreshCovers(currentToken);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось загрузить список");
    } finally {
      setLoading(false);
    }
  }

  function handleLogin(event: React.FormEvent) {
    event.preventDefault();
    const entered = password.trim();
    if (entered === adminConfig.password) {
      setAdminAuthenticated(true);
      setAuthed(true);
      setError(null);
      setPassword("");
    } else {
      setError("Неверный пароль. Проверьте раскладку: латиница, без пробелов.");
    }
  }

  function handleLogout() {
    setAdminAuthenticated(false);
    setAuthed(false);
  }

  function saveToken() {
    setGithubToken(token);
    setMessage("Токен GitHub сохранён в этом браузере");
    void refreshList(token);
  }

  function switchSection(next: ContentSection) {
    if (next === section && mode === "list") return;
    setSection(next);
    setMode("list");
    setEditingSha(undefined);
    setEditingPublishedAt(undefined);
    setSlugLocked(false);
    clearPendingCover();
    clearPendingAudio();
    setMessage(null);
    setError(null);
    void refreshList(token, next);
  }

  function selectExistingCover(path: string) {
    clearPendingCover();
    if (section === "masterclasses") {
      setMasterclassForm((prev) => ({ ...prev, cover: path }));
    } else if (section === "programs") {
      setProgramForm((prev) => ({ ...prev, cover: path }));
    } else {
      setMaterialForm((prev) => ({ ...prev, cover: path }));
    }
  }

  async function ensureCoverUploaded(preferredName: string): Promise<string | undefined> {
    if (!pendingCoverFile) {
      if (section === "masterclasses") return masterclassForm.cover;
      if (section === "programs") return programForm.cover;
      return materialForm.cover || undefined;
    }

    setUploadingCover(true);
    try {
      const path = await uploadCover(
        token.trim(),
        pendingCoverFile,
        preferredName,
      );
      setCovers((prev) => Array.from(new Set([path, ...prev])));
      if (section === "masterclasses") {
        setMasterclassForm((prev) => ({ ...prev, cover: path }));
      } else if (section === "programs") {
        setProgramForm((prev) => ({ ...prev, cover: path }));
      } else {
        setMaterialForm((prev) => ({ ...prev, cover: path }));
      }
      clearPendingCover();
      return path;
    } finally {
      setUploadingCover(false);
    }
  }

  async function handleCoverUpload(file: File | null) {
    if (!file) return;
    if (!canSave) {
      setError("Сначала сохраните GitHub token");
      return;
    }

    clearPendingCover();
    const previewUrl = URL.createObjectURL(file);
    setPendingCoverFile(file);
    setPendingCoverPreview(previewUrl);
    setError(null);
    setMessage(
      "Обложка выбрана. Она загрузится на сайт вместе с нажатием «Сохранить».",
    );
  }

  async function ensurePodcastUploaded(preferredName: string): Promise<string | undefined> {
    if (!pendingAudioFile) {
      return materialForm.mediaUrl || undefined;
    }

    setUploadingAudio(true);
    try {
      const path = await uploadPodcastAudio(
        token.trim(),
        pendingAudioFile,
        preferredName,
      );
      setMaterialForm((prev) => ({ ...prev, mediaUrl: path }));
      clearPendingAudio();
      return path;
    } finally {
      setUploadingAudio(false);
    }
  }

  function handleAudioUpload(file: File | null) {
    if (!file) return;
    if (!canSave) {
      setError("Сначала сохраните GitHub token");
      return;
    }
    if (file.size > adminConfig.podcastUpload.maxBytes) {
      setError("Аудио слишком большое. Максимум 5 МБ");
      return;
    }
    const name = file.name.toLowerCase();
    const type = file.type.toLowerCase();
    const isOgg =
      name.endsWith(".ogg") ||
      type === "audio/ogg" ||
      type === "audio/opus" ||
      type === "application/ogg";
    if (!isOgg) {
      setError("Загрузите файл в формате OGG");
      return;
    }
    setPendingAudioFile(file);
    setError(null);
    setMessage(
      "OGG выбран. Файл загрузится на сайт вместе с нажатием «Сохранить».",
    );
  }

  function startCreate() {
    setMode("create");
    setEditingSha(undefined);
    setEditingPublishedAt(undefined);
    setSlugLocked(false);
    clearPendingCover();
    clearPendingAudio();
    if (section === "masterclasses") {
      setMasterclassForm(emptyMasterclassForm(adminConfig.covers[0]));
    } else if (section === "programs") {
      setProgramForm(emptyProgramForm(adminConfig.covers[0]));
    } else {
      setMaterialForm(emptyMaterialForm(adminConfig.covers[0]));
    }
    setMessage(null);
    setError(null);
  }

  async function startEdit(item: ListItem) {
    setLoading(true);
    setError(null);
    clearPendingCover();
    clearPendingAudio();
    try {
      if (section === "masterclasses") {
        const { product, sha } = await getMasterclass(token.trim(), item.name);
        setMasterclassForm(productToForm(product));
        setCovers((prev) => Array.from(new Set([product.cover, ...prev])));
        setEditingSha(sha);
        setEditingPublishedAt(product.publishedAt);
      } else if (section === "programs") {
        const { product, sha } = await getProgram(token.trim(), item.name);
        setProgramForm(productToProgramForm(product));
        setCovers((prev) => Array.from(new Set([product.cover, ...prev])));
        setEditingSha(sha);
        setEditingPublishedAt(product.publishedAt);
      } else {
        const { material, sha } = await getMaterial(token.trim(), item.name);
        setMaterialForm(materialToForm(material));
        if (material.cover) {
          setCovers((prev) => Array.from(new Set([material.cover!, ...prev])));
        }
        setEditingSha(sha);
        setEditingPublishedAt(material.publishedAt);
      }
      setSlugLocked(true);
      setMode("edit");
      await refreshCovers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось открыть запись");
    } finally {
      setLoading(false);
    }
  }

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setMessage(null);

    if (!canSave) {
      setError("Сначала сохраните GitHub token");
      return;
    }

    try {
      setLoading(true);

      if (section === "masterclasses") {
        const coverPath = await ensureCoverUploaded(
          masterclassForm.slug || masterclassForm.title || "cover",
        );
        if (!coverPath) {
          throw new Error("Выберите или загрузите обложку");
        }
        const product = formToProduct(
          { ...masterclassForm, cover: coverPath },
          { publishedAt: editingPublishedAt },
        );
        await saveMasterclass(token.trim(), product, editingSha);
        setMessage(
          mode === "create"
            ? "Мастер-класс добавлен. Сайт обновится через 1–2 минуты."
            : "Изменения сохранены. Сайт обновится через 1–2 минуты.",
        );
      } else if (section === "programs") {
        const coverPath = await ensureCoverUploaded(
          programForm.slug || programForm.title || "cover",
        );
        if (!coverPath) {
          throw new Error("Выберите или загрузите обложку");
        }
        const product = programFormToProduct(
          { ...programForm, cover: coverPath },
          { publishedAt: editingPublishedAt },
        );
        await saveProgram(token.trim(), product, editingSha);
        setMessage(
          mode === "create"
            ? "Программа добавлена. Сайт обновится через 1–2 минуты."
            : "Изменения сохранены. Сайт обновится через 1–2 минуты.",
        );
      } else {
        const coverPath = await ensureCoverUploaded(
          materialForm.slug || materialForm.title || "cover",
        );
        const mediaPath = await ensurePodcastUploaded(
          materialForm.slug || materialForm.title || "podcast",
        );
        const material = formToMaterial(
          {
            ...materialForm,
            cover: coverPath ?? "",
            mediaUrl: mediaPath ?? "",
          },
          { publishedAt: editingPublishedAt },
        );
        if (willNotify(materialForm) && !window.confirm("Опубликовать материал и отправить анонс в канал @neiro_galina?")) return;
        await saveMaterial(token.trim(), material, editingSha);
        setMessage(
          mode === "create"
            ? "Материал добавлен. Сайт обновится через 1–2 минуты."
            : "Изменения сохранены. Сайт обновится через 1–2 минуты.",
        );
      }
      setMode("list");
      await refreshList();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось сохранить");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(item: ListItem) {
    const label =
      section === "masterclasses"
        ? "мастер-класс"
        : section === "programs"
          ? "программу"
          : "материал";
    if (!confirm(`Удалить ${label} «${item.title}»?`)) return;
    setLoading(true);
    setError(null);
    try {
      if (section === "masterclasses") {
        await deleteMasterclass(token.trim(), item.slug, item.sha);
        setMessage("Мастер-класс удалён. Сайт обновится через 1–2 минуты.");
      } else if (section === "programs") {
        await deleteProgram(token.trim(), item.slug, item.sha);
        setMessage("Программа удалена. Сайт обновится через 1–2 минуты.");
      } else {
        await deleteMaterial(token.trim(), item.slug, item.sha);
        setMessage("Материал удалён. Сайт обновится через 1–2 минуты.");
      }
      await refreshList();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось удалить");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (authed && token) {
      void refreshList(token);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authed]);

  if (!ready) {
    return (
      <section className="section-padding pt-32">
        <Container size="narrow">
          <p className="text-muted">Загрузка…</p>
        </Container>
      </section>
    );
  }

  if (!authed) {
    return (
      <section className="section-padding pt-32">
        <Container size="narrow">
          <h1 className="text-4xl">Админка</h1>
          <p className="mt-3 text-muted">
            Единый вход для мастер-классов, программ, публикаций, тем и оформления.
          </p>
          <form
            onSubmit={handleLogin}
            className="mt-8 space-y-4 rounded-3xl border border-border bg-card p-6"
          >
            <label className="block text-sm font-medium">
              Пароль
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-2 h-11 w-full rounded-full border border-border bg-background px-4"
                autoComplete="current-password"
              />
            </label>
            {error ? <p className="text-sm text-red-700">{error}</p> : null}
            <Button type="submit">Войти</Button>
          </form>
          <Link className="mt-5 inline-block text-accent underline" href="/admin/editor/">Попробовать редактор на учебной копии</Link>
        </Container>
      </section>
    );
  }

  const sectionLabel =
    section === "masterclasses"
      ? "Мастер-классы"
      : section === "programs"
        ? "Программы"
        : section === "topics"
          ? "Выбери свою тему"
          : "Статьи и подкасты";
  const createLabel =
    section === "masterclasses"
      ? "Добавить мастер-класс"
      : section === "programs"
        ? "Добавить программу"
        : "Добавить материал";
  const emptyLabel =
    section === "masterclasses"
      ? "Пока нет мастер-классов."
      : section === "programs"
        ? "Пока нет программ."
        : "Пока нет статей и подкастов.";
  const catalogHref =
    section === "masterclasses"
      ? "/masterclasses"
      : section === "programs"
        ? "/programs"
        : section === "topics"
          ? "/topics"
          : "/materials";

  return (
    <section className="section-padding pt-32">
      <Container size="wide">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl">Админка</h1>
            <p className="mt-2 text-muted">
              Мастер-классы, программы, публикации, тексты, темы и оформление. После
              сохранения GitHub сам обновит сайт.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button href={catalogHref} variant="secondary">
              Открыть на сайте
            </Button>
            <Button type="button" variant="ghost" onClick={handleLogout}>
              Выйти
            </Button>
          </div>
        </div>

        <div className="mb-8 flex flex-wrap gap-2">
          <SectionTab
            active={section === "masterclasses"}
            onClick={() => switchSection("masterclasses")}
          >
            Мастер-классы
          </SectionTab>
          <SectionTab
            active={section === "programs"}
            onClick={() => switchSection("programs")}
          >
            Программы
          </SectionTab>
          <SectionTab
            active={section === "materials"}
            onClick={() => switchSection("materials")}
          >
            Статьи и подкасты
          </SectionTab>
          <SectionTab
            active={section === "topics"}
            onClick={() => switchSection("topics")}
          >
            Выбери свою тему
          </SectionTab>
          <SectionTab
            active={section === "texts"}
            onClick={() => switchSection("texts")}
          >
            Тексты сайта
          </SectionTab>
          <SectionTab
            active={section === "theme"}
            onClick={() => switchSection("theme")}
          >
            Тема сайта
          </SectionTab>
        </div>

        <div className="mb-8 rounded-3xl border border-border bg-warm/60 p-5">
          <p className="text-sm font-medium">1. GitHub token</p>
          <p className="mt-2 text-sm text-muted">
            Создайте Personal Access Token (classic) с правом{" "}
            <strong>repo</strong> на{" "}
            <a
              href="https://github.com/settings/tokens"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline-offset-4 hover:underline"
            >
              github.com/settings/tokens
            </a>
            , вставьте сюда и нажмите «Сохранить токен». Токен хранится только в
            вашем браузере.
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="ghp_..."
              className="h-11 flex-1 rounded-full border border-border bg-background px-4 text-sm"
            />
            <Button type="button" onClick={saveToken}>
              Сохранить токен
            </Button>
          </div>
        </div>

        {message ? (
          <p className="mb-4 rounded-2xl border border-accent/20 bg-accent-light px-4 py-3 text-sm text-accent">
            {message}
          </p>
        ) : null}
        {error ? (
          <p className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}

        {section === "theme" ? (
          !canSave ? (
            <p className="text-muted">Сначала сохраните GitHub token.</p>
          ) : loading && !themeSha ? (
            <p className="text-muted">Загрузка…</p>
          ) : (
            <ThemeEditor
              presetId={themePresetId}
              onPresetChange={setThemePresetId}
              onSave={() => void handleSaveTheme()}
              loading={loading}
              canSave={canSave}
            />
          )
        ) : section === "texts" ? (
          !canSave ? (
            <p className="text-muted">Сначала сохраните GitHub token.</p>
          ) : loading && !siteCopySha ? (
            <p className="text-muted">Загрузка…</p>
          ) : (
            <SiteCopyEditor
              values={siteCopyValues}
              onChange={(key, value) =>
                setSiteCopyValues((prev) => ({ ...prev, [key]: value }))
              }
              onSave={() => void handleSaveSiteCopy()}
              loading={loading}
              canSave={canSave}
            />
          )
        ) : section === "topics" ? (
          <TopicManager token={token} canSave={canSave} />
        ) : mode === "list" ? (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl">{sectionLabel}</h2>
              <Button
                type="button"
                onClick={startCreate}
                disabled={!canSave || loading}
              >
                {createLabel}
              </Button>
            </div>

            {!canSave ? (
              <p className="text-muted">Сначала сохраните GitHub token.</p>
            ) : loading ? (
              <p className="text-muted">Загрузка…</p>
            ) : items.length === 0 ? (
              <p className="text-muted">{emptyLabel}</p>
            ) : (
              <div className="overflow-hidden rounded-3xl border border-border bg-card">
                <ul className="divide-y divide-border">
                  {items.map((item) => (
                    <li
                      key={item.slug}
                      className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="font-medium">{item.title}</p>
                        <p className="text-sm text-muted">
                          /{item.slug}
                          {item.subtitle ? ` · ${item.subtitle}` : ""}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          onClick={() => void startEdit(item)}
                        >
                          Редактировать
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => void handleDelete(item)}
                        >
                          Удалить
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : section === "masterclasses" ? (
          <ProductEditor
            kind="masterclass"
            mode={mode}
            form={masterclassForm}
            setForm={setMasterclassForm}
            slugLocked={slugLocked}
            setSlugLocked={setSlugLocked}
            covers={covers}
            pendingCoverPreview={pendingCoverPreview}
            uploadingCover={uploadingCover || loading}
            canSave={canSave}
            loading={loading}
            onCoverSelect={selectExistingCover}
            onCoverUpload={(file) => void handleCoverUpload(file)}
            onSave={handleSave}
            onCancel={() => {
              clearPendingCover();
              setMode("list");
              setError(null);
            }}
          />
        ) : section === "programs" ? (
          <ProductEditor
            kind="program"
            mode={mode}
            form={programForm}
            setForm={setProgramForm}
            slugLocked={slugLocked}
            setSlugLocked={setSlugLocked}
            covers={covers}
            pendingCoverPreview={pendingCoverPreview}
            uploadingCover={uploadingCover || loading}
            canSave={canSave}
            loading={loading}
            onCoverSelect={selectExistingCover}
            onCoverUpload={(file) => void handleCoverUpload(file)}
            onSave={handleSave}
            onCancel={() => {
              clearPendingCover();
              setMode("list");
              setError(null);
            }}
          />
        ) : (
          <MaterialEditor
            mode={mode}
            form={materialForm}
            setForm={setMaterialForm}
            slugLocked={slugLocked}
            setSlugLocked={setSlugLocked}
            covers={covers}
            pendingCoverPreview={pendingCoverPreview}
            uploadingCover={uploadingCover || loading}
            canSave={canSave}
            loading={loading}
            onCoverSelect={selectExistingCover}
            onCoverClear={() => {
              clearPendingCover();
              setMaterialForm((prev) => ({ ...prev, cover: "" }));
            }}
            onCoverUpload={(file) => void handleCoverUpload(file)}
            pendingAudioName={pendingAudioFile?.name ?? null}
            uploadingAudio={uploadingAudio || loading}
            onAudioUpload={handleAudioUpload}
            onAudioClear={() => {
              clearPendingAudio();
              setMaterialForm((prev) => ({ ...prev, mediaUrl: "" }));
            }}
            onSave={handleSave}
            onCancel={() => {
              clearPendingCover();
              clearPendingAudio();
              setMode("list");
              setError(null);
            }}
          />
        )}

        <p className="mt-10 text-sm text-muted">
          Админка:{" "}
          <Link href="/admin" className="text-accent hover:underline">
            /admin
          </Link>
          . Не добавляйте её в меню сайта.
        </p>
      </Container>
    </section>
  );
}

function SectionTab({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-5 py-2.5 text-sm font-medium transition ${
        active
          ? "bg-accent text-accent-foreground"
          : "bg-warm text-muted hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}

function ProductEditor({
  kind,
  mode,
  form,
  setForm,
  slugLocked,
  setSlugLocked,
  covers,
  pendingCoverPreview,
  uploadingCover,
  canSave,
  loading,
  onCoverSelect,
  onCoverUpload,
  onSave,
  onCancel,
}: {
  kind: "masterclass" | "program";
  mode: Mode;
  form: MasterclassFormState | ProgramFormState;
  setForm: React.Dispatch<
    React.SetStateAction<MasterclassFormState | ProgramFormState>
  >;
  slugLocked: boolean;
  setSlugLocked: (value: boolean) => void;
  covers: string[];
  pendingCoverPreview: string | null;
  uploadingCover: boolean;
  canSave: boolean;
  loading: boolean;
  onCoverSelect: (cover: string) => void;
  onCoverUpload: (file: File | null) => void;
  onSave: (event: React.FormEvent) => void;
  onCancel: () => void;
}) {
  const isProgram = kind === "program";
  const createTitle = isProgram ? "Новая программа" : "Новый мастер-класс";
  const editTitle = isProgram
    ? "Редактирование программы"
    : "Редактирование мастер-класса";
  const agendaLabel = isProgram
    ? "Программа курса (каждый пункт с новой строки)"
    : "Что будет на занятии (каждый пункт с новой строки)";

  return (
    <form
      onSubmit={onSave}
      className="space-y-6 rounded-3xl border border-border bg-card p-6 md:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl">
          {mode === "create" ? createTitle : editTitle}
        </h2>
        <Button type="button" variant="ghost" onClick={onCancel}>
          К списку
        </Button>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Название">
          <input
            required
            value={form.title}
            onChange={(e) => {
              const title = e.target.value;
              setForm((prev) => ({
                ...prev,
                title,
                slug: slugLocked ? prev.slug : slugify(title),
              }));
            }}
            className={inputClass}
          />
        </Field>
        <Field label="Slug (латиница в URL)">
          <input
            required
            value={form.slug}
            onChange={(e) => {
              setSlugLocked(true);
              setForm((prev) => ({ ...prev, slug: slugify(e.target.value) }));
            }}
            className={inputClass}
            disabled={mode === "edit"}
          />
        </Field>
      </div>

      <Field label="Короткое описание">
        <textarea
          required
          rows={2}
          value={form.shortDescription}
          onChange={(e) =>
            setForm((prev) => ({ ...prev, shortDescription: e.target.value }))
          }
          className={textareaClass}
        />
      </Field>

      <Field label="Полное описание">
        <textarea
          required
          rows={5}
          value={form.description}
          onChange={(e) =>
            setForm((prev) => ({ ...prev, description: e.target.value }))
          }
          className={textareaClass}
        />
      </Field>

      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Стоимость, ₽">
          <input
            required
            value={form.price}
            onChange={(e) => setForm((prev) => ({ ...prev, price: e.target.value }))}
            className={inputClass}
          />
        </Field>
        <Field label="Длительность">
          <input
            value={form.duration}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, duration: e.target.value }))
            }
            className={inputClass}
          />
        </Field>
      </div>

      <CoverPicker
        cover={form.cover}
        pendingPreview={pendingCoverPreview}
        covers={covers}
        uploadingCover={uploadingCover}
        canSave={canSave}
        onSelect={onCoverSelect}
        onUpload={onCoverUpload}
      />

      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Уровень">
          <select
            value={form.level}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                level: e.target.value as ProductLevel,
              }))
            }
            className={inputClass}
          >
            {(Object.keys(levelLabels) as ProductLevel[]).map((level) => (
              <option key={level} value={level}>
                {levelLabels[level]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Формат">
          <select
            value={form.format}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                format: e.target.value as ProductFormat,
              }))
            }
            className={inputClass}
          >
            {(Object.keys(formatLabels) as ProductFormat[]).map((format) => (
              <option key={format} value={format}>
                {formatLabels[format]}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Ссылка на GetCourse">
        <input
          required
          value={form.getcourseUrl}
          onChange={(e) =>
            setForm((prev) => ({ ...prev, getcourseUrl: e.target.value }))
          }
          className={inputClass}
        />
      </Field>

      <fieldset>
        <legend className="mb-3 text-sm font-medium">Направления</legend>
        <div className="flex flex-wrap gap-2">
          {directions.map((direction) => {
            const active = form.directions.includes(direction.id as DirectionId);
            return (
              <button
                key={direction.id}
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    directions: active
                      ? prev.directions.filter((id) => id !== direction.id)
                      : [...prev.directions, direction.id as DirectionId],
                  }))
                }
                className={`rounded-full px-3 py-1.5 text-xs ${
                  active ? "bg-accent text-accent-foreground" : "bg-warm text-muted"
                }`}
              >
                {direction.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="flex flex-wrap gap-6">
        <label className="inline-flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.isPopular}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, isPopular: e.target.checked }))
            }
          />
          Популярный
        </label>
        <label className="inline-flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.isFeatured}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, isFeatured: e.target.checked }))
            }
          />
          На главной в программах/акцентах
        </label>
      </div>

      <div className="rounded-3xl border border-border/70 bg-warm/35 p-5">
        <p className="mb-4 text-sm font-medium">Карточка в каталоге</p>
        <div className="grid gap-5 md:grid-cols-3">
          <Field label="Порядок (меньше — выше)">
            <input
              required
              type="number"
              min="0"
              step="1"
              value={form.sortOrder}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, sortOrder: e.target.value }))
              }
              className={inputClass}
            />
          </Field>
          <Field label="Цвет подложки">
            <select
              value={form.cardColor}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  cardColor: e.target.value as CardColorId,
                }))
              }
              className={inputClass}
            >
              {cardColorIds.map((color) => (
                <option key={color} value={color}>
                  {cardColorLabels[color]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Стикер (необязательно)">
            <input
              maxLength={30}
              value={form.badge}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, badge: e.target.value }))
              }
              placeholder="Хит / Новинка"
              className={inputClass}
            />
          </Field>
        </div>
      </div>

      <Field label="Для кого (каждый пункт с новой строки)">
        <textarea
          required
          rows={4}
          value={form.audienceText}
          onChange={(e) =>
            setForm((prev) => ({ ...prev, audienceText: e.target.value }))
          }
          className={textareaClass}
        />
      </Field>

      <Field label={agendaLabel}>
        <textarea
          required
          rows={4}
          value={form.agendaText}
          onChange={(e) =>
            setForm((prev) => ({ ...prev, agendaText: e.target.value }))
          }
          className={textareaClass}
        />
      </Field>

      <div className="grid gap-5 md:grid-cols-2">
        <Field label="FAQ — вопрос (необязательно)">
          <input
            value={form.faqQuestion}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, faqQuestion: e.target.value }))
            }
            className={inputClass}
          />
        </Field>
        <Field label="FAQ — ответ">
          <input
            value={form.faqAnswer}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, faqAnswer: e.target.value }))
            }
            className={inputClass}
          />
        </Field>
      </div>

      <EditorActions loading={loading} canSave={canSave} onCancel={onCancel} />
    </form>
  );
}

function MaterialEditor({
  mode,
  form,
  setForm,
  slugLocked,
  setSlugLocked,
  covers,
  pendingCoverPreview,
  uploadingCover,
  canSave,
  loading,
  onCoverSelect,
  onCoverClear,
  onCoverUpload,
  pendingAudioName,
  uploadingAudio,
  onAudioUpload,
  onAudioClear,
  onSave,
  onCancel,
}: {
  mode: Mode;
  form: MaterialFormState;
  setForm: React.Dispatch<React.SetStateAction<MaterialFormState>>;
  slugLocked: boolean;
  setSlugLocked: (value: boolean) => void;
  covers: string[];
  pendingCoverPreview: string | null;
  uploadingCover: boolean;
  canSave: boolean;
  loading: boolean;
  onCoverSelect: (cover: string) => void;
  onCoverClear: () => void;
  onCoverUpload: (file: File | null) => void;
  pendingAudioName: string | null;
  uploadingAudio: boolean;
  onAudioUpload: (file: File | null) => void;
  onAudioClear: () => void;
  onSave: (event: React.FormEvent) => void;
  onCancel: () => void;
}) {
  return (
    <form
      onSubmit={onSave}
      className="space-y-6 rounded-3xl border border-border bg-card p-6 md:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl">
          {mode === "create" ? "Новый материал" : "Редактирование материала"}
        </h2>
        <Button type="button" variant="ghost" onClick={onCancel}>
          К списку
        </Button>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Название">
          <input
            required
            value={form.title}
            onChange={(e) => {
              const title = e.target.value;
              setForm((prev) => ({
                ...prev,
                title,
                slug: slugLocked ? prev.slug : slugify(title),
              }));
            }}
            className={inputClass}
          />
        </Field>
        <Field label="Slug (латиница в URL)">
          <input
            required
            value={form.slug}
            onChange={(e) => {
              setSlugLocked(true);
              setForm((prev) => ({ ...prev, slug: slugify(e.target.value) }));
            }}
            className={inputClass}
            disabled={mode === "edit"}
          />
        </Field>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Тип материала">
          <select
            value={form.type}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                type: e.target.value as MaterialType,
              }))
            }
            className={inputClass}
          >
            {(Object.keys(materialTypeLabels) as MaterialType[]).map((type) => (
              <option key={type} value={type}>
                {materialTypeLabels[type]}
              </option>
            ))}
          </select>
        </Field>
        <Field
          label={
            form.type === "podcast"
              ? "Длительность выпуска, минут"
              : form.type === "interactive" ? "Длительность практики, минут" : "Время чтения, минут"
          }
        >
          <input
            required
            inputMode="numeric"
            value={form.readingMinutes}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, readingMinutes: e.target.value }))
            }
            className={inputClass}
          />
        </Field>
      </div>

      {form.type === "interactive" ? (
        <Field label="Адрес интерактива на сайте">
          <input required value={form.interactiveUrl} placeholder="/pismo-dedu-morozu/" className={inputClass}
            onChange={(e) => setForm((prev) => ({ ...prev, interactiveUrl: e.target.value }))} />
        </Field>
      ) : null}

      {form.type === "podcast" ? (
        <div className="space-y-4 rounded-3xl border border-border/70 bg-warm/40 p-5">
          <div>
            <p className="text-sm font-medium">Аудио выпуска (OGG до 5 МБ)</p>
            <p className="mt-1 text-sm font-normal text-muted">
              Загрузите файл — он появится в плеере на странице. Файл отправится
              на сайт при нажатии «Сохранить».
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center justify-center rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-foreground">
              {uploadingAudio ? "Загрузка…" : "Выбрать OGG"}
              <input
                type="file"
                accept="audio/ogg,audio/opus,application/ogg,.ogg"
                className="hidden"
                disabled={uploadingAudio || !canSave}
                onChange={(e) => {
                  const file = e.target.files?.[0] ?? null;
                  e.target.value = "";
                  onAudioUpload(file);
                }}
              />
            </label>
            {pendingAudioName || form.mediaUrl ? (
              <Button type="button" variant="ghost" size="sm" onClick={onAudioClear}>
                Убрать аудио
              </Button>
            ) : null}
          </div>
          {pendingAudioName ? (
            <p className="text-sm text-accent">Выбран файл: {pendingAudioName}</p>
          ) : form.mediaUrl.startsWith("/media/podcasts/") ? (
            <p className="text-sm text-muted">На сайте: {form.mediaUrl.split("/").pop()}</p>
          ) : form.mediaUrl ? (
            <p className="text-sm text-muted">Ссылка: {form.mediaUrl}</p>
          ) : null}
          <Field label="Или ссылка на выпуск (необязательно, если выбран файл)">
            <input
              type="url"
              value={form.mediaUrl.startsWith("/media/") ? "" : form.mediaUrl}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, mediaUrl: e.target.value }))
              }
              placeholder="https://..."
              className={inputClass}
              disabled={Boolean(pendingAudioName)}
            />
          </Field>
        </div>
      ) : null}

      <Field label="Краткое описание (анонс)">
        <textarea
          required
          rows={2}
          value={form.excerpt}
          onChange={(e) => setForm((prev) => ({ ...prev, excerpt: e.target.value }))}
          className={textareaClass}
        />
      </Field>

      <div>
        <p className="mb-2 text-sm font-medium">
          {form.type === "podcast"
            ? "Описание и расшифровка выпуска"
            : "Текст материала"}
        </p>
        {form.type === "podcast" ? (
          <p className="mb-3 text-xs text-muted">
            Добавьте содержательный текст: он помогает людям понять выпуск, а
            поисковикам — проиндексировать его.
          </p>
        ) : null}
        <VisualEditor
          value={form.contentText}
          onChange={(contentText) =>
            setForm((prev) => ({ ...prev, contentText }))
          }
        />
      </div>

      <div className="rounded-3xl border border-border/70 bg-warm/35 p-5">
        <p className="mb-4 text-sm font-medium">Карточка в разделе</p>
        <div className="grid gap-5 md:grid-cols-3">
          <Field label="Порядок (меньше — выше)">
            <input
              required
              type="number"
              min="0"
              step="1"
              value={form.sortOrder}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, sortOrder: e.target.value }))
              }
              className={inputClass}
            />
          </Field>
          <Field label="Цвет подложки">
            <select
              value={form.cardColor}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  cardColor: e.target.value as CardColorId,
                }))
              }
              className={inputClass}
            >
              {cardColorIds.map((color) => (
                <option key={color} value={color}>
                  {cardColorLabels[color]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Стикер (необязательно)">
            <input
              maxLength={30}
              value={form.badge}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, badge: e.target.value }))
              }
              placeholder="Новинка / Слушают"
              className={inputClass}
            />
          </Field>
        </div>
      </div>

      <CoverPicker
        cover={form.cover}
        pendingPreview={pendingCoverPreview}
        covers={covers}
        uploadingCover={uploadingCover}
        canSave={canSave}
        optional
        onSelect={onCoverSelect}
        onClear={onCoverClear}
        onUpload={onCoverUpload}
      />

      <ArticleOptions form={form} setForm={setForm} pending={pendingCoverPreview} />
      <EditorActions loading={loading || uploadingAudio} canSave={canSave} onCancel={onCancel} />
    </form>
  );
}

function CoverPicker({
  cover,
  pendingPreview,
  covers,
  uploadingCover,
  canSave,
  optional = false,
  onSelect,
  onClear,
  onUpload,
}: {
  cover: string;
  pendingPreview?: string | null;
  covers: string[];
  uploadingCover: boolean;
  canSave: boolean;
  optional?: boolean;
  onSelect: (cover: string) => void;
  onClear?: () => void;
  onUpload: (file: File | null) => void;
}) {
  const previewSrc = pendingPreview || (cover ? coverPreviewSrc(cover) : null);

  return (
    <div className="space-y-4 rounded-3xl border border-border/70 bg-warm/40 p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium">
            Обложка{optional ? " (необязательно)" : ""}
          </p>
          <p className="mt-1 text-sm text-muted">
            JPG, PNG или WEBP до 5 МБ. Файл отправится на сайт при нажатии
            «Сохранить».
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {optional && (cover || pendingPreview) ? (
            <Button type="button" variant="ghost" size="sm" onClick={onClear}>
              Убрать обложку
            </Button>
          ) : null}
          <label className="inline-flex cursor-pointer items-center justify-center rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-foreground">
            {uploadingCover ? "Загрузка…" : "Выбрать файл"}
            <input
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
              className="hidden"
              disabled={uploadingCover || !canSave}
              onChange={(e) => {
                const file = e.target.files?.[0] ?? null;
                e.target.value = "";
                onUpload(file);
              }}
            />
          </label>
        </div>
      </div>

      {previewSrc ? (
        <div className="relative aspect-[4/3] max-w-sm overflow-hidden rounded-2xl border border-border bg-card">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewSrc}
            alt="Выбранная обложка"
            className="h-full w-full object-cover"
          />
        </div>
      ) : null}

      {pendingPreview ? (
        <p className="text-sm text-accent">
          Новый файл готов к загрузке — нажмите «Сохранить».
        </p>
      ) : null}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {covers.map((item) => {
          const active = !pendingPreview && cover === item;
          return (
            <button
              key={item}
              type="button"
              onClick={() => onSelect(item)}
              className={`overflow-hidden rounded-2xl border text-left transition ${
                active
                  ? "border-accent ring-2 ring-accent/30"
                  : "border-border hover:border-accent/40"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={coverPreviewSrc(item)}
                alt={item.split("/").pop() ?? "cover"}
                className="aspect-[4/3] w-full object-cover"
              />
              <span className="block truncate px-2 py-1.5 text-[11px] text-muted">
                {item.split("/").pop()}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function EditorActions({
  loading,
  canSave,
  onCancel,
}: {
  loading: boolean;
  canSave: boolean;
  onCancel: () => void;
}) {
  return (
    <div className="flex flex-wrap gap-3 pt-2">
      <Button type="submit" disabled={loading || !canSave}>
        {loading ? "Сохранение…" : "Сохранить"}
      </Button>
      <Button type="button" variant="secondary" onClick={onCancel}>
        Отмена
      </Button>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-sm font-medium">
      <span className="mb-2 block">{label}</span>
      {children}
    </label>
  );
}

function coverPreviewSrc(path: string): string {
  if (path.startsWith("blob:") || path.startsWith("data:") || path.startsWith("http")) {
    return path;
  }
  const { owner, repo, branch } = adminConfig.github;
  if (path.startsWith("/images/")) {
    return `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/public${path}`;
  }
  return withBasePath(path);
}

const inputClass =
  "mt-0 h-11 w-full rounded-full border border-border bg-background px-4 text-sm font-normal outline-none focus:border-accent/40 focus:ring-2 focus:ring-accent/20";

const textareaClass =
  "w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm font-normal outline-none focus:border-accent/40 focus:ring-2 focus:ring-accent/20";
