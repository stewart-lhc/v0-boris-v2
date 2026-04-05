import { NextResponse } from 'next/server';
import { BUNDLES, TOOLS, TEMPLATES } from '@//data/boris-v2/mock-data';

export async function GET() {
  // Enrich bundles with tool/template details
  const bundles = BUNDLES.map(b => ({
    ...b,
    toolDetails: b.tools.map(tid => TOOLS.find(t => t.id === tid)).filter(Boolean),
    templateDetails: b.templates.map(tid => TEMPLATES.find(t => t.id === tid)).filter(Boolean),
  }));
  return NextResponse.json({ bundles });
}
