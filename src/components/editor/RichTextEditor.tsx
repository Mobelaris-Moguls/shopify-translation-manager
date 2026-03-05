import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import { cn } from "@/lib/utils";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  className?: string;
}

export function RichTextEditor({ value, onChange, className }: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Link.configure({ openOnClick: false }),
    ],
    content: value,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });

  return (
    <div
      className={cn(
        "min-h-[120px] rounded-md border border-input bg-transparent p-3 text-sm focus-within:ring-1 focus-within:ring-ring",
        className
      )}
    >
      <EditorContent
        editor={editor}
        className="prose prose-invert prose-sm max-w-none [&_.ProseMirror]:outline-none"
      />
    </div>
  );
}
