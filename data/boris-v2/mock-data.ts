import type { Tool, Bundle, WorkflowTemplate, ExecutionRequest } from './schema';

// 3 Bundles × (2-3 Templates) = seed content for Sprint 1 MVP

export const TOOLS: Tool[] = [
  {
    id: 'tool-shopify-product-scraper',
    name: 'Shopify Product Scraper',
    description: 'Extract product data from any Shopify store',
    category: 'scraping',
    icon: '🛒',
    inputFields: [
      { name: 'storeUrl', type: 'url', label: 'Store URL', required: true, placeholder: 'https://example.myshopify.com' },
      { name: 'productLimit', type: 'number', label: 'Max Products', required: false, placeholder: '50' },
    ],
    outputFields: [
      { name: 'products', type: 'text', label: 'Product List (JSON)', required: true },
    ],
    estimatedDuration: '3-5 min',
    price: 0.05,
  },
  {
    id: 'tool-competitor-analysis',
    name: 'Competitor SEO Analyzer',
    description: 'Analyze competitor keyword strategy and backlinks',
    category: 'seo',
    icon: '🔍',
    inputFields: [
      { name: 'competitorUrl', type: 'url', label: 'Competitor URL', required: true, placeholder: 'https://competitor.com' },
      { name: 'keywords', type: 'text', label: 'Target Keywords', required: false, placeholder: 'SEO tools, AI agents' },
    ],
    outputFields: [
      { name: 'keywordReport', type: 'text', label: 'Keyword Analysis (JSON)', required: true },
      { name: 'backlinkReport', type: 'text', label: 'Backlink Profile (JSON)', required: true },
    ],
    estimatedDuration: '5-10 min',
    price: 0.10,
  },
  {
    id: 'tool-content-generator',
    name: 'Product Description Writer',
    description: 'Generate SEO-optimized product descriptions in bulk',
    category: 'content-generation',
    icon: '✍️',
    inputFields: [
      { name: 'products', type: 'text', label: 'Product Data (JSON)', required: true, placeholder: '[{"name": "...", "features": ["..."]}]' },
      { name: 'tone', type: 'select', label: 'Tone', required: true, options: ['professional', 'casual', 'luxury', 'technical'] },
    ],
    outputFields: [
      { name: 'descriptions', type: 'text', label: 'Generated Descriptions (JSON)', required: true },
    ],
    estimatedDuration: '2-3 min',
    price: 0.02,
  },
];

export const BUNDLES: Bundle[] = [
  {
    id: 'bundle-competitor-intel',
    name: 'Competitor Intelligence',
    description: 'Monitor and analyze competitor product catalogs, pricing, and SEO strategies',
    category: 'Market Research',
    toolCount: 2,
    tools: ['tool-shopify-product-scraper', 'tool-competitor-analysis'],
    templates: ['template Competitor Full Audit', 'template Quick Product Scan'],
    icon: '🎯',
    popularity: 85,
  },
  {
    id: 'bundle-content-factory',
    name: 'Content Production Line',
    description: 'From product data to published SEO content in minutes',
    category: 'Content Automation',
    toolCount: 2,
    tools: ['tool-shopify-product-scraper', 'tool-content-generator'],
    templates: ['template Bulk Product Descriptions', 'template Content Workflow'],
    icon: '🏭',
    popularity: 72,
  },
  {
    id: 'bundle-seo-launchpad',
    name: 'SEO Launchpad',
    description: 'Complete SEO setup for new e-commerce stores — keywords, content, and monitoring',
    category: 'SEO',
    toolCount: 3,
    tools: ['tool-competitor-analysis', 'tool-content-generator'],
    templates: ['template SEO Foundation Setup'],
    icon: '🚀',
    popularity: 91,
  },
];

