import { NextResponse } from 'next/server';
import { getExecution } from '@//data/boris-v2/mock-data';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const exec = getExecution(id);
  if (!exec) {
    return NextResponse.json({ error: 'Execution not found' }, { status: 404 });
  }
  return NextResponse.json({ execution: exec });
}
