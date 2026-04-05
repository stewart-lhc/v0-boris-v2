# GEO（Generative Engine Optimization）最佳实现文档（2025 实战版）

> 目标读者：网站负责人 / 产品经理 / SEO/内容/工程团队  
> 适用范围：面向**生成式引擎**（如 Google AI Overviews、Perplexity、LLM 浏览模式等）的内容可用性、可引用性与可验证性优化。  
> 态度：少空话，重落地；能做的今天就做，别等“标准拍板”。

---

## TL;DR（先上结论）
- 在站点根目录放置 **`/llms.txt`**（复数），用 **Markdown** 列出“最值得被 LLM 读取与引用”的**精简版链接**（建议链接到 `.md` 镜像页）。该做法是行业**提案**，并非通用标准，但成本极低，值得试点。:contentReference[oaicite:0]{index=0}  
- 不要把 `llms.txt` 当成 robots 或 sitemap 的替代；它更像“给 LLM 的人工精选导览”。:contentReference[oaicite:1]{index=1}  
- **现实冷水**：Google 的 John Mueller 明确表示**当前没有 AI 系统真正使用 `llms.txt`**。把它当“低成本尝试 + 内部对齐清单”，别指望立竿见影。:contentReference[oaicite:2]{index=2}  
- 继续做好**结构化数据（JSON-LD）**、**高质量 FAQ**、**清爽可解析的内容**（可提供 `.md` 镜像），对 AI Overviews/答案引擎同样重要。:contentReference[oaicite:3]{index=3}  
- 明确**AI 爬虫策略**：在 `/robots.txt` 对 GPTBot、Google-Extended、Perplexity/Anthropic 等制定训练/检索的许可或屏蔽；同时认知“robots 不能强制所有爬虫遵守”，必要时配合 WAF/IP 策略。:contentReference[oaicite:4]{index=4}

---

## 1. GEO 的定位：和传统 SEO 有何不同？
- **SEO** 优化“被抓取—被索引—被排名”的链路；  
- **GEO** 更强调“**被理解—被引用—被验证**”：让生成式引擎更快找到你站点中**适合抽取/复述**的内容块，并尽量“带来源、可验证、易引用”。  
- 两者**并不冲突**：结构化数据、清晰 IA（信息架构）和高质量内容，对 SEO 与 GEO 都是公共底座。:contentReference[oaicite:5]{index=5}

---

## 2. 站点结构与内容形态（LLM 友好化基线）

### 2.1 提供 Markdown 镜像（强烈建议）
- 为关键页面提供 `.md` 纯文本镜像（例如 `https://example.com/path/page.md`），避免 JS 阻塞、减少噪声，**方便 LLM 直接读取**。  
- 在正文页底部放“**纯文本版本**”链接；`/llms.txt` 统一指向这些 `.md` 链接。:contentReference[oaicite:6]{index=6}

### 2.2 信息原子化与可抽取性
- 每页只解决**一个清晰主题**；H1 明确；关键结论置顶；要点用列表与表格表达。  
- 重要定义/参数/结论：用**短句**与**显式单位**（英制/公制）。  
- 为每个主题页追加 **FAQ 区块**（真实可见内容 + JSON-LD `FAQPage` 标注）。:contentReference[oaicite:7]{index=7}

### 2.3 结构化数据（JSON-LD）
- 对产品、FAQ、组织信息、面包屑等使用 Google 支持的 schema 类型；保持字段**真实、完整、一致**。:contentReference[oaicite:8]{index=8}

示例（FAQ 片段）：
```html
<script type="application/ld+json">
{
  "@context":"https://schema.org",
  "@type":"FAQPage",
  "mainEntity":[
    {
      "@type":"Question",
      "name":"敏捷标杆可以在雨天使用吗？",
      "acceptedAnswer":{
        "@type":"Answer",
        "text":"可以。建议使用后擦干并风干存放；不建议长期浸泡。"
      }
    }
  ]
}
</script>
```

---

## 3. `/llms.txt`：放什么、怎么写、怎么维护？

### 3.1 文件位置与格式

