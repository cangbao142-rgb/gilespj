"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { saveArticle } from "../actions";
import type { PostFormInitial } from "./post/page";

const CATEGORIES: { value: "article" | "daily" | "teaching"; label: string }[] =
  [
    { value: "article", label: "文章" },
    { value: "daily", label: "盘解" },
    { value: "teaching", label: "教学" },
  ];

export function PostForm({ initial }: { initial: PostFormInitial }) {
  const [title, setTitle] = useState(initial.title);
  const [category, setCategory] = useState(initial.category);
  const [content, setContent] = useState(initial.content);
  const [coverUrl, setCoverUrl] = useState(initial.cover_url);
  const [isPinned, setIsPinned] = useState(initial.is_pinned);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const router = useRouter();

  function wrap(before: string, after: string) {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = content.slice(start, end);
    const next =
      content.slice(0, start) + before + selected + after + content.slice(end);
    setContent(next);
    requestAnimationFrame(() => {
      el.focus();
      el.selectionStart = start + before.length;
      el.selectionEnd = start + before.length + selected.length;
    });
  }

  function insertImage() {
    const url = window.prompt("请输入图片 URL（路过图床等外链）:");
    if (!url) return;
    wrap(`<img src="${url}" alt="图片" style="max-width:100%;">`, "");
  }

  function insertLink() {
    const url = window.prompt("请输入链接地址:");
    if (!url) return;
    wrap(`<a href="${url}" target="_blank">`, "</a>");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    const res = await saveArticle({
      id: initial.id,
      title,
      category: category as "article" | "daily" | "teaching",
      content,
      cover_url: coverUrl || null,
      is_pinned: isPinned,
    });
    if (res.error) {
      setError(res.error);
      setSaving(false);
    } else {
      router.push("/admin/dashboard");
      router.refresh();
    }
  }

  return (
    <form className="admin-form" onSubmit={handleSubmit}>
      <label htmlFor="title">标题</label>
      <input
        id="title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
        placeholder="请输入标题"
      />

      <label htmlFor="category">分类</label>
      <select
        id="category"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
      >
        {CATEGORIES.map((c) => (
          <option key={c.value} value={c.value}>
            {c.label}
          </option>
        ))}
      </select>

      <label htmlFor="coverUrl">封面图片 URL（可选）</label>
      <input
        id="coverUrl"
        value={coverUrl}
        onChange={(e) => setCoverUrl(e.target.value)}
        placeholder="https://... 路过图床外链"
      />
      {coverUrl && (
        // eslint-disable-next-line @next/next/no-img-element -- 后台封面预览，非面向用户页面
        <img
          src={coverUrl}
          alt="封面预览"
          className="admin-cover-preview"
          loading="lazy"
        />
      )}

      <label className="admin-check">
        <input
          type="checkbox"
          checked={isPinned}
          onChange={(e) => setIsPinned(e.target.checked)}
        />
        置顶（排在列表最前面）
      </label>

      <label>内容（支持 HTML）</label>
      <div className="admin-toolbar">
        <button type="button" onClick={() => wrap("<b>", "</b>")}>
          B
        </button>
        <button type="button" onClick={() => wrap("<i>", "</i>")}>
          I
        </button>
        <button type="button" onClick={() => wrap("<h2>", "</h2>")}>
          H2
        </button>
        <button type="button" onClick={() => wrap("<h3>", "</h3>")}>
          H3
        </button>
        <button type="button" onClick={() => wrap("<p>", "</p>")}>
          P
        </button>
        <button
          type="button"
          onClick={() => wrap("<ul>\n<li>", "</li>\n</ul>")}
        >
          列表
        </button>
        <button type="button" onClick={insertImage}>
          图片
        </button>
        <button type="button" onClick={insertLink}>
          链接
        </button>
      </div>
      <textarea
        ref={textareaRef}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        className="admin-content"
        placeholder="请输入内容，支持 HTML 标签..."
      />

      {error && <p className="admin-form-error">{error}</p>}

      <div className="admin-form-actions">
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? "保存中..." : initial.id ? "保存修改" : "发布"}
        </button>
        <Link href="/admin/dashboard" className="btn btn-outline">
          取消
        </Link>
      </div>
    </form>
  );
}
