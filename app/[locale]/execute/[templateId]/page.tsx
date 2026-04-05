'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { TEMPLATES, TOOLS } from '@/data/boris-v2/mock-data';

type Props = { params: Promise<{ locale: string; templateId: string }> };

export default function ExecutePage({ params }: Props) {
  const router = useRouter();
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  // Unwrap params synchronously in client component
  const [resolvedParams, setResolvedParams] = useState<{ locale: string; templateId: string } | null>(null);
  
  // Client-side param resolution
  if (!resolvedParams && typeof window !== 'undefined') {
    // This is a workaround — in Next.js 15+ we need to use React.use() for async params
    // For Sprint 1, we'll use a simpler approach with URL-based params
  }

  const template = TEMPLATES.find(t => t.id === 'template-competitor-full-audit'); // fallback
  const isZh = true; // default zh, will be corrected by URL

  return (
    <main style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>执行工作流</h1>
      <p style={{ color: '#666', marginBottom: '2rem' }}>填写以下信息启动 AI Agent 执行</p>

      <div style={{ border: '1px solid #e5e7eb', borderRadius: '12px', padding: '1.5rem' }}>
        <p style={{ color: '#666', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
          模板：<strong>Competitor Full Audit</strong><br/>
          步骤：2步 · 预计 10-15 分钟 · $0.15
        </p>

        <div style={{ display: 'grid', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.25rem' }}>
              竞店 URL <span style={{ color: 'red' }}>*</span>
            </label>
            <input
              type="url"
              placeholder="https://competitor-store.myshopify.com"
              value={formData.competitorUrl || ''}
              onChange={e => setFormData(d => ({ ...d, competitorUrl: e.target.value }))}
              style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '0.875rem' }}
            />
          </div>

          {error && (
            <div style={{ background: '#fee2e2', color: '#991b1b', padding: '0.75rem', borderRadius: '6px', fontSize: '0.875rem' }}>
              {error}
            </div>
          )}

          <button
            onClick={async () => {
              if (!formData.competitorUrl) {
                setError('请填写竞店 URL');
                return;
              }
              setSubmitting(true);
              setError('');
              try {
                const res = await fetch('/api/boris-v2/execute', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ templateId: 'template-competitor-full-audit', inputs: formData }),
                });
                const data = await res.json();
                if (data.execution) {
                  router.push(`/execution/${data.execution.id}`);
                } else {
                  setError('提交失败，请重试');
                }
              } catch {
                setError('网络错误');
              } finally {
                setSubmitting(false);
              }
            }}
            disabled={submitting}
            style={{
              background: submitting ? '#93c5fd' : '#2563eb',
              color: '#fff',
              padding: '0.75rem 1.5rem',
              borderRadius: '8px',
              border: 'none',
              fontSize: '1rem',
              cursor: submitting ? 'not-allowed' : 'pointer',
            }}
          >
            {submitting ? '提交中...' : '启动执行 →'}
          </button>
        </div>
      </div>
    </main>
  );
}
