import type { Metadata } from 'next';
import Link from 'next/link';
import { BUNDLES } from '@/data/boris-v2/mock-data';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: locale === 'zh' ? 'AI Agent 工具包' : 'AI Agent Toolkits',
    description: locale === 'zh' ? '电商独立站卖家的 AI Agent 工具站' : 'AI Agent toolkits for e-commerce store owners',
  };
}

export default async function BundlesPage({ params }: Props) {
  const { locale } = await params;
  const isZh = locale === 'zh';

  return (
    <main style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
        {isZh ? 'AI Agent 工具包' : 'AI Agent Toolkits'}
      </h1>
      <p style={{ color: '#666', marginBottom: '2rem' }}>
        {isZh 
          ? '选择场景包，一键启动 AI Agent 工作流' 
          : 'Choose a toolkit to launch an AI Agent workflow with one click'}
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
        {BUNDLES.map(bundle => (
          <Link 
            key={bundle.id} 
            href={`/${locale}/bundles/${bundle.id}`}
            style={{ textDecoration: 'none', color: 'inherit' }}
          >
            <div style={{
              border: '1px solid #e5e7eb',
              borderRadius: '12px',
              padding: '1.5rem',
              background: '#fff',
              transition: 'box-shadow 0.2s',
            }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{bundle.icon}</div>
              <h2 style={{ fontSize: '1.125rem', marginBottom: '0.5rem' }}>{bundle.name}</h2>
              <p style={{ fontSize: '0.875rem', color: '#666', marginBottom: '1rem' }}>{bundle.description}</p>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                <span style={{ background: '#f3f4f6', padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem' }}>
                  {bundle.toolCount} {isZh ? '工具' : 'tools'}
                </span>
                <span style={{ background: '#dbeafe', padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem' }}>
                  {bundle.category}
                </span>
                <span style={{ background: '#fef3c7', padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem' }}>
                  {bundle.templates.length} {isZh ? '模板' : 'templates'}
                </span>
              </div>
              <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                {isZh ? '热度' : 'Popularity'}: {bundle.popularity}/100
              </div>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
