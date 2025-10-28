/**
 * Check remaining NULL GL fields to understand what's left
 */

import prisma from '../lib/db/prisma'

async function checkRemainingNulls() {
  console.log('🔍 Checking remaining NULL GL fields...\n')

  // Find samples with NULL GL fields
  const samplesWithNullGL = await prisma.sample.findMany({
    where: {
      OR: [
        { glVendor: null },
        { glRenderer: null }
      ]
    },
    select: {
      id: true,
      api: true,
      adapterName: true,
      glVendor: true,
      glRenderer: true,
      webglVendor: true,
      webglRenderer: true,
      createdAt: true
    },
    orderBy: { createdAt: 'desc' }
  })

  console.log(`Found ${samplesWithNullGL.length} samples with NULL GL fields\n`)

  // Group by API type
  const byApi = samplesWithNullGL.reduce((acc, sample) => {
    const api = sample.api || 'unknown'
    if (!acc[api]) acc[api] = []
    acc[api].push(sample)
    return acc
  }, {} as Record<string, typeof samplesWithNullGL>)

  console.log('Breakdown by API:')
  for (const [api, samples] of Object.entries(byApi)) {
    console.log(`  ${api}: ${samples.length} samples`)
  }
  console.log('')

  // Check if WebGPU samples (should have NULL GL fields - this is correct)
  const webgpuSamples = samplesWithNullGL.filter(s => s.api === 'webgpu')
  console.log(`WebGPU samples with NULL GL (expected): ${webgpuSamples.length}`)

  // Check if WebGL samples (should NOT have NULL GL fields - needs fixing)
  const webglSamples = samplesWithNullGL.filter(s =>
    s.api === 'webgl2' || s.api === 'webgl'
  )
  console.log(`WebGL samples with NULL GL (problematic): ${webglSamples.length}`)

  // Check unknown API samples
  const unknownSamples = samplesWithNullGL.filter(s => !s.api || s.api === 'unknown')
  console.log(`Unknown API samples with NULL GL: ${unknownSamples.length}`)

  console.log('\n' + '='.repeat(80))

  // Show details of problematic samples (WebGL with NULL GL)
  if (webglSamples.length > 0) {
    console.log('\n⚠️  Problematic WebGL samples (should have GL fields):')
    for (const sample of webglSamples.slice(0, 5)) {
      console.log(`\n  ID: ${sample.id}`)
      console.log(`  API: ${sample.api}`)
      console.log(`  Created: ${sample.createdAt.toISOString()}`)
      console.log(`  Adapter: ${sample.adapterName}`)
      console.log(`  glVendor: ${sample.glVendor || 'NULL'}`)
      console.log(`  glRenderer: ${sample.glRenderer || 'NULL'}`)
      console.log(`  webglVendor: ${sample.webglVendor || 'NULL'}`)
      console.log(`  webglRenderer: ${sample.webglRenderer || 'NULL'}`)
    }
  }

  // Show details of unknown API samples
  if (unknownSamples.length > 0) {
    console.log('\n⚠️  Unknown API samples:')
    for (const sample of unknownSamples.slice(0, 5)) {
      console.log(`\n  ID: ${sample.id}`)
      console.log(`  API: ${sample.api || 'NULL'}`)
      console.log(`  Created: ${sample.createdAt.toISOString()}`)
      console.log(`  Adapter: ${sample.adapterName}`)
      console.log(`  webglVendor: ${sample.webglVendor || 'NULL'}`)
      console.log(`  webglRenderer: ${sample.webglRenderer || 'NULL'}`)
    }
  }

  // Show sample WebGPU entry (expected to have NULL GL)
  if (webgpuSamples.length > 0) {
    console.log('\n✅ Sample WebGPU entry (NULL GL is correct):')
    const sample = webgpuSamples[0]
    console.log(`  ID: ${sample.id}`)
    console.log(`  API: ${sample.api}`)
    console.log(`  Adapter: ${sample.adapterName}`)
    console.log(`  glVendor: ${sample.glVendor || 'NULL'} ← Correct (WebGPU doesn't use GL)`)
    console.log(`  glRenderer: ${sample.glRenderer || 'NULL'} ← Correct (WebGPU doesn't use GL)`)
  }

  await prisma.$disconnect()
}

checkRemainingNulls()
  .then(() => {
    console.log('\n✅ Check complete')
    process.exit(0)
  })
  .catch((error) => {
    console.error('Fatal error:', error)
    process.exit(1)
  })
