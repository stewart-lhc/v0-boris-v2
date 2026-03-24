# Contributing Blog Posts

Thank you for contributing to the volumeshader.dev blog! This guide explains how to submit new articles via GitHub Pull Request.

## Prerequisites

- A GitHub account
- Basic knowledge of Git and Markdown

## Step 1: Fork the Repository

Fork the repository to your GitHub account:
```
https://github.com/stewart-lhc/v0-volume-shader-clone
```

## Step 2: Clone Your Fork

```bash
git clone https://github.com/YOUR_USERNAME/v0-volume-shader-clone.git
cd v0-volume-shader-clone
```

## Step 3: Create a New Branch

Create a new branch for your article:

```bash
git checkout -b blog/your-article-title
```

## Step 4: Create Your Blog Post

Create a new Markdown file in the `content/blog/` directory:

```bash
touch content/blog/your-article-slug.md
```

### Frontmatter (Required)

Every blog post must include frontmatter at the top:

```markdown
---
title: "Your Article Title"
description: "A brief description of your article (150-160 characters recommended for SEO)"
slug: "your-article-slug"
author: "Your Name"
date: "2026-03-25"
tags: ["Tag1", "Tag2", "Tag3"]
featured: false
---

# Your Article Title

Your content here...
```

### Frontmatter Fields

| Field | Required | Description |
|-------|----------|-------------|
| `title` | Yes | The article title |
| `description` | Yes | Brief description for SEO and previews |
| `slug` | Yes | URL-friendly identifier (matches filename) |
| `author` | Yes | Author name |
| `date` | Yes | Publication date (YYYY-MM-DD format) |
| `tags` | Yes | Array of topic tags |
| `featured` | No | Set to `true` to feature on homepage |

### Content Guidelines

1. **Length**: Aim for 1,500-3,000 words
2. **Structure**: Use H2 and H3 headings to organize content
3. **Code blocks**: Use fenced code blocks with language identifier
4. **Images**: Use relative paths from the article directory
5. **Links**: Use descriptive link text

### Example Article Structure

```markdown
---
title: "How to Optimize Your GPU for Machine Learning"
description: "Learn the best settings and techniques to maximize your GPU performance for ML workloads."
slug: "gpu-optimization-machine-learning"
author: "Aravind"
date: "2026-03-25"
tags: ["GPU", "Machine Learning", "Optimization", "Performance"]
featured: false
---

# How to Optimize Your GPU for Machine Learning

Introduction paragraph...

## Section 1: Driver Optimization

Content...

### Subsection 1.1: Driver Version Considerations

More detailed content...

## Section 2: Memory Management

Content...

## Section 3: Power and Thermal Settings

Content...

## Conclusion

Summary...
```

## Step 5: Commit and Push

```bash
git add content/blog/your-article-slug.md
git commit -m "Add blog post: your article title"
git push origin blog/your-article-title
```

## Step 6: Create a Pull Request

1. Go to the original repository: https://github.com/stewart-lhc/v0-volume-shader-clone
2. Click "Compare & pull request"
3. Fill in the PR template:
   - **Title**: `Blog: Your Article Title`
   - **Description**: Brief summary of the article
   - **Labels**: Select `blog` label if available
4. Click "Create pull request"

## PR Review Process

1. The team will review your article within 48 hours
2. You may receive feedback or requested changes
3. Once approved, your article will be merged and published

## Writing Tips

- Write for a technical audience with varying experience levels
- Include practical examples and code snippets where relevant
- Use clear, concise language
- Break up long sections with subheadings
- Include relevant keywords naturally for SEO

## Need Help?

If you have questions about contributing, reach out to the team via the project channel.