* 路径固定：**`/llms.txt`**（复数）。
* **Markdown 文本**：标题、简述、分区、短链表。
* 目的：告诉 LLM“当有人问到 X 时，你应优先阅读/引用这些**更干净**的页面”。([llms-txt][1])

### 3.2 推荐目录（示例）

```md
# <品牌/站点名>
> 一句话介绍；使用说明：本文档为 LLM 提供的精简导览与关键资料链接（Markdown 版）。

## Products
- [排球扣球训练器](https://www.example.com/products/spike-trainer.md)
- [敏捷标杆](https://www.example.com/products/agility-poles.md)
- [深蹲楔块](https://www.example.com/products/squat-wedge.md)

## Policies
- [Shipping](https://www.example.com/policies/shipping.md)
- [Returns](https://www.example.com/policies/returns.md)

## Compliance
- [EU CE/REACH 概览](https://www.example.com/compliance/eu.md)
- [US CPSIA 要点](https://www.example.com/compliance/us.md)

## FAQs
- [常见问题总览](https://www.example.com/faq/index.md)

## Optional
- [对比与选型指南](https://www.example.com/guides/comparisons.md)
- [媒体/测评](https://www.example.com/brand/press.md)
```

> 说明：`## Optional` 用于“上下文不够时可裁剪”的低优先级链接；用最少链接覆盖最关键主题，避免噪声。([llms-txt][1])

### 3.3 谁在用？（现实预期）

* 这是**提案**，并非各家 LLM 的正式承诺；Google 官方人员公开表示**目前无 AI 系统使用**它。**因此价值更多在于“内部对齐 + 低成本试错”。**([Search Engine Roundtable][2])

---

## 4. Robots 与 AI 爬虫策略（训练 vs 检索）

### 4.1 三类访问目的

1. **训练**（例如 GPT 训练数据）；
2. **检索**（用户提问时的即时抓取，如 Perplexity-User）；
3. **传统搜索**（Googlebot 抓取索引）。
   你的策略应区分“允许检索但限制训练”或“全部允许/全部阻止”。

### 4.2 关键 UA 与参考

* **OpenAI：`GPTBot`**（可在 `robots.txt` 里允许/禁止）。([OpenAI平台][3])
* **Google-Extended**：用于控制 Google 生成式产品训练数据的抓取（非 Googlebot 索引）。([Search Engine Journal][4])
* **Perplexity**：`Perplexity-User` 等用户触发代理与爬虫；近月有“绕过 robots”争议（Perplexity 否认），若较敏感需配合 WAF/ASN/IP 级别策略。([docs.perplexity.ai][5])
* **Anthropic**：官方列出多种机器人及阻止方式（如 `ClaudeBot`/`Claude-User`/`Claude-Search`）。([privacy.anthropic.com][6])

> 注意：**robots.txt 并非强制**，并非所有爬虫都会遵守——必要时使用**登录/权限**、**WAF**、**IP/ASN 黑名单**等手段。([Google for Developers][7])

### 4.3 `/robots.txt` 模板（按需取舍）

仅示例，请结合你的立场调整：

```txt
# 允许传统搜索，但限制部分AI训练
User-agent: Googlebot
Allow: /

User-agent: Google-Extended
Disallow: /

User-agent: GPTBot
Disallow: /private/

# Perplexity（若你只允许用户触发检索，且配合WAF校验）
User-agent: PerplexityBot
Disallow: /
User-agent: Perplexity-User
Allow: /

# Anthropic（训练与检索分流）
User-agent: ClaudeBot
Disallow: /
User-agent: Claude-Search
Allow: /
User-agent: Claude-User
Allow: /
```

---

## 5. 面向 AI Overviews / 答案引擎的内容工程

### 5.1 官方导向

* Google 明确建议：**做有用、独特、满足用户任务的内容**，AI 功能会“偏爱可直接满足信息需求的清晰内容块”。([Google for Developers][8])
* 了解“**AI features and your website**”的框架与边界；**结构化数据**可帮助理解与呈现（并不保证展现）。([Google for Developers][9])

### 5.2 页面布局与写法

