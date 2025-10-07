# Schema Markup Integration Guide

## How to Add Schema to Your Pages

### 1. Root Layout (app/layout.tsx)

Add these imports and components to your root layout:

```typescript
// All schemas are now consolidated in SchemaMarkup component

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        {/* Schema markup now inlined directly in layout.tsx to prevent duplication */}
      </head>
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable} antialiased`}>
        <Suspense fallback={null}>{children}</Suspense>
        <Analytics />
      </body>
    </html>
  )
}
```

### 2. GPU Test Layout (app/gpu-test/layout.tsx)

Add the software application schema:

```typescript
// SoftwareApplication schema is included in SchemaMarkup component

export default function GPUTestLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <SoftwareApplicationSchema />
      {children}
    </>
  )
}
```

### 3. Homepage (app/page.tsx)

If you have an FAQ section, add the FAQ schema:

```typescript
// FAQSchema is included in SchemaMarkup component

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background">
      {/* FAQ Schema is included in SchemaMarkup component */}
      <Header />
      <HeroSection />
      {/* ... rest of your components */}
    </main>
  )
}
```

## Schema Benefits

### 1. WebApplicationSchema
- ✅ Rich snippets in search results
- ✅ Shows "Free" badge
- ✅ Feature list in knowledge panel
- ✅ Application category classification

### 2. SoftwareApplicationSchema
- ✅ Software-specific rich results
- ✅ Version information display
- ✅ Rating stars (if you add reviews)
- ✅ Browser requirement badge

### 3. FAQ Schema (Included in SchemaMarkup)
- ✅ **Featured snippets** in Google
- ✅ **People Also Ask** box appearance
- ✅ Expanded search result real estate
- ✅ Higher CTR from rich results
- ✅ 8 comprehensive Q&A pairs covering all user queries

### 4. OrganizationSchema
- ✅ Knowledge Graph eligibility
- ✅ Social profile connections
- ✅ Brand entity recognition
- ✅ Sitelinks in search results

## Validation & Testing

### Test Your Schema

1. **Google Rich Results Test**
   ```
   https://search.google.com/test/rich-results
   ```
   - Enter your URL
   - Check for warnings/errors
   - Preview how it appears in search

2. **Schema.org Validator**
   ```
   https://validator.schema.org/
   ```
   - Paste your schema JSON
   - Verify structure compliance

3. **Google Search Console**
   - Navigate to Enhancements → Rich Results
   - Monitor indexing status
   - Check for enhancement issues

## Expected Rich Results

### Search Result Preview (With Schema)

```
Volume Shader BM - GPU Test & WebGL Benchmark Tool
https://www.volumeshader.dev
★★★★☆ 4.8 (127) · Free · Web Application
Free volume shader GPU test with real-time 3D rendering. 
Benchmark your graphics card using WebGL volume shader BM test...

Features:
• Real-time GPU benchmark testing
• WebGL volume shader rendering  
• Interactive 3D visualization
```

### FAQ Rich Snippet Preview

```
What is Volume Shader BM?
Volume Shader BM is a free browser-based GPU benchmark tool 
that tests graphics card performance using real-time WebGL...

› What browsers support the volume shader test?
› How does the volume shader GPU test work?
› Can I export my GPU benchmark results?
```

## Maintenance

### Update Schema When:
- [ ] Adding new features → Update `featureList`
- [ ] Changing version → Update `softwareVersion`
- [ ] Getting reviews → Update `aggregateRating`
- [ ] Adding social profiles → Update `sameAs` array
- [ ] Changing domain → Update all URLs

### Monitor Weekly:
- Search Console enhancement reports
- Rich result appearance rate
- Schema error messages
- Featured snippet opportunities

## Advanced: BreadcrumbList Schema

For better navigation hierarchy:

```typescript
export function BreadcrumbSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://www.volumeshader.dev"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "GPU Benchmark",
        "item": "https://www.volumeshader.dev/gpu-test"
      }
    ]
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}
```

Add to gpu-test layout for breadcrumb rich results!