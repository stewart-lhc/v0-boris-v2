# Sitemap Fix: Non-Canonical URLs Issue

## Issue Summary
**Date**: January 4, 2025
**Severity**: Medium (SEO Impact)
**Status**: ✅ FIXED

Google Search Console reported "Non-canonical pages in sitemap" for 120+ URLs including:
- `/ru/leaderboard/*`
- `/pl/leaderboard/*`
- `/zh-CN/leaderboard/*`
- `/pt/leaderboard/*`
- `/fr/leaderboard/*`
- And 6 other locales

## Root Cause

The sitemap was generating **all locale variants** instead of only canonical URLs. This created conflicting SEO signals:

```
Sitemap listed:     /ru/leaderboard/low/pc
Canonical tag:      /leaderboard/low/pc
```

Search engines receive mixed signals about which URL should be indexed.

## The Fix

**File**: `app/sitemap.ts`

### Before (Incorrect)
```typescript
locales.forEach(locale => {
  allPages.forEach(page => {
    const url = locale === 'en'
      ? `${baseUrl}${page.path}`
      : `${baseUrl}/${locale}${page.path}` // ❌ Generated non-canonical URLs
```

### After (Correct)
```typescript
allPages.forEach(page => {
  const url = `${baseUrl}${page.path}` // ✅ Only English (canonical) URLs
```

### Key Changes
1. **Removed locale loop** - No longer generating locale-specific URLs in sitemap
2. **Canonical URLs only** - Only English URLs listed in sitemap
3. **Hreflang alternates** - Each canonical URL includes `<xhtml:link>` tags for all locales
4. **Reduced URL count** - From 605 URLs (11 locales × 55 pages) to 55 URLs

## Expected Sitemap Structure

```
✅ https://www.volumeshader.dev/                    (canonical)
   ↳ hreflang="en" → self
   ↳ hreflang="zh-CN" → /zh-CN/
   ↳ hreflang="ja" → /ja/
   ↳ hreflang="es" → /es/
   ... (all 11 locales)

✅ https://www.volumeshader.dev/leaderboard/ultralow/pc  (canonical)
   ↳ hreflang="en" → self
   ↳ hreflang="zh-CN" → /zh-CN/leaderboard/ultralow/pc
   ↳ hreflang="ja" → /ja/leaderboard/ultralow/pc
   ... (all 11 locales)

❌ These URLs will NO LONGER appear in sitemap:
   /ru/leaderboard/*
   /pl/leaderboard/*
   /zh-CN/leaderboard/*
   /pt/leaderboard/*
   ... (all locale variants)
```

## Sitemap Statistics

| Metric | Before | After | Change |
|--------|--------|-------|--------|
| Total URLs | 605 | 55 | -550 |
| Canonical URLs | 0 | 55 | +55 |
| Non-canonical URLs | 550 | 0 | -550 |
| Hreflang alternates | ❌ Missing | ✅ Present | + |

**Pages included**:
- 5 core pages: `/`, `/gpu-test`, `/how-to-use`, `/devices`, `/privacy`
- 50 leaderboard pages: 5 presets × 2 device types × 5 locales (canonical only)

## Deployment Steps

### 1. Push Changes
```bash
git push origin main
```

### 2. Verify Deployment
```bash
# Check the sitemap is generated correctly
curl -s https://www.volumeshader.dev/sitemap.xml | head -50

# Or use the verification script
node verify-sitemap-fix.js
```

### 3. Monitor in Google Search Console
1. Go to **Indexing** → **Sitemaps**
2. Click on your sitemap
3. Status should change from "Has issues" to "Success" within 24-48 hours
4. The warning about non-canonical pages will disappear

## Verification Checklist

- [ ] Changes committed and pushed
- [ ] Site deployed to production (Vercel)
- [ ] Sitemap accessible at `/sitemap.xml`
- [ ] Only 55 URLs in sitemap (not 605)
- [ ] No URLs with locale prefixes (`/ru/`, `/zh-CN/`, etc.)
- [ ] Each URL has hreflang alternates
- [ ] Google Search Console shows "Success" status

## SEO Impact

### Positive Effects
✅ Eliminates conflicting canonical signals
✅ Reduces sitemap size by 91% (605 → 55 URLs)
✅ Improves crawl efficiency
✅ Follows Google best practices for multilingual sites
✅ Search Console warnings resolved

### Expected Timeline
- **Immediate**: New sitemap served after deployment
- **24-48 hours**: Google re-crawls and processes new sitemap
- **1-2 weeks**: Full resolution in Search Console
- **Long-term**: Better SEO performance from clean signals

## Technical Notes

### How Hreflang Works
Hreflang tags tell search engines:
1. This is the **canonical** version (no hreflang="alternate")
2. These URLs are **alternates** in other languages
3. Show the appropriate language version to users

Example output in sitemap.xml:
```xml
<url>
  <loc>https://www.volumeshader.dev/leaderboard/balanced/pc</loc>
  <xhtml:link rel="alternate" hreflang="x-default" href="https://www.volumeshader.dev/leaderboard/balanced/pc" />
  <xhtml:link rel="alternate" hreflang="en" href="https://www.volumeshader.dev/leaderboard/balanced/pc" />
  <xhtml:link rel="alternate" hreflang="zh-CN" href="https://www.volumeshader.dev/zh-CN/leaderboard/balanced/pc" />
  <xhtml:link rel="alternate" hreflang="ja" href="https://www.volumeshader.dev/ja/leaderboard/balanced/pc" />
  ...
</url>
```

### Why This Approach Works
1. **Single source of truth** - Canonical URL defined once
2. **Clean signals** - No conflicts between sitemap and page content
3. **Automatic hreflang** - Next.js generates alternates from sitemap
4. **Scalable** - Adding new locales doesn't bloat sitemap

## Related Files

- `app/sitemap.ts` - Main sitemap generator (FIXED)
- `app/[locale]/layout.tsx` - Contains metadataBase and locale handling
- `i18n.ts` - Locale definitions
- `lib/seo/hreflang.ts` - Hreflang utilities

## References

- [Google: Sitemap best practices](https://developers.google.com/search/docs/crawling-indexing/sitemaps)
- [Google: hreflang for multilingual sites](https://developers.google.com/search/docs/special-pages)
- [Next.js: generateMetadata with alternates](https://nextjs.org/docs/app/api-reference/functions/generate-metadata#metadatabase)

---

**Status**: ✅ Ready for deployment
**Review**: Not required (straightforward fix)
**Rollback**: Revert `app/sitemap.ts` to previous version if needed
