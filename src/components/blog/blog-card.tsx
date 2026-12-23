"use client";

import { useState } from "react";
import Link from "next/link";
import { PostCover } from "./post-cover";
import type { BlogPost } from "@/lib/mdx-utils";
import { DEFAULT_LANG, ui, type Lang } from "@/lib/i18n";

interface BlogCardProps {
  post: BlogPost;
  isAdmin?: boolean;
  onDelete?: (id: number) => void;
  lang?: Lang;
}

export function BlogCard({ post, isAdmin, onDelete, lang = DEFAULT_LANG }: BlogCardProps) {
  const t = ui[lang];
  const [deleting, setDeleting] = useState(false);
  const readTime = post.readTime ?? Math.max(1, Math.ceil((post.content?.length || 500) / 1000));
  const categoryTag = post.tags[0] || "Bai viet";
  const isDbPost = post.source === "db" && post.id;

  async function handleDelete(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!post.id || !confirm("Xoa bai viet nay?")) return;
    setDeleting(true);
    try {
      const token = localStorage.getItem("admin_token");
      const res = await fetch(`/api/posts/${post.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) onDelete?.(post.id);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <article className="bg-surface border-2 border-card-border rounded-[5px] p-6 transition-all duration-300 cursor-pointer shadow-[var(--card-shadow)] hover:-translate-y-[3px] hover:shadow-[var(--card-hover-shadow)] hover:border-accent-border group">
      <Link href={`/blog/${post.slug}`} className="block no-underline md:flex md:items-start md:gap-6">
        {/* Desktop: cover beside the text so a 16:9 image does not fill the whole row */}
        <PostCover
          src={post.coverImage}
          alt={post.title}
          topic={categoryTag}
          className="mb-5 md:mb-0 md:w-[38%] md:shrink-0"
        />
        <div className="min-w-0 flex-1">

        {/* Meta */}
        <div className="flex items-center gap-3 mb-2.5 text-[0.83rem] text-muted font-medium">
          <span className="bg-accent-light text-accent px-2.5 py-0.5 rounded-md font-bold text-[0.75rem] uppercase tracking-wider">
            {categoryTag}
          </span>
          <span>•</span>
          <span>
            {new Date(post.date).toLocaleDateString(t.dateLocale, {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </span>
        </div>

        {/* Title */}
        <h3 className="font-serif text-[1.65rem] font-semibold mb-2 leading-[1.3] text-primary">
          {post.title}
        </h3>

        {/* Excerpt */}
        <p className="text-muted text-[0.98rem] leading-[1.65] mb-[18px] line-clamp-3">
          {post.excerpt}
        </p>

        {/* Footer */}
        <div className="flex justify-between items-center text-[0.88rem] border-t border-border pt-3.5 font-semibold">
          <span className="text-muted">{t.cardReadTime(readTime)}</span>
          <span className="flex items-center gap-2">
            {isAdmin && isDbPost && (
              <>
                <Link
                  href={`/admin?edit=${post.id}`}
                  className="bg-accent-light text-accent border border-accent-border px-2.5 py-1 rounded-md text-[0.8rem] font-bold no-underline hover:opacity-80"
                  onClick={(e) => e.stopPropagation()}
                >
                  Sua
                </Link>
                <button
                  onClick={handleDelete}
                  disabled={deleting}
                  className="bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400 border border-red-300/30 px-2.5 py-1 rounded-md text-[0.8rem] font-bold cursor-pointer hover:opacity-80 disabled:opacity-50"
                >
                  Xoa
                </button>
              </>
            )}
            <span className="text-accent inline-flex items-center gap-1.5 transition-transform duration-300 group-hover:translate-x-1">
              {t.readPost} &rarr;
            </span>
          </span>
        </div>
        </div>
      </Link>
    </article>
  );
}
