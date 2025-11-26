# Old Code Issue (Before Fix)

## What was wrong in production (old code):

### sitemap.ts (OLD):
```typescript
locales.forEach(locale => {
  allPages.forEach(page => {
    const url = locale === 'en'
      ? `${baseUrl}${page.path}`        // ❌ /leaderboard/balanced/pc (NO /en/)
      : `${baseUrl}/${locale}${page.path}`  // ✅ /zh-CN/leaderboard/balanced/pc
    
    const languageAlternates = {
      'x-default': `${baseUrl}${page.path}`,  // ❌ /leaderboard/balanced/pc
    }
  })
})
```

**This creates hreflang mismatch:**
- URL: `https://www.volumeshader.dev/leaderboard/balanced/pc` (NO locale prefix!)
- hreflang=en: `https://www.volumeshader.dev/leaderboard/balanced/pc` (should be /en/!)
- hreflang=x-default: `https://www.volumeshader.dev/leaderboard/balanced/pc`

The page URL doesn't match the hreflang URLs!

## What I fixed (NEW code):
```typescript
const url = `${baseUrl}/${locale}${page.path}`  // ✅ Always has prefix

const languageAlternates = {
  'x-default': `${baseUrl}/en${page.path}`,  // ✅ Has /en/ prefix
}

locales.forEach(loc => {
  languageAlternates[loc] = `${baseUrl}/${loc}${page.path}`  // ✅ All have prefixes
})
```

Now hreflang matches the URLs perfectly!
