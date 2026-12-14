import { getMaterialBySlug } from "@/lib/content/materials";
import { EditorDemo } from "@/components/admin/editor-demo";

export const metadata = { title: "Знакомство с редактором", robots: { index: false, follow: false } };

export default function EditorPage() {
  const article = getMaterialBySlug("pochemu-risuyut-mandaly");
  return <EditorDemo article={article} />;
}