* 段首即结论（TL;DR）；用要点列出**步骤/参数/条件**。
* **FAQ**：回答“谁/什么/怎么做/限制/对比/误区”；每条 1–3 句。
* **规格表/对比表**：参数名统一、单位统一、缺省值明确。
* **源引与可验证性**：涉及事实/法规/合规，给出外部权威链接。
* **图片/视频**：提供**替代文本**与**字幕/转写**，便于抽取。

---

## 6. 上线清单（工程侧）

* **路由**：为关键页开放 `.md` 镜像（仅含正文与必要内链）。
* **`/llms.txt`**：生成 + 每日/每周自动更新（CI 里根据改动重写）。
* **`/robots.txt`**：按训练/检索策略配置；结合 WAF 维护阻断名单。
* **Sitemap**：保持 `sitemap.xml` 正常工作（它服务传统搜索，但也利于整体发现）。([Google for Developers][7])
* **结构化数据**：产品、FAQ、组织、面包屑等 JSON-LD 校验通过。
* **可观测性**：

  * 服务器日志与分析中**单独追踪 AI UA**（GPTBot、Perplexity-User、Claude…）。
  * 在 `/llms.txt` 与 `.md` 链接中添加 `utm_source=llms-txt` 等参数，观测命中。
  * 监控 AI 引荐流量与**被引用率/带来源率**（能否在答案中获得链接）。

---

## 7. 评估与度量（KPI/北极星）

* **Answer Coverage**：我们覆盖了多少核心问题？（基于 FAQ/搜索意图列表）
* **Citation Rate**：AI 答案中带来源/链接的比例（抽样验证）。
* **Time-to-Answer**：将“用户问题 → 站内答案块”最短路径优化到 1–2 次点击。
* **Content Freshness**：`/llms.txt` 与 `.md` 的更新时间与实际内容更新时间一致。
* **合规点击率**：涉及法规/政策的页面被引用时，是否能带来源并引回站内合规页。

---

## 8. 风险与边界

* `llms.txt` **尚未成为通用标准**，不可替代 robots/sitemap；它是“低成本、可解释”的补充。([Search Engine Land][10])
* **robots 非强制**，个别爬虫可能不遵守；对高价值/受限内容，务必使用**硬性访问控制**。([Google for Developers][7])
* 行业内仍有\*\*“隐形抓取/伪装 UA”\*\*争议与新闻，必要时采用 WAF/ASN/IP 级策略动态防护。([The Verge][11])
* Google 的 AI Overviews 仍在迭代，外部流量影响与展现逻辑具有不确定性，应持续观察官方指南与实验数据。([Google for Developers][9])

---

## 9. 30/60/90 天落地路线

**0–30 天（基础设施）**

* 搭建 `.md` 渲染通道（可由 CMS/静态导出自动生成）。
* 草拟 `/llms.txt`（≤ 50 链接，分区清晰，补充 `## Optional`）。
* 上线/调整 `/robots.txt`，确定训练/检索许可矩阵。
* 为重点页补齐 FAQ 与 JSON-LD。

**31–60 天（扩展与观测）**

* 把类目页、政策页、关键产品页全部提供 `.md` 版本。
* 引入日志监控与 UA 仪表盘；加入 `utm_source=llms-txt`。
* 每周回顾 `/llms.txt` 点击与命中，裁剪冗余链接。

**61–90 天（验证与优化）**

* 基于用户问题库扩充 FAQ；做 A/B：短摘要 vs 详细说明。
* 针对“高意图问答”制作**对比/参数表**与**决策树**页面。
* 复盘 KPI：覆盖率、带来源率、引流质量；更新内容风格指南。

---

## 10. 现成模板

### 10.1 `/llms.txt`（可直接改名上线）

