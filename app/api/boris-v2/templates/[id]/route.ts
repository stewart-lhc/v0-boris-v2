import { NextResponse } from 'next/server';
import { TEMPLATES, TOOLS } from '@//data/boris-v2/mock-data';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const template = TEMPLATES.find(t => t.id === id);
  if (!template) {
    return NextResponse.json({ error: 'Template not found' }, { status: 404 });
  }
  const enriched = {
    ...template,
    stepDetails: template.steps.map(s => ({
      ...s,
      tool: TOOLS.find(t => t.id === s.toolId),
    })),
  };
  return NextResponse.json({ template: enriched });
}
