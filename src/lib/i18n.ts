/** Languages a post can be written in. Posts without a `lang` are Vietnamese. */
export const LANGS = ["vi", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "vi";

/** The language of a post; older posts carry no `lang` and count as Vietnamese. */
export function postLang(post: { lang?: Lang }): Lang {
  return post.lang ?? DEFAULT_LANG;
}

/** Per-language UI strings and paths. The Vietnamese values are the site's original wording. */
export const ui = {
  vi: {
    blogIndexPath: "/blog",
    dateLocale: "vi-VN",
    inLanguage: "vi-VN",
    backToList: "Quay lại danh sách bài viết",
    readTime: (minutes: number) => `${minutes} phút đọc`,
    cardReadTime: (minutes: number) => `Doc trong ${minutes} phut`,
    readPost: "Doc bai viet",
    fallbackTopic: "Bài viết",
    relatedOnTopic: "Bài cùng chủ đề",
    relatedArticles: "Bài viết liên quan",
    allTags: "Tat ca",
    noPostsFound: "Khong tim thay bai viet.",
    noPosts: "Chưa có bài viết nào.",
    /** Label of the link pointing to the Vietnamese version, shown on the English post. */
    readThisLanguage: "Đọc bằng tiếng Việt",
  },
  en: {
    blogIndexPath: "/en/blog",
    dateLocale: "en-US",
    inLanguage: "en-US",
    backToList: "Back to all posts",
    readTime: (minutes: number) => `${minutes} min read`,
    cardReadTime: (minutes: number) => `${minutes} min read`,
    readPost: "Read post",
    fallbackTopic: "Post",
    relatedOnTopic: "More on this topic",
    relatedArticles: "Related posts",
    allTags: "All",
    noPostsFound: "No posts found.",
    noPosts: "No posts yet.",
    readThisLanguage: "Read in English",
  },
} as const satisfies Record<Lang, unknown>;

/** Tag-filter URL inside the index of the given language. */
export function tagHref(lang: Lang, tag: string): string {
  return `${ui[lang].blogIndexPath}?tag=${encodeURIComponent(tag)}`;
}
