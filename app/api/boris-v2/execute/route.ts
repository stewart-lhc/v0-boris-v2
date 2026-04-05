import { NextResponse } from 'next/server';
import { createExecution, TEMPLATES } from '@//data/boris-v2/mock-data';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { templateId, inputs } = body;

    const template = TEMPLATES.find(t => t.id === templateId);
    if (!template) {
      return NextResponse.json({ error: 'Template not found' }, { status: 404 });
    }

    const exec = createExecution({
      templateId,
      bundleId: template.bundleId,
      inputs: inputs || {},
    });

    return NextResponse.json({ execution: exec }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