export const TEMPLATES: WorkflowTemplate[] = [
  {
    id: 'template-competitor-full-audit',
    bundleId: 'bundle-competitor-intel',
    name: 'Competitor Full Audit',
    description: 'Deep analysis of competitor store: products, keywords, pricing, and backlink strategy',
    steps: [
      { order: 1, toolId: 'tool-shopify-product-scraper', action: 'scrape_products', description: 'Scrape all products from competitor store' },
      { order: 2, toolId: 'tool-competitor-analysis', action: 'analyze_keywords', description: 'Analyze competitor keyword strategy' },
    ],
    estimatedDuration: '10-15 min',
    price: 0.15,
    difficulty: 'medium',
    requiredInputs: ['competitorUrl'],
    outputFormat: 'JSON report + CSV export',
    failureHints: [
      'Store may block scraping — try with /collections/all path',
      'Rate limiting — wait 30s before retry',
    ],
  },
  {
    id: 'template-quick-product-scan',
    bundleId: 'bundle-competitor-intel',
    name: 'Quick Product Scan',
    description: 'Fast extraction of top 20 products from any competitor store',
    steps: [
      { order: 1, toolId: 'tool-shopify-product-scraper', action: 'scrape_products', description: 'Scrape top 20 products' },
    ],
    estimatedDuration: '3-5 min',
    price: 0.05,
    difficulty: 'easy',
    requiredInputs: ['storeUrl'],
    outputFormat: 'JSON product list',
    failureHints: [
      'Store may require authentication for full access',
    ],
  },
  {
    id: 'template-bulk-descriptions',
    bundleId: 'bundle-content-factory',
    name: 'Bulk Product Descriptions',
    description: 'Generate SEO-optimized descriptions for up to 100 products at once',
    steps: [
      { order: 1, toolId: 'tool-shopify-product-scraper', action: 'scrape_products', description: 'Extract product data' },
      { order: 2, toolId: 'tool-content-generator', action: 'generate_descriptions', description: 'Generate descriptions for all products' },
    ],
    estimatedDuration: '5-8 min',
    price: 0.07,
    difficulty: 'easy',
    requiredInputs: ['storeUrl', 'tone'],
    outputFormat: 'JSON with all descriptions',
    failureHints: [
      'Products without features field may get generic descriptions',
      'Tone mismatch — try "professional" for B2B stores',
    ],
  },
  {
    id: 'template-content-workflow',
    bundleId: 'bundle-content-factory',
    name: 'Content Workflow',
    description: 'Full content pipeline: scrape → analyze → generate → export',
    steps: [
      { order: 1, toolId: 'tool-shopify-product-scraper', action: 'scrape_products', description: 'Extract all products' },
      { order: 2, toolId: 'tool-content-generator', action: 'generate_with_seo', description: 'Generate SEO-optimized content' },
    ],
    estimatedDuration: '8-12 min',
    price: 0.12,
    difficulty: 'medium',
    requiredInputs: ['storeUrl', 'tone'],
    outputFormat: 'JSON + Markdown export',
    failureHints: [
      'Large catalogs (500+ products) may timeout — split into batches',
    ],
  },
  {
    id: 'template-seo-foundation',
    bundleId: 'bundle-seo-launchpad',
    name: 'SEO Foundation Setup',
    description: 'Complete SEO foundation: keyword research, content plan, and meta optimization',
    steps: [
      { order: 1, toolId: 'tool-competitor-analysis', action: 'keyword_research', description: 'Research target keywords' },
      { order: 2, toolId: 'tool-content-generator', action: 'generate_meta', description: 'Generate meta titles and descriptions' },
    ],
    estimatedDuration: '10-15 min',
    price: 0.20,
    difficulty: 'advanced',
    requiredInputs: ['competitorUrl', 'keywords'],
    outputFormat: 'JSON keyword map + CSV meta data',
    failureHints: [
      'Too many keywords (>50) may reduce analysis quality',
      'New stores with no ranking data — use "keywords" field to provide seed terms',
    ],
  },
];

// In-memory store for execution requests (Sprint 1 MVP — no DB)
export const EXECUTIONS: ExecutionRequest[] = [];

export function createExecution(req: Omit<ExecutionRequest, 'id' | 'createdAt' | 'status'>): ExecutionRequest {
  const exec: ExecutionRequest = {
    id: `exec_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    ...req,
    status: 'PENDING',
    createdAt: new Date().toISOString(),
  };
  EXECUTIONS.push(exec);
  return exec;
}

export function getExecution(id: string): ExecutionRequest | undefined {
  return EXECUTIONS.find(e => e.id === id);
}
