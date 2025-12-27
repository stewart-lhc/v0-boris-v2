/**
 * 数据库清理脚本 - 移除垃圾/广告注入的GPU数据
 *
 * 此脚本用于清理历史垃圾数据，如 "INSTAGRAM 218XL" 等广告注入
 *
 * 使用方法:
 *   npx tsx scripts/cleanup-spam-data.ts           # 预览模式（不删除）
 *   npx tsx scripts/cleanup-spam-data.ts --delete  # 删除模式
 *
 * 安全设计:
 *   - 默认为预览模式，只显示将被删除的数据
 *   - 必须显式传入 --delete 参数才会执行删除
 *   - 删除前会显示完整的数据列表供审查
 */

import prisma from '../lib/db/prisma'
import { validateGpuName, isGpuNameSuspicious } from '../lib/utils/gpu-utils'

interface SpamSample {
  id: string
  gpu: string
  adapterName: string | null
  glUnmaskedRenderer: string | null
  glRenderer: string | null
  webglRenderer: string | null
  wgpuAdapterDescription: string | null
  detectedTier: string | null
  presetName: string | null
  fps: number
  createdAt: Date
  reason: string
}

async function cleanupSpamData() {
  const isDryRun = !process.argv.includes('--delete')

  console.log('=' .repeat(80))
  console.log('🧹 GPU数据库垃圾清理工具')
  console.log('=' .repeat(80))
  console.log(`\n模式: ${isDryRun ? '🔍 预览模式（不会删除数据）' : '🗑️  删除模式（将永久删除数据）'}\n`)

  // 获取所有样本
  const allSamples = await prisma.sample.findMany({
    select: {
      id: true,
      gpu: true,
      adapterName: true,
      glUnmaskedRenderer: true,
      glRenderer: true,
      webglRenderer: true,
      wgpuAdapterDescription: true,
      detectedTier: true,
      presetName: true,
      fps: true,
      createdAt: true
    }
  })

  console.log(`📊 数据库中共有 ${allSamples.length} 条样本\n`)

  // 检测垃圾数据
  const spamSamples: SpamSample[] = []
  const suspiciousSamples: SpamSample[] = []

  for (const sample of allSamples) {
    // 检查所有GPU相关字段
    const gpuFields = [
      { name: 'gpu', value: sample.gpu },
      { name: 'adapterName', value: sample.adapterName },
      { name: 'glUnmaskedRenderer', value: sample.glUnmaskedRenderer },
      { name: 'glRenderer', value: sample.glRenderer },
      { name: 'webglRenderer', value: sample.webglRenderer },
      { name: 'wgpuAdapterDescription', value: sample.wgpuAdapterDescription }
    ]

    for (const field of gpuFields) {
      if (!field.value) continue

      // 检查是否无效
      const validation = validateGpuName(field.value)
      if (!validation.isValid) {
        spamSamples.push({
          ...sample,
          reason: `${field.name}: ${validation.reason}`
        })
        break // 只记录一次
      }

      // 检查是否可疑（高级别）
      const suspicion = isGpuNameSuspicious(field.value)
      if (suspicion.isSuspicious && suspicion.suspicionLevel === 'high') {
        suspiciousSamples.push({
          ...sample,
          reason: `${field.name}: ${suspicion.reasons.join(', ')}`
        })
        break
      }
    }
  }

  // 显示垃圾数据
  console.log('─'.repeat(80))
  console.log(`🚫 检测到 ${spamSamples.length} 条无效/垃圾数据:\n`)

  if (spamSamples.length > 0) {
    // 按GPU名称分组统计
    const byGpu = spamSamples.reduce((acc, sample) => {
      const key = sample.adapterName || sample.gpu
      if (!acc[key]) acc[key] = []
      acc[key].push(sample)
      return acc
    }, {} as Record<string, SpamSample[]>)

    console.log('按GPU名称分组:')
    for (const [gpu, samples] of Object.entries(byGpu).sort((a, b) => b[1].length - a[1].length)) {
      console.log(`  "${gpu.substring(0, 50)}": ${samples.length} 条`)
    }

    console.log('\n详细列表 (前20条):')
    for (const sample of spamSamples.slice(0, 20)) {
      console.log(`  ID: ${sample.id}`)
      console.log(`    GPU: ${sample.gpu.substring(0, 60)}`)
      console.log(`    Adapter: ${sample.adapterName?.substring(0, 60) || 'N/A'}`)
      console.log(`    原因: ${sample.reason}`)
      console.log(`    Preset: ${sample.presetName || 'N/A'}, FPS: ${sample.fps.toFixed(1)}`)
      console.log(`    创建时间: ${sample.createdAt.toISOString()}`)
      console.log('')
    }

    if (spamSamples.length > 20) {
      console.log(`  ... 还有 ${spamSamples.length - 20} 条未显示\n`)
    }
  }

  // 显示可疑数据（不会自动删除，仅供参考）
  console.log('─'.repeat(80))
  console.log(`⚠️  检测到 ${suspiciousSamples.length} 条可疑数据 (仅记录，不会删除):\n`)

  if (suspiciousSamples.length > 0 && suspiciousSamples.length <= 20) {
    for (const sample of suspiciousSamples) {
      console.log(`  ID: ${sample.id}`)
      console.log(`    GPU: ${sample.gpu.substring(0, 60)}`)
      console.log(`    原因: ${sample.reason}`)
      console.log('')
    }
  } else if (suspiciousSamples.length > 20) {
    // 按原因分组统计
    const byReason = suspiciousSamples.reduce((acc, sample) => {
      const key = sample.reason.split(':')[1]?.trim() || sample.reason
      if (!acc[key]) acc[key] = 0
      acc[key]++
      return acc
    }, {} as Record<string, number>)

    console.log('按原因分组:')
    for (const [reason, count] of Object.entries(byReason).sort((a, b) => b[1] - a[1])) {
      console.log(`  ${reason}: ${count} 条`)
    }
  }

  // 执行删除或显示命令
  console.log('─'.repeat(80))

  if (spamSamples.length === 0) {
    console.log('\n✅ 数据库中没有检测到垃圾数据，无需清理！\n')
  } else if (isDryRun) {
    console.log('\n📋 预览模式完成。要执行删除，请运行:')
    console.log('   npx tsx scripts/cleanup-spam-data.ts --delete\n')
  } else {
    console.log('\n🗑️  正在删除垃圾数据...\n')

    const deleteResult = await prisma.sample.deleteMany({
      where: {
        id: {
          in: spamSamples.map(s => s.id)
        }
      }
    })

    console.log(`✅ 已删除 ${deleteResult.count} 条垃圾数据\n`)
  }

  // 显示统计
  const remainingSamples = await prisma.sample.count()
  const tierStats = await prisma.sample.groupBy({
    by: ['detectedTier'],
    _count: true
  })

  console.log('─'.repeat(80))
  console.log('📊 当前数据库统计:\n')
  console.log(`  总样本数: ${remainingSamples}`)
  console.log('\n  按GPU等级分布:')
  for (const stat of tierStats.sort((a, b) => b._count - a._count)) {
    const tier = stat.detectedTier || 'NULL'
    console.log(`    ${tier}: ${stat._count}`)
  }

  await prisma.$disconnect()
}

cleanupSpamData()
  .then(() => {
    console.log('\n' + '='.repeat(80))
    console.log('✅ 清理工具执行完成')
    process.exit(0)
  })
  .catch((error) => {
    console.error('致命错误:', error)
    process.exit(1)
  })
