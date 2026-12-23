import { notFound } from "next/navigation";
import Link from "next/link";
import { compileMDX } from "next-mdx-remote/rsc";
import { getAllPosts, getPostBySlug, getRelatedPosts, getTranslation } from "@/lib/mdx-utils";
import { postLang, ui } from "@/lib/i18n";
import { blogPostJsonLd, breadcrumbJsonLd } from "@/lib/structured-data";
import { FontSizer } from "@/components/blog/font-sizer";
import { ShareButtons } from "@/components/blog/share-buttons";
import { CommentsSection } from "@/components/blog/comments-section";
import { RelatedArticles } from "@/components/blog/related-articles";
import { PostCover } from "@/components/blog/post-cover";
import { ArrowLeft } from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import { getPostRobots, isFamilyPost } from "@/lib/family-posts";
import type { Metadata } from "next";

const mdxComponents = {
  h1: (props: React.ComponentProps<"h1">) => <h1 {...props} />,
  h2: (props: React.ComponentProps<"h2">) => <h2 {...props} />,
  h3: (props: React.ComponentProps<"h3">) => <h3 {...props} />,
  p: (props: React.ComponentProps<"p">) => <p {...props} />,
  ul: (props: React.ComponentProps<"ul">) => <ul {...props} />,
  ol: (props: React.ComponentProps<"ol">) => <ol {...props} />,
  li: (props: React.ComponentProps<"li">) => <li {...props} />,
  a: ({ href, ...props }: React.ComponentProps<"a">) => {
    const safeHref = href && /^javascript:/i.test(href) ? undefined : href;
    return <a href={safeHref} rel="noopener noreferrer" {...props} />;
  },
  img: ({ src, alt, ...props }: React.ComponentProps<"img">) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt || ""}
      loading="lazy"
      className="rounded-xl shadow-[0_4px_16px_rgba(0,0,0,0.06)] my-5 block max-w-full h-auto"
      {...props}
    />
  ),
  strong: (props: React.ComponentProps<"strong">) => <strong {...props} />,
  em: (props: React.ComponentProps<"em">) => <em {...props} />,
  code: (props: React.ComponentProps<"code">) => <code {...props} />,
  pre: (props: React.ComponentProps<"pre">) => <pre {...props} />,
  blockquote: (props: React.ComponentProps<"blockquote">) => (
    <blockquote {...props} />
  ),
  hr: (props: React.ComponentProps<"hr">) => <hr {...props} />,
};

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const post = getPostBySlug(slug);
    const translation = getTranslation(post);
    return {
      title: post.title,
      description: post.excerpt,
      // hreflang pair when the article exists in both languages
      ...(translation
        ? {
            alternates: {
              languages: {
                [postLang(post)]: `${siteConfig.siteUrl}/blog/${post.slug}`,
                [postLang(translation)]: `${siteConfig.siteUrl}/blog/${translation.slug}`,
              },
            },
          }
        : {}),
      // Family posts stay out of search engines
      robots: getPostRobots(post),
      openGraph: {
        images: [
          {
            url: `/og?title=${encodeURIComponent(post.title)}&description=${encodeURIComponent(post.excerpt)}`,
            width: 1200,
            height: 630,
          },
        ],
      },
    };
  } catch {
    return { title: "Không tìm thấy bài viết" };
  }
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let post: ReturnType<typeof getPostBySlug> | undefined;
  try {
    post = getPostBySlug(slug);
  } catch {
    notFound();
  }
  if (!post) notFound();

  const readTime = post.readTime ?? Math.max(1, Math.ceil((post.content.length || 500) / 1000));
  const lang = postLang(post);
  const t = ui[lang];
  const translation = getTranslation(post);

  const { content } = await compileMDX({
    source: post.content,
    components: mdxComponents,
  });

  return (
    <div
      lang={lang}
      className="max-w-[820px] mx-auto px-6 animate-slide-up"
      // Keep family posts out of the on-site Pagefind search index as well
      {...(isFamilyPost(post) ? { "data-pagefind-ignore": "all" } : {})}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(blogPostJsonLd(post)),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd(post)),
        }}
      />

      {/* Back button */}
      <Link
        href={t.blogIndexPath}
        className="inline-flex items-center gap-2 bg-accent-light text-accent border border-accent-border font-bold text-[0.88rem] px-4 py-2 rounded-md mb-7 transition-colors hover:bg-accent hover:text-white no-underline"
      >
        <ArrowLeft className="w-4 h-4" />
        {t.backToList}
      </Link>

      {translation && (
        <Link
          href={`/blog/${translation.slug}`}
          hrefLang={postLang(translation)}
          lang={postLang(translation)}
          className="ml-3 inline-flex items-center text-accent font-bold text-[0.88rem] mb-7 no-underline hover:underline"
        >
          {ui[postLang(translation)].readThisLanguage}
        </Link>
      )}

      {/* Article detail card */}
      <article className="bg-surface border border-border rounded-[20px] p-9 mb-12 shadow-[var(--card-shadow)]">
        {/* Cover illustration at the top of the article (decorative: the title follows right below) */}
        {post.coverImage && <PostCover src={post.coverImage} alt="" topic={post.tags[0] || t.fallbackTopic} className="mb-7" />}

        {/* Reader controls */}
        <div className="mb-6 pb-4 border-b border-border">
          {/* Row 1: topic, date, reading time (never wraps mid-item) */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 whitespace-nowrap text-[0.84rem] text-muted font-medium">
            <span className="bg-accent-light text-accent px-2.5 py-0.5 rounded-md font-bold text-[0.75rem] uppercase tracking-wider">
              {post.tags[0] || t.fallbackTopic}
            </span>
            <span>•</span>
            <span>
              {new Date(post.date).toLocaleDateString(t.dateLocale, {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
            <span>•</span>
            <span>{t.readTime(readTime)}</span>
          </div>
          {/* Row 2: reader controls; wraps as whole groups on narrow screens */}
          <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2">
            <FontSizer />
            <ShareButtons
              url={`${siteConfig.siteUrl}/blog/${post.slug}`}
              title={post.title}
            />
          </div>
        </div>

        {/* Title */}
        <h1 className="font-serif text-[2.4rem] font-semibold leading-[1.25] mb-5 tracking-tight">
          {post.title}
        </h1>

        {/* Content */}
        <div
          className="prose prose-neutral dark:prose-invert max-w-none mt-7"
          style={{ fontSize: "var(--reading-font-size)" }}
        >
          <div className="[&_p]:text-muted [&_p]:mb-[22px] [&_p]:leading-[1.8] [&_h3]:font-serif [&_h3]:text-[1.6rem] [&_h3]:mt-9 [&_h3]:mb-4 [&_h3]:text-primary [&_a]:text-accent [&_a]:no-underline hover:[&_a]:underline">
            {content}
          </div>
        </div>
      </article>

      <RelatedArticles posts={getRelatedPosts(slug)} lang={lang} />

      <CommentsSection />
    </div>
  );
}