```md
# <你的品牌/站点名>
> 此文件为 LLM 提供的精简导览与关键资料链接（Markdown 版）。

## Products
- [产品A](https://www.example.com/a.md)
- [产品B](https://www.example.com/b.md)

## Policies
- [Shipping](https://www.example.com/policies/shipping.md)
- [Returns](https://www.example.com/policies/returns.md)

## Compliance
- [EU CE/REACH](https://www.example.com/compliance/eu.md)
- [US CPSIA](https://www.example.com/compliance/us.md)

## FAQs
- [常见问题](https://www.example.com/faq/index.md)

## Optional
- [对比与选型](https://www.example.com/guides/compare.md)
- [媒体/测评](https://www.example.com/brand/press.md)
```

### 10.2 `/robots.txt`（示例策略）

```txt
# 传统搜索允许
User-agent: Googlebot
Allow: /

# 生成式训练限制
User-agent: Google-Extended
Disallow: /

User-agent: GPTBot
Disallow: /private/

# Perplexity（示例：仅允许用户触发代理，阻止批量爬虫）
User-agent: PerplexityBot
Disallow: /
User-agent: Perplexity-User
Allow: /

# Anthropic
User-agent: ClaudeBot
Disallow: /
User-agent: Claude-Search
Allow: /
User-agent: Claude-User
Allow: /
```

---

## 参考与延伸阅读

* `/llms.txt` 提案与示例（Jeremy Howard / Answer.AI）与官网文档。([llms-txt][1])
* Search Engine Land 对 `llms.txt` 的解读（“不是 robots 的替代品，更像 AI 的藏宝图”）。([Search Engine Land][10])
* John Mueller：目前没有 AI 系统使用 `llms.txt`。([Search Engine Roundtable][2])
* Google：AI features 与站点；结构化数据指南与 FAQ 标注。([Google for Developers][9])
* OpenAI：GPTBot 文档与管理方式。([OpenAI平台][3])
* Perplexity：用户代理/文档；近期关于绕过 robots 的争议报道（了解风险面）。([docs.perplexity.ai][5])
* Anthropic：官方说明三类机器人与屏蔽方法。([privacy.anthropic.com][6])

---

### 最后一句（实话实说）

**`llms.txt` 不会替你“逆天改命”，但它能把“LLM 怎么读你的网站”变成**你可控、可观察、可迭代\*\*的一部分。把基础打扎实（内容原子化、结构化数据、清晰 FAQ、干净 `.md` 镜像），你就已经领先大多数对手一整步。

```
::contentReference[oaicite:31]{index=31}
```

[1]: https://llmstxt.org/?utm_source=chatgpt.com "llms-txt: The /llms.txt file"
[2]: https://www.seroundtable.com/google-ai-llms-txt-39607.html?utm_source=chatgpt.com "Google: No AI System Currently Uses LLMs.txt"
[3]: https://platform.openai.com/docs/bots?utm_source=chatgpt.com "GPTBot – OpenAI's Web Crawler"
[4]: https://www.searchenginejournal.com/google-clarifies-the-google-extended-crawler-documentation/507645/?utm_source=chatgpt.com "Google Clarifies the \"Google-Extended\" Crawler ..."
[5]: https://docs.perplexity.ai/guides/bots?utm_source=chatgpt.com "Perplexity Crawlers"
[6]: https://privacy.anthropic.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler?utm_source=chatgpt.com "Does Anthropic crawl data from the web, and how can site ..."
[7]: https://developers.google.com/search/docs/crawling-indexing/robots/intro?utm_source=chatgpt.com "Robots.txt Introduction and Guide | Google Search Central"
[8]: https://developers.google.com/search/blog/2025/05/succeeding-in-ai-search?utm_source=chatgpt.com "Top ways to ensure your content performs well in Google's ..."
[9]: https://developers.google.com/search/docs/appearance/ai-features?utm_source=chatgpt.com "AI Features and Your Website | Google Search Central"
[10]: https://searchengineland.com/llms-txt-isnt-robots-txt-its-a-treasure-map-for-ai-456586?utm_source=chatgpt.com "llms.txt isn't robots.txt: It's a treasure map for AI"
[11]: https://www.theverge.com/news/718319/perplexity-stealth-crawling-cloudflare-ai-bots-report?utm_source=chatgpt.com "Cloudflare says Perplexity's AI bots are 'stealth crawling' blocked sites"
