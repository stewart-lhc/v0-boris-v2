import { NextResponse } from 'next/server';
import { TEMPLATES } from '@/data/boris-v2/mock-data';

export async function GET() {
  return NextResponse.json({ templates: TEMPLATES });
}
