/**
 * 数据回填脚本：为历史样本计算GPU Tier和Preset匹配度
 *
 * 运行方式：npx tsx prisma/backfill-tier.ts
 */

import { PrismaClient } from '@prisma/client'

// 增加连接池超时和限制
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
})
import { getGpuTier } from '../lib/utils/gpu-utils'
import { isPresetRelevantForTier, type GpuTier } from '../lib/config/preset-tier-mapping'
import { normalizeGpuNameWithFallback } from '../lib/utils/enhanced-gpu-utils'

async function backfillTiers() {
  console.log('🚀 开始回填GPU Tier数据...')

  // 获取所有样本重新计算（包括之前标记为Unknown的）
  const samples = await prisma.sample.findMany({
    where: {
      OR: [
        { detectedTier: null },
        { detectedTier: 'Unknown' }
      ]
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

  // 批量处理，每50个一批，使用事务避免连接池问题
  const batchSize = 50
  for (let i = 0; i < samples.length; i += batchSize) {
    const batch = samples.slice(i, i + batchSize)

    // 先计算所有tier信息
    const updateData = batch.map(sample => {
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

      return { id: sample.id, tier, isRelevant }
    })

    // 使用事务批量更新
    try {
      await prisma.$transaction(
        updateData.map(data =>
          prisma.sample.update({
            where: { id: data.id },
            data: {
              detectedTier: data.tier,
              isRelevantForPreset: data.isRelevant
            }
          })
        )
      )
    } catch (error) {
      console.error(`❌ 批次处理失败:`, error)
      errors += batch.length
    }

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
