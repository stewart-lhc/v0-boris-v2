import { NextResponse } from 'next/server'
import { readFile } from 'fs/promises'
import { join } from 'path'

export async function GET() {
  try {
    const content = await readFile(
      join(process.cwd(), 'public', 'llms.txt'),
      'utf-8'
    )

    return new NextResponse(content, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'X-Robots-Tag': 'noindex, follow',
        'Cache-Control': 'public, max-age=86400', // 24小时缓存
      },
    })
  } catch (error) {
    return new NextResponse('Landing page for LLMs', {
      status: 404,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'X-Robots-Tag': 'noindex, follow',
      },
    })
  }
}