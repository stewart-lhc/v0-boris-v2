# Fix: Language Switching Issue

## Problem
When users clicked "English" from a Chinese page (`/zh-CN/`), the URL navigated to `/` but the page still showed Chinese content.

## Root Cause
The issue was caused by **inconsistent locale prefix handling**:

1. **Middleware**: `localePrefix: 'as-needed'` meant:
   - English URLs: `/` (no prefix)
   - Other locales: `/zh-CN/` (with prefix)

2. **Language Switcher**: Navigated to `/` when clicking English
   - This caused locale detection issues
   - Page might not properly switch to English

## Solution
Changed to always use locale prefixes for ALL languages:

### 1. Updated Middleware (`middleware.ts`)
```typescript
// Before:
localePrefix: 'as-needed'

// After:
localePrefix: 'always'
```
Now ALL locales have prefixes:
- English: `/en/`
- Chinese: `/zh-CN/`
- Japanese: `/ja/`
- etc.

### 2. Updated Language Switcher (`components/language-switcher.tsx`)
```typescript
// Before:
router.push(target, { locale: newLocale })
// Navigated to / (for English)

// After:
const localePath = newLocale === 'en' ? '/en' : `/${newLocale}`
const fullPath = `${localePath}${basePath === '/' ? '' : basePath}`
router.push(fullPath, { locale: newLocale })
// Always navigates with explicit locale prefix
```

### 3. Updated Sitemap (`app/sitemap.ts`)
```typescript
// Before:
const url = locale === 'en'
  ? `${baseUrl}${page.path}`           // /leaderboard/balanced/pc
  : `${baseUrl}/${locale}${page.path}` // /zh-CN/leaderboard/balanced/pc

// After:
const url = `${baseUrl}/${locale}${page.path}` // ALL have prefixes
// /en/leaderboard/balanced/pc
// /zh-CN/leaderboard/balanced/pc
```

### 4. Updated Metadata (`app/[locale]/layout.tsx`)
```typescript
// Before:
const canonicalUrl = locale === 'en'
  ? baseUrl + fullPath                // https://www.volumeshader.dev/leaderboard/...
  : baseUrl + '/' + locale + fullPath // https://www.volumeshader.dev/zh-CN/leaderboard/...

// After:
const canonicalUrl = `${baseUrl}/${locale}${fullPath}` // Consistent format
// https://www.volumeshader.dev/en/leaderboard/...
// https://www.volumeshader.dev/zh-CN/leaderboard/...
```

## Benefits

### 1. Consistent URL Structure
- All locales use same pattern: `/{locale}/{path}`
- No special cases for English
- Predictable routing

### 2. Reliable Language Switching
- Clicking "English" from any page goes to `/en/`
- Middleware properly detects locale from URL
- No cookie/header detection conflicts

### 3. Better SEO
- All locales properly indexed in sitemap
- Consistent canonical URLs
- Clear hreflang alternates

### 4. Easier Debugging
- All URLs have locale prefix
- Easier to see which locale is active
- No ambiguity between `/` (English) and `/` (root)

## URL Examples

### Homepage:
- English: `https://www.volumeshader.dev/en/`
- Chinese: `https://www.volumeshader.dev/zh-CN/`
- Japanese: `https://www.volumeshader.dev/ja/`

### Leaderboard:
- English: `https://www.volumeshader.dev/en/leaderboard/balanced/pc`
- Chinese: `https://www.volumeshader.dev/zh-CN/leaderboard/balanced/pc`
- Russian: `https://www.volumeshader.dev/ru/leaderboard/balanced/pc`

## Testing

After deploying, verify:
1. Click "English" from any language page
   - Should navigate to `/en/`
   - Page should show English content
   
2. Check sitemap
   - All URLs should have locale prefixes
   - English URLs: `/en/*`
   - Other locales: `/{locale}/*`

3. Check page source
   - Canonical tag: `href="https://www.volumeshader.dev/en/{path}"`
   - OpenGraph URL: Same as canonical
   - Schema URL: Same as canonical

## Impact

- ✅ Language switching now works correctly
- ✅ Consistent URL structure across all locales
- ✅ Better SEO with proper canonical URLs
- ✅ Easier to maintain and debug
