"use client";

import { useSearchParams } from "next/navigation";
import { SearchBox } from "./search-box";
import { TagFilter } from "./tag-filter";
import { TopicSection } from "@/components/home/topic-section";
import { groupPostsByTopic } from "@/lib/group-posts-by-topic";
import type { BlogPost } from "@/lib/mdx-utils";
import { DEFAULT_LANG, ui, type Lang } from "@/lib/i18n";

interface BlogIndexProps {
  posts: BlogPost[];
  tags: string[];
  /** The home page shows the bare topic grid; /blog keeps the search box above it. */
  showSearch?: boolean;
  /** Language of the listed posts: picks the UI wording and where tag links point. */
  lang?: Lang;
}

/**
 * Posts index. Without a `?tag=` it shows one card per topic (grid sized in globals.css `.topic-grid`);
 * with a tag it falls back to the filtered list with search and tag pills.
 */
export function BlogIndex({ posts, tags, showSearch = true, lang = DEFAULT_LANG }: BlogIndexProps) {
  const activeTag = useSearchParams().get("tag");
  if (activeTag) return <TagFilter posts={posts} tags={tags} lang={lang} />;

  const groups = groupPostsByTopic(posts);

  return (
    <>
      {showSearch && (
        <div className="mb-5">
          <SearchBox />
        </div>
      )}
      {groups.length === 0 ? (
        <p className="py-12 text-center text-muted">{ui[lang].noPosts}</p>
      ) : (
        <div className="topic-grid">
          {groups.map((group) => (
            <TopicSection key={group.topic} {...group} lang={lang} />
          ))}
        </div>
      )}
    </>
  );
}
