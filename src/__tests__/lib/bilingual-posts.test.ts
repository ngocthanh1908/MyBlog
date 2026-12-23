import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import fs from "fs";
import path from "path";
import {
  getAllPosts,
  getAllTags,
  getPostBySlug,
  getPublicPosts,
  getRelatedPosts,
  getTranslation,
} from "@/lib/mdx-utils";
import sitemap from "@/app/sitemap";
import { siteConfig } from "@/lib/site-config";
import { blogPostJsonLd, breadcrumbJsonLd } from "@/lib/structured-data";
import { postLang, tagHref } from "@/lib/i18n";

// Two extra MDX files, a Vietnamese/English pair, served on top of the real content directory.
const CONTENT_DIR = path.join(process.cwd(), "src/content/blog");
const fakeFiles: Record<string, string> = {
  "zz-test-chay-cham-vi.mdx": `---
title: "Chạy chậm thử nghiệm"
date: "2099-01-02"
tags: ["Chạy bộ"]
excerpt: "Bản tiếng Việt."
lang: "vi"
translationKey: "zz-test-chay-cham"
---
Nội dung.`,
  "zz-test-easy-running-en.mdx": `---
title: "Easy running test"
date: "2099-01-02"
tags: ["ZzEnglishOnly"]
excerpt: "English version."
lang: "en"
translationKey: "zz-test-chay-cham"
---
Body.`,
};

beforeAll(() => {
  const realReaddir = fs.readdirSync;
  const realReadFile = fs.readFileSync;
  vi.spyOn(fs, "readdirSync").mockImplementation(((dir: fs.PathLike, ...rest: unknown[]) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const names = (realReaddir as any)(dir, ...rest);
    return path.resolve(String(dir)) === path.resolve(CONTENT_DIR) ? [...names, ...Object.keys(fakeFiles)] : names;
  }) as typeof fs.readdirSync);
  vi.spyOn(fs, "readFileSync").mockImplementation(((file: fs.PathOrFileDescriptor, ...rest: unknown[]) => {
    const name = path.basename(String(file));
    if (path.dirname(path.resolve(String(file))) === path.resolve(CONTENT_DIR) && name in fakeFiles) {
      return fakeFiles[name];
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (realReadFile as any)(file, ...rest);
  }) as typeof fs.readFileSync);
});

afterAll(() => {
  vi.restoreAllMocks();
});

describe("bilingual posts", () => {
  it("treats posts without lang as Vietnamese", () => {
    expect(postLang(getPostBySlug("hello-world"))).toBe("vi");
  });

  it("lists English posts only in the English index", () => {
    const vi = getPublicPosts().map((p) => p.slug);
    const en = getPublicPosts("en").map((p) => p.slug);
    expect(vi).toContain("zz-test-chay-cham-vi");
    expect(vi).not.toContain("zz-test-easy-running-en");
    expect(en).toContain("zz-test-easy-running-en");
    expect(en).not.toContain("zz-test-chay-cham-vi");
    expect(getPublicPosts().every((p) => postLang(p) === "vi")).toBe(true);
    expect(getPublicPosts("en").every((p) => postLang(p) === "en")).toBe(true);
  });

  it("keeps tags per language", () => {
    expect(getAllTags("en")).toContain("ZzEnglishOnly");
    expect(getAllTags()).not.toContain("ZzEnglishOnly");
  });

  it("finds the other-language version through translationKey", () => {
    const viPost = getPostBySlug("zz-test-chay-cham-vi");
    const enPost = getPostBySlug("zz-test-easy-running-en");
    expect(getTranslation(viPost)?.slug).toBe("zz-test-easy-running-en");
    expect(getTranslation(enPost)?.slug).toBe("zz-test-chay-cham-vi");
  });

  it("returns no translation for a post without translationKey", () => {
    expect(getTranslation(getPostBySlug("hello-world"))).toBeUndefined();
  });

  it("only relates posts in the same language", () => {
    const related = getRelatedPosts("zz-test-easy-running-en");
    for (const post of related) expect(postLang(post)).toBe("en");
    const viRelated = getRelatedPosts("zz-test-chay-cham-vi", 50);
    expect(viRelated.map((p) => p.slug)).not.toContain("zz-test-easy-running-en");
  });

  it("puts the English index and English posts in the sitemap", () => {
    const urls = sitemap().map((e) => e.url);
    expect(urls).toContain(`${siteConfig.siteUrl}/en/blog`);
    expect(urls).toContain(`${siteConfig.siteUrl}/blog/zz-test-easy-running-en`);
    expect(urls).toContain(`${siteConfig.siteUrl}/blog/zz-test-chay-cham-vi`);
  });

  it("marks the language in structured data", () => {
    const enPost = getPostBySlug("zz-test-easy-running-en");
    expect(blogPostJsonLd(enPost).inLanguage).toBe("en-US");
    expect(blogPostJsonLd(getPostBySlug("hello-world")).inLanguage).toBe("vi-VN");
    expect(breadcrumbJsonLd(enPost).itemListElement[1].item).toBe(`${siteConfig.siteUrl}/en/blog`);
  });

  it("still loads every real post", () => {
    expect(getAllPosts().length).toBeGreaterThan(Object.keys(fakeFiles).length);
  });
});

describe("tagHref", () => {
  it("points tag filters at the index of the post language", () => {
    expect(tagHref("vi", "Chạy bộ")).toBe("/blog?tag=Ch%E1%BA%A1y%20b%E1%BB%99");
    expect(tagHref("en", "Running")).toBe("/en/blog?tag=Running");
  });
});
