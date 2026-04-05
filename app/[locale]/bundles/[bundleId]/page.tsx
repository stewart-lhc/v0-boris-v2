import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BUNDLES, TOOLS, TEMPLATES } from '@/data/boris-v2/mock-data';

type Props = { params: Promise<{ locale: string; bundleId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { bundleId } = await params;
  const bundle = BUNDLES.find(b => b.id === bundleId);
  if (!bundle) return { title: 'Not Found' };
  return { title: bundle.name };
}

export default async function BundleDetailPage({ params }: Props) {
  const { locale, bundleId } = await params;
  const isZh = locale === 'zh';
  const bundle = BUNDLES.find(b => b.id === bundleId);
  if (!bundle) notFound();

  const bundleTools = bundle.tools.map(tid => TOOLS.find(t => t.id === tid)).filter(Boolean);
  const bundleTemplates = bundle.templates.map(tid => TEMPLATES.find(t => t.id === tid)).filter(Boolean);

  return (
    <main style={{ padding: '2rem', maxWidth: '900px', margin: '0 auto' }}>
      <Link href={`/${locale}/bundles`} style={{ color: '#666', fontSize: '0.875rem' }}>
        ← {isZh ? '返回工具包列表' : 'Back to Toolkits'}
      </Link>

      <div style={{ marginTop: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <span style={{ fontSize: '3rem' }}>{bundle.icon}</span>
        <div>
          <h1 style={{ fontSize: '1.75rem', marginBottom: '0.25rem' }}>{bundle.name}</h1>
          <p style={{ color: '#666' }}>{bundle.description}</p>
        </div>
      </div>

      <section style={{ marginTop: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>
          {isZh ? '包含工具' : 'Included Tools'} ({bundleTools.length})
        </h2>
        <div style={{ display: 'grid', gap: '0.75rem' }}>
          {bundleTools.map(tool => tool && (
            <div key={tool.id} style={{ border: '1px solid #e5e7eb', borderRadius: '8px', padding: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                <span style={{ fontSize: '1.25rem' }}>{tool.icon}</span>
                <strong>{tool.name}</strong>
                <span style={{ fontSize: '0.75rem', color: '#666', marginLeft: 'auto' }}>{tool.estimatedDuration}</span>
              </div>
              <p style={{ fontSize: '0.875rem', color: '#666' }}>{tool.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section style={{ marginTop: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>
          {isZh ? '工作流模板' : 'Workflow Templates'} ({bundleTemplates.length})
        </h2>
        <div style={{ display: 'grid', gap: '0.75rem' }}>
          {bundleTemplates.map(template => template && (
            <div key={template.id} style={{ border: '1px solid #e5e7eb', borderRadius: '8px', padding: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                <div>
                  <strong>{template.name}</strong>
                  <p style={{ fontSize: '0.875rem', color: '#666', marginTop: '0.25rem' }}>{template.description}</p>
                </div>
                <Link
                  href={`/${locale}/execute/${template.id}`}
                  style={{
                    background: '#2563eb',
                    color: '#fff',
                    padding: '0.5rem 1rem',
                    borderRadius: '6px',
                    fontSize: '0.875rem',
                    textDecoration: 'none',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {isZh ? '启动执行' : 'Run'}
                </Link>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                <span style={{ background: '#f3f4f6', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem' }}>
                  {template.steps.length} {isZh ? '步' : 'steps'}
                </span>
                <span style={{ background: template.difficulty === 'easy' ? '#d1fae5' : template.difficulty === 'medium' ? '#fef3c7' : '#fee2e2', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem' }}>
                  {template.difficulty}
                </span>
                <span style={{ background: '#f3f4f6', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem' }}>
                  ${template.price}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
