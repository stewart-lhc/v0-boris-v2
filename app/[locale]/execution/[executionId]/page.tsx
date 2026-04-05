'use client';

import { useEffect, useState } from 'react';
import type { ExecutionRequest } from '@/data/boris-v2/mock-data';

type Props = { params: Promise<{ locale: string; executionId: string }> };

const STATUS_CONFIG = {
  PENDING: { color: '#f59e0b', label: '等待中', icon: '⏳' },
  RUNNING: { color: '#3b82f6', label: '执行中', icon: '🔄' },
  COMPLETED: { color: '#10b981', label: '已完成', icon: '✅' },
  FAILED: { color: '#ef4444', label: '失败', icon: '❌' },
};

export default function ExecutionStatusPage({ params }: Props) {
  const [execution, setExecution] = useState<ExecutionRequest | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    params.then(({ executionId }) => {
      fetch(`/api/boris-v2/execution/${executionId}`)
        .then(r => r.json())
        .then(d => { setExecution(d.execution); setLoading(false); })
        .catch(() => setLoading(false));
    });
  }, [params]);

  if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>加载中...</div>;
  if (!execution) return <div style={{ padding: '2rem', textAlign: 'center' }}>未找到执行记录</div>;

  const statusCfg = STATUS_CONFIG[execution.status as keyof typeof STATUS_CONFIG];

  return (
    <main style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>执行状态</h1>

      <div style={{ border: '1px solid #e5e7eb', borderRadius: '12px', padding: '1.5rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
          <span style={{ fontSize: '1.5rem' }}>{statusCfg.icon}</span>
          <span style={{ color: statusCfg.color, fontWeight: 600, fontSize: '1.125rem' }}>{statusCfg.label}</span>
        </div>

        <div style={{ fontSize: '0.875rem', color: '#666', display: 'grid', gap: '0.5rem' }}>
          <div>执行ID：<code style={{ background: '#f3f4f6', padding: '0.1rem 0.3rem', borderRadius: '3px' }}>{execution.id}</code></div>
          <div>创建时间：{new Date(execution.createdAt).toLocaleString('zh-CN')}</div>
          {execution.completedAt && <div>完成时间：{new Date(execution.completedAt).toLocaleString('zh-CN')}</div>}
        </div>
      </div>

      {execution.status === 'COMPLETED' && execution.resultSummary && (
        <div style={{ border: '1px solid #d1fae5', background: '#f0fdf4', borderRadius: '12px', padding: '1.5rem' }}>
          <h2 style={{ fontSize: '1rem', marginBottom: '0.75rem' }}>结果摘要</h2>
          <p style={{ fontSize: '0.875rem', color: '#166534', whiteSpace: 'pre-wrap' }}>{execution.resultSummary}</p>
          {execution.resultUrl && (
            <a href={execution.resultUrl} style={{ color: '#2563eb', fontSize: '0.875rem' }}>查看完整结果 →</a>
          )}
        </div>
      )}

      {execution.status === 'FAILED' && execution.errorMessage && (
        <div style={{ border: '1px solid #fee2e2', background: '#fef2f2', borderRadius: '12px', padding: '1.5rem' }}>
          <h2 style={{ fontSize: '1rem', marginBottom: '0.75rem' }}>错误信息</h2>
          <p style={{ fontSize: '0.875rem', color: '#991b1b' }}>{execution.errorMessage}</p>
        </div>
      )}
    </main>
  );
}
