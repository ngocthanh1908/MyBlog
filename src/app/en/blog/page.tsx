import { Suspense } from "react";
import { getPublicPosts, getAllTags } from "@/lib/mdx-utils";
import { BlogIndex } from "@/components/blog/blog-index";

export const metadata = {
  title: "Posts in English",
  description: "English versions of posts on running, health and technology.",
};

/** English index: same topic grid as /blog, listing only posts with `lang: "en"`. */
export default function EnglishBlogPage() {
  const posts = getPublicPosts("en");
  const tags = getAllTags("en");

  return (
    <div lang="en" className="site-container-wide animate-slide-up">
      <section className="mb-5">
        <h1 className="font-serif text-[1.9rem] font-medium mb-1">
          <span className="italic text-accent font-semibold">Posts in English</span>
        </h1>
        <p className="text-muted text-[0.98rem]">
          English versions of my posts on running, health and technology.
        </p>
      </section>

      <Suspense fallback={<p className="text-sm text-muted">Loading...</p>}>
        <BlogIndex posts={posts} tags={tags} lang="en" />
      </Suspense>
    </div>
  );
}
