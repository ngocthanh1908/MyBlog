# MyBlog - Project Changelog

**Last Updated**: 2026-12-23
**Repository**: [ngocthanh1908/MyBlog](https://github.com/ngocthanh1908/MyBlog)

All notable changes to MyBlog are documented below. Format follows [Keep a Changelog](https://keepachangelog.com).

---

## [Unreleased] - 2026-12-23 (Bilingual posts)

### Added
- Optional frontmatter `lang` (`vi` or `en`, default `vi`) and `translationKey` (shared by the two versions of one article) (`src/lib/i18n.ts`, `mdx-utils`)
- English index `/en/blog` (topic grid and tag filter for `lang: "en"` posts) and an "English" nav link; the sitemap lists it and the English posts
- Post page: link to the other-language version, `hreflang` alternates, `lang` attribute, English labels and dates on English posts; JSON-LD `inLanguage` follows the post

### Changed
- `/`, `/blog`, RSS and tags list Vietnamese posts only; related posts stay in the post's language. CMS (database) posts count as Vietnamese

---

## [Unreleased] - 2026-11-03 (Ehkoo-style redesign)

### Added
- Admin post list: search (diacritic-insensitive, all words), filters by tag / status / source, result count, cover thumbnails (`src/lib/admin-post-filters.ts`)
- Admin images: cover field with 16:9 preview, "Chọn từ thư viện", "Bỏ ảnh" and a warning for external URLs (`cover-image-field.tsx`); media library with search, multi-file upload, a read-only "Ảnh minh họa có sẵn" tab (`GET /api/uploads?folder=covers`) and per-image usage ("Dùng ở N bài", delete warning listing the posts) (`src/lib/image-usage.ts`)
- CMS can manage MDX posts: the admin list (`GET /api/admin/posts`) merges MDX files and database posts with MDX / CMS badges; editing an MDX post saves a CMS copy that overrides the file (same slug, locked), and "Khôi phục bản MDX" deletes the copy to bring the original back. A CMS copy wins over the MDX file everywhere (`mdx-utils`), including as a draft

### Fixed
- Buttons inside the media-picker modal (tabs, choose, delete, upload, close) submitted the surrounding article form and saved it; they are now `type="button"`. The modal also scrolls inside the viewport when it has many images

### Changed
- New "Sở thích" section (`/hobbies`) in the nav with "Chạy bộ" (`/habits`) as its child; nav tree defined in `src/lib/nav-links.ts`; the group is collapsed by default and expands on click (auto-open on a child page)
- Home page (`/`) is now the "Về tôi" content; `/about` redirects (308) to `/` and is dropped from the nav and sitemap; the topic cards moved to `/blog` (a `?tag=` still shows the filtered list)
- Posts index: no "Tất cả" card; topic cards are compact by default (title, short excerpt, date, cover) with "Xem thêm" to expand, 4 per row on wide screens so the default view fits one screen
- Posts index is now topic blocks (featured card + "Bài cùng chủ đề" list per tag, plus a leading "Tất cả" block with every post); hero and quote block removed
- Navigation is a sticky left sidebar on desktop (top bar on mobile); one-row footer
- Home topic blocks are outlined cards in a 1/2/3-column grid with a coloured tab on the top border (layout, palette and font taken from ehkoo.com after screenshotting it)
- Palette: light `#f8f9fa` / dark `#1f2021`, indigo accent; fonts: Work Sans + Inconsolata (replaces Plus Jakarta Sans, Newsreader, JetBrains Mono)
- Shared `.site-container` (1100px) replaces hard-coded 820px wrappers; article page keeps 820px

### Added
- `PostCover`: optional 16:9 cover from `coverImage` with topic-gradient fallback; shown on home cards and `/blog` cards
- `groupPostsByTopic()` helper with tests

---

## [1.2.0] - 2026-08-10 (CMS Expansion v2 & Security Hardening)

### Security Enhancements (Critical)
- **Token Type Enforcement**: Enforce access vs refresh token types in `verifyToken()` to prevent token misuse attacks
- **Rate Limit TOCTOU Fix**: Replaced race condition in rate limiting with atomic `INSERT ON CONFLICT` upsert
- **Rate Limit Index**: Added index on `rate_limits(window_start)` for cleanup query performance
- **XSS Prevention**: Integrated `rehype-sanitize` in markdown preview to prevent XSS via markdown rendering
- **API Pagination**: Added pagination to uploads API to prevent unbounded directory listing vulnerability

### Features Added
- **Markdown Editor**: New editor with CodeMirror integration, live preview, and toolbar (editor-toolbar.tsx, markdown-editor.tsx, markdown-preview.tsx)
- **Tag Management**: Complete tag CRUD API (src/app/api/tags/*) with admin UI (tag-manager.tsx)
- **Token Refresh Endpoint**: New POST /api/auth/refresh route for token auto-renewal
- **Media Library**: Media file manager component for article uploads (media-library.tsx)
- **File Deletion**: New DELETE endpoint for removing uploaded files (src/app/api/uploads/[name]/route.ts)
- **Auth Auto-Renewal**: Improved AdminAuthProvider with automatic token refresh before expiry
- **Admin Tab Navigation**: Enhanced admin page with tab-based interface
- **Modal Accessibility**: Improved modal component with better focus management and ARIA attributes

### Dependencies Added
- `rehype-sanitize` - HTML sanitization for markdown rendering

### Modified Components
- `admin-auth-provider.tsx` - Token auto-renewal, improved refresh flow
- `article-form.tsx` - Integrated markdown editor and media library
- `modal.tsx` - Accessibility improvements (focus trap, ARIA roles)
- `auth/route.ts` - Enhanced auth flow with refresh token
- `uploads/route.ts` - Pagination support

### Related Commits
- `4a072f1` - feat: add CMS expansion v2
- `5ea1650` - fix: address critical security vulnerabilities

---

## [1.1.0] - 2026-08-07 (CMS Expansion Phases 4-8)

### Infrastructure & CI Fixes
- **ESLint Config**: Excluded `.claude/` directory from linting (447 lint errors from skill scripts)
- **Vitest Pool**: Switched from `forks` to `threads` (better-sqlite3 native addon segfaulted on Node 24 with worker pools)
- **CI/Deploy Workflows**: Upgraded Node.js from 20 to 22 (Node 20 deprecated on GitHub Actions, forced to Node 24 causing segfault)
- **Pagefind Import**: Uses indirect `new Function` to bypass Turbopack static resolution at build time
- **SQLite Runtime Files**: Removed `.sqlite-shm`, `.sqlite-wal` from git, added to `.gitignore`
- **Type Safety**: Added type annotation and undefined guard for post variable in blog page (Turbopack stricter type checking)

### Added
- **Pagefind Search**: Static search indexing at build time for all blog posts
  - SearchBox component on /blog page for full-text search
  - postbuild script for index generation
  - Dependency: `pagefind` (dev)
- **Giscus Comments**: GitHub Discussions-backed comments on blog detail pages
  - Theme-synced (light/dark mode)
  - Dependency: `@giscus/react`
  - Env vars: `NEXT_PUBLIC_GISCUS_REPO_ID`, `NEXT_PUBLIC_GISCUS_CATEGORY_ID`
- **Admin UI Enhancements**:
  - AdminBar component (green top bar when logged in)
  - Yearly running progress bar on habits page
  - Blog card "Sua" (Edit) link for DB posts when admin logged in
- **Docker & Deployment**:
  - Dockerfile updated for better-sqlite3 native dependencies + pagefind
  - docker-compose.yml with named volumes (blog-data, blog-uploads)
  - Nginx /uploads/ static serving with 10M upload limit
  - GitHub Actions deploy workflow with --env-file support
- **Testing**:
  - DB CRUD operations tests
  - JWT authentication tests
  - SearchBox component render tests
  - Total: 45 tests passing
- **Security Fixes**:
  - Timing-safe password comparison in auth
  - Draft auth check on GET /api/posts/[id]
  - Rate limit memory leak fix
  - XSS sanitization on search excerpts

### Changed
- API auth middleware refined for draft posts
- Admin component styling for consistency
- Docker image optimized for better-sqlite3 builds

### Dependencies Added
- `pagefind` (dev) - Static search indexing
- `@giscus/react` - Comments widget

### Environment Variables
- `NEXT_PUBLIC_GISCUS_REPO_ID` - GitHub repo ID for discussions
- `NEXT_PUBLIC_GISCUS_CATEGORY_ID` - GitHub discussions category ID

---

## [1.0.0] - 2026-08-06 (UX Redesign Complete)

### Added
- **Forest green design system** (#0c5238 / #3eb481)
- **Vietnamese localization** (UI labels, dates, OG metadata)
- **Enhanced reading experience**:
  - Font size controls (A-/A+)
  - Reading progress bar (fixed top, gradient)
  - HumanNote component (quote blocks)
- **Component library** (45+ files)
  - Navbar with avatar and theme toggle
  - Blog cards with tags and read time
  - Tag filter pills
  - Hero section with pulse animation
  - Timeline layout for About page
  - Stats dashboard for Habits page
- **Responsive design** across all devices
- **Comprehensive test suite** (35 tests, 6 files)

### Features
- Dark mode support via next-themes
- Tailwind CSS 4 with custom properties
- MDX blog posts with gray-matter parsing
- GitHub Actions CI/CD pipeline
- Docker multi-stage build
- Nginx reverse proxy configuration

---

## Version History

| Version | Date | Phase | Status |
|---------|------|-------|--------|
| 1.1.0 | 2026-08-07 | CMS Expansion (4-8) | ✅ Released |
| 1.0.0 | 2026-08-06 | UX Redesign | ✅ Released |

---

## Related Documents

- [Development Roadmap](./project-roadmap.md)
- [System Architecture](./system-architecture.md)
- [Code Standards](./code-standards.md)
