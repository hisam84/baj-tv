"use client";

import * as React from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Link2,
  ImagePlus,
  Undo,
  Redo,
  AlignLeft,
  AlignCenter,
  Loader2,
} from "lucide-react";
import {
  optimizeImageForUpload,
  uploadFormDataWithProgress,
} from "@/lib/client-image-optimizer";

interface TiptapEditorProps {
  value: string;
  onChange: (html: string) => void;
}

export function TiptapEditor({ value, onChange }: TiptapEditorProps) {
  const fileRef = React.useRef<HTMLInputElement>(null);
  const [imgUpload, setImgUpload] = React.useState<{
    previewUrl: string;
    label: string;
    percent: number;
  } | null>(null);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Link.configure({ openOnClick: false }),
      Image,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
    ],
    content: value,
    immediatelyRender: false,
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML());
    },
  });

  React.useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value, { emitUpdate: false });
    }
  }, [value, editor]);

  const handleAddLink = () => {
    if (!editor) return;
    const url = window.prompt("Enter link URL:");
    if (!url) return;
    editor.chain().focus().setLink({ href: url }).run();
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editor) return;
    let lastPreview = "";
    try {
      const optimized = await optimizeImageForUpload(file, {
        watermark: true,
        onStage: (info) => {
          if (info.previewUrl) lastPreview = info.previewUrl;
          setImgUpload({
            previewUrl: info.previewUrl || lastPreview,
            label: info.label,
            percent: Math.round(info.percent * 0.5),
          });
        },
      });
      if (optimized.previewUrl) lastPreview = optimized.previewUrl;

      const fd = new FormData();
      fd.append("file", optimized.file);
      fd.append("originalSize", String(optimized.originalSize));
      fd.append("showInGallery", "false");
      fd.append("watermark", "true");
      fd.append("clientWatermarked", String(optimized.watermarked));

      const res = await uploadFormDataWithProgress<{ url?: string }>(
        "/api/upload",
        fd,
        (pct) => {
          setImgUpload({
            previewUrl: lastPreview,
            label: `আপলোড হচ্ছে... ${pct}%`,
            percent: 50 + Math.round(pct * 0.5),
          });
        }
      );
      if (res.ok && res.data.url) {
        editor.chain().focus().setImage({ src: res.data.url }).run();
      }
    } finally {
      if (lastPreview && lastPreview.startsWith("blob:")) {
        URL.revokeObjectURL(lastPreview);
      }
      setImgUpload(null);
      e.target.value = "";
    }
  };

  if (!editor) {
    return (
      <div className="min-h-[300px] rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-sm text-[#64748B]">
        Loading editor...
      </div>
    );
  }

  const btn = (active: boolean) =>
    `inline-flex h-7 w-7 items-center justify-center rounded border transition ${
      active
        ? "border-[#0F172A] bg-[#0F172A] text-white"
        : "border-transparent text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
    }`;

  return (
    <div className="overflow-hidden rounded-lg border border-[#E2E8F0] bg-white">
      <div className="flex flex-wrap items-center gap-0.5 border-b border-[#E2E8F0] bg-[#F8FAFC] p-1.5">
        <button type="button" title="Bold" onClick={() => editor.chain().focus().toggleBold().run()} className={btn(editor.isActive("bold"))}>
          <Bold className="h-4 w-4" />
        </button>
        <button type="button" title="Italic" onClick={() => editor.chain().focus().toggleItalic().run()} className={btn(editor.isActive("italic"))}>
          <Italic className="h-4 w-4" />
        </button>
        <button type="button" title="Underline" onClick={() => editor.chain().focus().toggleUnderline().run()} className={btn(editor.isActive("underline"))}>
          <UnderlineIcon className="h-4 w-4" />
        </button>
        <span className="mx-1 h-5 w-px bg-[#E2E8F0]" />
        <button type="button" title="Heading 2" onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} className={btn(editor.isActive("heading", { level: 2 }))}>
          <Heading2 className="h-4 w-4" />
        </button>
        <button type="button" title="Heading 3" onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} className={btn(editor.isActive("heading", { level: 3 }))}>
          <Heading3 className="h-4 w-4" />
        </button>
        <span className="mx-1 h-5 w-px bg-[#E2E8F0]" />
        <button type="button" title="Bullet List" onClick={() => editor.chain().focus().toggleBulletList().run()} className={btn(editor.isActive("bulletList"))}>
          <List className="h-4 w-4" />
        </button>
        <button type="button" title="Numbered List" onClick={() => editor.chain().focus().toggleOrderedList().run()} className={btn(editor.isActive("orderedList"))}>
          <ListOrdered className="h-4 w-4" />
        </button>
        <button type="button" title="Blockquote" onClick={() => editor.chain().focus().toggleBlockquote().run()} className={btn(editor.isActive("blockquote"))}>
          <Quote className="h-4 w-4" />
        </button>
        <span className="mx-1 h-5 w-px bg-[#E2E8F0]" />
        <button type="button" title="Align Left" onClick={() => editor.chain().focus().setTextAlign("left").run()} className={btn(editor.isActive({ textAlign: "left" }))}>
          <AlignLeft className="h-4 w-4" />
        </button>
        <button type="button" title="Align Center" onClick={() => editor.chain().focus().setTextAlign("center").run()} className={btn(editor.isActive({ textAlign: "center" }))}>
          <AlignCenter className="h-4 w-4" />
        </button>
        <span className="mx-1 h-5 w-px bg-[#E2E8F0]" />
        <button type="button" title="Add Link" onClick={handleAddLink} className={btn(editor.isActive("link"))}>
          <Link2 className="h-4 w-4" />
        </button>
        <button type="button" title="Upload Image" onClick={() => fileRef.current?.click()} className={btn(false)}>
          <ImagePlus className="h-4 w-4" />
        </button>
        <input ref={fileRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
        <span className="mx-1 h-5 w-px bg-[#E2E8F0]" />
        <button type="button" title="Undo" onClick={() => editor.chain().focus().undo().run()} className={btn(false)}>
          <Undo className="h-4 w-4" />
        </button>
        <button type="button" title="Redo" onClick={() => editor.chain().focus().redo().run()} className={btn(false)}>
          <Redo className="h-4 w-4" />
        </button>
      </div>
      {imgUpload && (
        <div className="flex items-center gap-3 border-b border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2">
          {imgUpload.previewUrl && (
            <img
              src={imgUpload.previewUrl}
              alt="Uploading"
              className="h-12 w-16 shrink-0 rounded object-cover border border-[#E2E8F0]"
            />
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between text-xs font-medium text-[#0F172A]">
              <span className="inline-flex items-center gap-1.5 truncate">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#DC2626]" />
                {imgUpload.label}
              </span>
              <span className="font-en text-[#64748B]">{imgUpload.percent}%</span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
              <div
                className="h-full rounded-full bg-[#DC2626] transition-all duration-150"
                style={{ width: `${imgUpload.percent}%` }}
              />
            </div>
          </div>
        </div>
      )}
      <EditorContent editor={editor} />
    </div>
  );
}
