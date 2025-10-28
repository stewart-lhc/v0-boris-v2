import { NextResponse } from 'next/server'
import type { Prisma } from '@prisma/client'
import prisma from '@/lib/db/prisma'

export const dynamic = 'force-dynamic'

type JsonValue = Prisma.JsonValue

type TfStop = { value: number; color: string; alpha: number }

type NormalizedTransfer = {
  id: string
  name: string
  stops: TfStop[]
  createdAt: string
}

const toNumberVector = (value: JsonValue | null): [number, number, number] | undefined => {
  if (Array.isArray(value) && value.length >= 3) {
    const numbers = value.slice(0, 3).map(Number)
    if (numbers.every(Number.isFinite)) {
      return [numbers[0], numbers[1], numbers[2]] as [number, number, number]
    }
  }
  return undefined
}

const normalizeStops = (stops: JsonValue | null): TfStop[] => {
  if (!Array.isArray(stops)) return []
  return stops
    .map((stop): TfStop | null => {
      if (stop && typeof stop === 'object') {
        const record = stop as Record<string, unknown>
        const value = Number(record.value)
        const alpha = Number(record.alpha)
        const color = typeof record.color === 'string' ? record.color : undefined
        if (Number.isFinite(value) && Number.isFinite(alpha) && color) {
          return { value, alpha, color }
        }
      }
      return null
    })
    .filter((stop): stop is TfStop => stop !== null)
}

const normalizeTransferFunction = (
  tf: { id: string; name: string; stops: JsonValue | null; createdAt: Date } | undefined
): NormalizedTransfer | null => {
  if (!tf) return null
  return {
    id: tf.id,
    name: tf.name,
    stops: normalizeStops(tf.stops),
    createdAt: tf.createdAt.toISOString(),
  }
}

export async function GET() {
  try {
    const scenes = await prisma.scene.findMany({
      include: {
        transferFunctions: {
          orderBy: {
            createdAt: 'asc'
          }
        },
        references: true,
      },
      orderBy: {
        createdAt: 'asc'
      }
    })

    const scenesData = scenes.map(scene => {
      const defaultTransferFunction = normalizeTransferFunction(scene.transferFunctions[0])

      return {
        id: scene.id,
        name: scene.name,
        type: scene.type,
        voxelDim: toNumberVector(scene.voxelDim),
        voxelSpacing: toNumberVector(scene.voxelSpacing),
        bitDepth: scene.bitDepth ?? undefined,
        license: scene.license ?? undefined,
        licenseUrl: scene.licenseUrl ?? undefined,
        npzUrl: scene.npzUrl,
        defaultTransferFunction,
        hasReferences: scene.references.length > 0,
        createdAt: scene.createdAt.toISOString(),
        updatedAt: scene.updatedAt.toISOString()
      }
    })

    return NextResponse.json({
      success: true,
      data: scenesData,
      count: scenesData.length,
    }, {
      headers: {
        'Cache-Control': 'public, max-age=1800, s-maxage=1800, stale-while-revalidate=300',
        'Vercel-CDN-Cache-Control': 'public, max-age=1800',
      }
    })
  } catch (error) {
    console.error('Error fetching scenes:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch scenes',
        error: 'INTERNAL_ERROR'
      },
      { status: 500 }
    )
  }
}
