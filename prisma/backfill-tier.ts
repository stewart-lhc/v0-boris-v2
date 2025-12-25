/**
 * 数据回填脚本：为历史样本计算GPU Tier和Preset匹配度
 *
 * 运行方式：npx tsx prisma/backfill-tier.ts
 */

import { PrismaClient } from '@prisma/client'
import { getGpuTier } from '../lib/utils/gpu-utils'
import { isPresetRelevantForTier, type GpuTier } from '../lib/config/preset-tier-mapping'
import { normalizeGpuNameWithFallback } from '../lib/utils/enhanced-gpu-utils'

const prisma = new PrismaClient()

async function backfillTiers() {
  console.log('🚀 开始回填GPU Tier数据...')

  // 获取所有未处理的样本（detectedTier为null）
  const samples = await prisma.sample.findMany({
    where: {
      detectedTier: null
    },
    select: {
      id: true,
      adapterName: true,
      gpu: true,
      glUnmaskedRenderer: true,
      glRenderer: true,
      wgpuAdapterDescription: true,
      webglRenderer: true,
      presetName: true
    }
  })

  console.log(`📊 找到 ${samples.length} 个需要处理的样本`)

  let processed = 0
  let errors = 0
  const tierStats: Record<string, number> = {
    Entry: 0,
    'Mid-Range': 0,
    'High-End': 0,
    Enthusiast: 0,
    Unknown: 0
  }
  const relevanceStats = {
    relevant: 0,
    notRelevant: 0
  }

  // 批量处理，每100个一批
  const batchSize = 100
  for (let i = 0; i < samples.length; i += batchSize) {
    const batch = samples.slice(i, i + batchSize)

    const updates = batch.map(sample => {
      try {
        // 使用多字段回退逻辑获取最佳GPU名称
        const gpuName = normalizeGpuNameWithFallback(sample.adapterName || sample.gpu, {
          gpu: sample.gpu,
          glUnmaskedRenderer: sample.glUnmaskedRenderer || undefined,
          glRenderer: sample.glRenderer || undefined,
          wgpuAdapterDescription: sample.wgpuAdapterDescription || undefined,
          webglRenderer: sample.webglRenderer || undefined
        })

        // 计算GPU Tier
        const tier = getGpuTier(gpuName) as GpuTier
        tierStats[tier]++

        // 计算是否与preset匹配
        const isRelevant = isPresetRelevantForTier(sample.presetName, tier)
        if (isRelevant) {
          relevanceStats.relevant++
        } else {
          relevanceStats.notRelevant++
        }

        return prisma.sample.update({
          where: { id: sample.id },
          data: {
            detectedTier: tier,
            isRelevantForPreset: isRelevant
          }
        })
      } catch (error) {
        console.error(`❌ 处理样本 ${sample.id} 失败:`, error)
        errors++
        return null
      }
    })

    // 过滤掉null并执行批量更新
    const validUpdates = updates.filter(u => u !== null)
    await Promise.all(validUpdates)

    processed += batch.length
    console.log(`✅ 已处理 ${processed}/${samples.length} (${((processed / samples.length) * 100).toFixed(1)}%)`)
  }

  console.log('\n📈 回填统计:')
  console.log('-------------------')
  console.log('GPU Tier分布:')
  Object.entries(tierStats).forEach(([tier, count]) => {
    const percentage = ((count / samples.length) * 100).toFixed(1)
    console.log(`  ${tier}: ${count} (${percentage}%)`)
  })
  console.log('\nPreset匹配度:')
  console.log(`  匹配 (公平竞争): ${relevanceStats.relevant} (${((relevanceStats.relevant / samples.length) * 100).toFixed(1)}%)`)
  console.log(`  不匹配: ${relevanceStats.notRelevant} (${((relevanceStats.notRelevant / samples.length) * 100).toFixed(1)}%)`)
  console.log(`\n✅ 处理完成! 成功: ${processed - errors}, 失败: ${errors}`)
}

backfillTiers()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect()
  })
