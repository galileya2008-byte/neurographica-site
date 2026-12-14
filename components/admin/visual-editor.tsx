"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { MarkdownContent } from "@/components/ui/markdown-content";
import { MarkdownEditor } from "@/components/admin/markdown-editor";
import { validPageUrl } from "@/lib/admin/material-form";
import { asMarkdown } from "@/lib/admin/visual-markdown";

const tools = [
  ["Отменить", "undo", "", "↶"], ["Повторить", "redo", "", "↷"],
  ["Полужирный", "bold", "", "Ж"], ["Курсив", "italic", "", "К"],
  ["Абзац", "formatBlock", "p", "Абзац"], ["Заголовок", "formatBlock", "h2", "Заголовок"],
  ["Подзаголовок", "formatBlock", "h3", "H3"], ["Цитата", "formatBlock", "blockquote", "Цитата"],
  ["Маркированный список", "insertUnorderedList", "", "• Список"],
  ["Нумерованный список", "insertOrderedList", "", "1. Список"],
  ["Вставить ссылку", "createLink", "", "Ссылка"], ["Убрать ссылку", "unlink", "", "Убрать ссылку"],
] as const;

type Props = { value: string; onChange: (text: string) => void };

export function VisualEditor({ value, onChange }: Props) {
  const [source, setSource] = useState(false);
  return (
    <div className="min-w-0">
      <div className="mb-3 inline-flex rounded-full border border-border p-1 text-sm">
        {["Визуально", "Разметка"].map((name, i) => (
          <button type="button" key={name} aria-pressed={source === Boolean(i)}
            className="rounded-full px-4 py-2 aria-pressed:bg-accent aria-pressed:text-accent-foreground"
            onClick={() => setSource(Boolean(i))}>{name}</button>
        ))}
      </div>
      {source ? <MarkdownEditor value={value} onChange={onChange} required /> :
        <Canvas value={value} onChange={onChange} />}
    </div>
  );
}

function Canvas({ value, onChange }: Props) {
  const [initial] = useState(value);
  const template = useRef<HTMLDivElement>(null);
  const editor = useRef<HTMLDivElement>(null);
  const [hint, setHint] = useState("");
  useLayoutEffect(() => {
    const source = template.current?.firstElementChild;
    const target = editor.current;
    if (!source || !target) return;
    target.replaceChildren(...Array.from(source.children, el => el.cloneNode(true)));
    if (!target.firstChild) {
      const p = document.createElement("p");
      p.append(document.createElement("br"));
      target.append(p);
    }
  }, []);
  function sync() {
    if (editor.current) onChange(asMarkdown(editor.current));
  }
  function apply(command: string, arg: string) {
    const el = editor.current;
    if (!el) return;
    setHint("");
    el.focus();
    const selection = window.getSelection();
    if (!selection?.rangeCount || !el.contains(selection.getRangeAt(0).commonAncestorContainer)) return;
    if (command === "createLink") {
      if (!selection.toString().trim()) {
        setHint("Выделите слова, которые станут ссылкой, и снова нажмите «Ссылка».");
        return;
      }
      const range = selection.getRangeAt(0).cloneRange();
      const url = window.prompt("Вставьте адрес страницы", "https://")?.trim();
      if (!url) return;
      if (!validPageUrl(url)) {
        setHint("Укажите полный адрес с https:// или путь от корня сайта, например /programs/.");
        return;
      }
      el.focus();
      selection.removeAllRanges();
      selection.addRange(range);
      arg = url;
    }
    // Native commands retain the browser's selection and undo history.
    document.execCommand(command, false, arg);
    sync();
  }
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-background focus-within:border-accent">
      <div ref={template} hidden><MarkdownContent content={initial} /></div>
      <div role="group" aria-label="Оформление текста" className="flex flex-wrap gap-1 border-b border-border bg-warm/60 p-2">
        {tools.map(([label, cmd, arg, text]) => (
          <button key={label} type="button" aria-label={label} title={label}
            className={"min-h-10 min-w-10 rounded-xl px-2 text-sm hover:bg-card focus-visible:ring-2 " +
              (cmd === "bold" ? "font-bold" : cmd === "italic" ? "italic" : "")}
            onMouseDown={e => e.preventDefault()} onClick={() => apply(cmd, arg)}>{text}</button>
        ))}
      </div>
      {hint && <p role="status" className="p-3 text-sm text-accent">{hint}</p>}
      <div ref={editor} contentEditable role="textbox" aria-multiline="true" aria-label="Текст материала"
        className="max-h-[56vh] min-h-64 space-y-4 overflow-y-auto break-words p-4 text-base leading-relaxed outline-none [overflow-wrap:anywhere] md:p-7 [&_a]:text-accent [&_a]:underline [&_h2]:text-2xl [&_h3]:text-xl [&_blockquote]:border-l-4 [&_blockquote]:border-accent [&_blockquote]:pl-4 [&_ul]:list-disc [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:pl-6"
        onInput={sync} onDrop={e => e.preventDefault()}
        onPaste={e => {
          e.preventDefault();
          document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
        }}
        onClick={e => { if ((e.target as Element).closest("a")) e.preventDefault(); }}
      />
    </div>
  );
}
