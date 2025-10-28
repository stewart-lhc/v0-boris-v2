/**
 * Check the latest sample to diagnose WebGPU data collection
 */

import prisma from '../lib/db/prisma'

async function checkLatestSample() {
  console.log('🔍 Checking latest sample data...\n')

  // Get the specific sample
  const specificSample = await prisma.sample.findUnique({
    where: { id: 'cmh8rgx6h0000lcc4k07sw6nh' }
  })

  if (specificSample) {
    console.log('📋 Specific Sample (cmh8rgx6h0000lcc4k07sw6nh):')
    console.log('='.repeat(80))
    console.log(`ID: ${specificSample.id}`)
    console.log(`Created: ${specificSample.createdAt.toISOString()}`)
    console.log(`API: ${specificSample.api}`)
    console.log('')
    console.log('Environment Fields:')
    console.log(`  adapterName: ${specificSample.adapterName}`)
    console.log(`  backend: ${specificSample.backend}`)
    console.log(`  browserName: ${specificSample.browserName}`)
    console.log(`  browserVersion: ${specificSample.browserVersion}`)
    console.log(`  os: ${specificSample.os}`)
    console.log('')
    console.log('WebGPU Fields:')
    console.log(`  wgpuFeatures: ${specificSample.wgpuFeatures ? JSON.stringify(specificSample.wgpuFeatures) : 'NULL'}`)
    console.log(`  wgpuLimits: ${specificSample.wgpuLimits ? JSON.stringify(specificSample.wgpuLimits).substring(0, 100) : 'NULL'}`)
    console.log(`  wgpuAdapterVendor: ${specificSample.wgpuAdapterVendor || 'NULL'}`)
    console.log(`  wgpuAdapterArchitecture: ${specificSample.wgpuAdapterArchitecture || 'NULL'}`)
    console.log(`  wgpuAdapterDevice: ${specificSample.wgpuAdapterDevice || 'NULL'}`)
    console.log(`  wgpuAdapterDescription: ${specificSample.wgpuAdapterDescription || 'NULL'}`)
    console.log('')
    console.log('WebGL Fields:')
    console.log(`  glExtensions: ${specificSample.glExtensions ? 'Array[' + (specificSample.glExtensions as any[]).length + ']' : 'NULL'}`)
    console.log(`  glUnmaskedVendor: ${specificSample.glUnmaskedVendor || 'NULL'}`)
    console.log(`  glUnmaskedRenderer: ${specificSample.glUnmaskedRenderer || 'NULL'}`)
    console.log(`  glVendor: ${specificSample.glVendor || 'NULL'}`)
    console.log(`  glRenderer: ${specificSample.glRenderer || 'NULL'}`)
    console.log('')
    console.log('Legacy Fields:')
    console.log(`  webglVendor: ${specificSample.webglVendor || 'NULL'}`)
    console.log(`  webglRenderer: ${specificSample.webglRenderer || 'NULL'}`)
    console.log('='.repeat(80))
  } else {
    console.log('❌ Sample not found')
  }

  // Get the most recent sample
  const latestSample = await prisma.sample.findFirst({
    orderBy: { createdAt: 'desc' }
  })

  if (latestSample) {
    console.log('\n📋 Most Recent Sample:')
    console.log('='.repeat(80))
    console.log(`ID: ${latestSample.id}`)
    console.log(`Created: ${latestSample.createdAt.toISOString()}`)
    console.log(`API: ${latestSample.api}`)
    console.log(`Adapter: ${latestSample.adapterName}`)
    console.log('')
    console.log('WebGPU AdapterInfo:')
    console.log(`  wgpuAdapterVendor: ${latestSample.wgpuAdapterVendor || 'NULL'}`)
    console.log(`  wgpuAdapterArchitecture: ${latestSample.wgpuAdapterArchitecture || 'NULL'}`)
    console.log(`  wgpuAdapterDevice: ${latestSample.wgpuAdapterDevice || 'NULL'}`)
    console.log(`  wgpuAdapterDescription: ${latestSample.wgpuAdapterDescription || 'NULL'}`)
    console.log('='.repeat(80))
  }

  // Statistics on wgpuFeatures
  console.log('\n📊 wgpuFeatures Statistics:')
  const samplesWithFeatures = await prisma.sample.findMany({
    where: {
      wgpuFeatures: { not: null }
    },
    select: {
      id: true,
      wgpuFeatures: true
    }
  })

  console.log(`Total samples with wgpuFeatures: ${samplesWithFeatures.length}`)

  if (samplesWithFeatures.length > 0) {
    const featureValues = samplesWithFeatures.reduce((acc, s) => {
      const val = JSON.stringify(s.wgpuFeatures)
      acc[val] = (acc[val] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    console.log('\nUnique wgpuFeatures values:')
    for (const [val, count] of Object.entries(featureValues)) {
      console.log(`  ${val}: ${count} samples`)
    }
  }

  // Statistics on wgpuLimits
  console.log('\n📊 wgpuLimits Statistics:')
  const samplesWithLimits = await prisma.sample.findMany({
    where: {
      wgpuLimits: { not: null }
    },
    select: {
      id: true,
      wgpuLimits: true
    },
    take: 5
  })

  console.log(`Total samples with wgpuLimits: ${samplesWithLimits.length}`)

  if (samplesWithLimits.length > 0) {
    console.log('\nSample wgpuLimits data:')
    const sample = samplesWithLimits[0]
    console.log(`  Sample ID: ${sample.id}`)
    console.log(`  Limits: ${JSON.stringify(sample.wgpuLimits, null, 2).substring(0, 300)}...`)
  }

  // Check samples with NULL wgpuAdapterDescription but not NULL adapterName
  console.log('\n🔍 WebGPU samples with NULL adapterInfo:')
  const webgpuSamplesNullInfo = await prisma.sample.findMany({
    where: {
      api: 'webgpu',
      wgpuAdapterDescription: null
    },
    select: {
      id: true,
      adapterName: true,
      backend: true,
      createdAt: true
    },
    orderBy: { createdAt: 'desc' },
    take: 5
  })

  console.log(`Found ${webgpuSamplesNullInfo.length} WebGPU samples with NULL adapterInfo`)
  for (const s of webgpuSamplesNullInfo) {
    console.log(`  ${s.id} - ${s.adapterName} (${s.backend}) - ${s.createdAt.toISOString()}`)
  }

  await prisma.$disconnect()
}

checkLatestSample()
  .then(() => {
    console.log('\n✅ Check complete')
    process.exit(0)
  })
  .catch((error) => {
    console.error('Fatal error:', error)
    process.exit(1)
  })
