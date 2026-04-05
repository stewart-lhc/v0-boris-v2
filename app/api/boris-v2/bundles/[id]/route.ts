import { NextResponse } from 'next/server';
import { BUNDLES, TOOLS, TEMPLATES } from '@//data/boris-v2/mock-data';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const bundle = BUNDLES.find(b => b.id === id);
  if (!bundle) {
    return NextResponse.json({ error: 'Bundle not found' }, { status: 404 });
  }
  const enriched = {
    ...bundle,
    toolDetails: bundle.tools.map(tid => TOOLS.find(t => t.id === tid)).filter(Boolean),
    templateDetails: bundle.templates.map(tid => TEMPLATES.find(t => t.id === tid)).filter(Boolean),
  };
  return NextResponse.json({ bundle: enriched });
}
