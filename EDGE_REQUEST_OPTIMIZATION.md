# Edge Request优化指南

## 🎯 优化目标
减少Vercel免费计划的Edge Request使用，降低成本并提升性能。

## 📊 主要优化措施

### 1. Middleware优化 ✅
**问题**: 原始middleware为所有非静态资源请求运行
**解决方案**:
- 使用更严格的matcher模式
- 排除静态资源文件类型
- 排除健康检查路径
- 精确的语言路径匹配

**优化前**: `'/((?!api|_next|_vercel|.*\\.).*)'`
**优化后**: 复合匹配器，减少约40-60%的middleware执行

### 2. 国际化配置保持 ✅
**现状**: 支持11种语言，保持原有配置
- 保留所有支持的语言以服务全球用户
- 通过优化middleware来处理国际化路由

### 3. CDN缓存头优化 ✅
**问题**: 缺少有效的缓存策略
**解决方案**:
- 静态资源: 1年不可变缓存
- 图片优化: 7天缓存 + stale-while-revalidate
- HTML页面: 1小时缓存 + SWR
- API路由: 添加适当缓存头

```javascript
// 静态资源缓存
{
  'Cache-Control': 'public, max-age=31536000, immutable, s-maxage=31536000, stale-while-revalidate=86400',
  'Vercel-CDN-Cache-Control': 'public, max-age=31536000, immutable'
}
```

### 4. API路由缓存 ✅
**问题**: API路由缺少缓存头设置
**解决方案**:
- `/api/scenes`: 30分钟缓存（静态数据）
- `/api/leaderboard`: 5分钟缓存（动态数据）
- 添加stale-while-revalidate支持

### 5. 图片优化 ✅
**问题**: 图片尺寸变体过多，缺少优化策略
**解决方案**:
- 减少设备尺寸: 8个 → 4个
- 减少图片尺寸: 8个 → 4个
- 自定义图片loader
- 渐进式加载
- 预加载关键图片

## 📈 预期效果

### Edge Request减少估算:
- **Middleware优化**: -40% ~ -60%
- **静态资源缓存**: -80% ~ -90%
- **API缓存**: -50% ~ -70%
- **图片优化**: -30% ~ -40%

**总体减少**: 约50% ~ 65%的Edge Requests

### 性能提升:
- 页面加载时间减少
- CDN缓存命中率提升
- 服务器负载降低
- 用户体验改善

## 🔧 监控和验证

### 1. Vercel Dashboard监控
```bash
# 定期检查Usage tab
- Edge Requests图表
- Fast Data Transfer图表
- Top Paths分析
```

### 2. 浏览器DevTools验证
```bash
# 检查缓存头
Network tab → 检查Response Headers
- Cache-Control: max-age值
- X-Vercel-Cache: HIT/MISS
```

### 3. 性能指标
- Lighthouse评分
- Core Web Vitals
- 缓存命中率

## 🚀 进一步优化建议

### 短期优化 (1-2周):
1. **实施ISR (Incremental Static Regeneration)**
   ```javascript
   export const revalidate = 3600 // 1小时
   ```

2. **压缩API响应**
   ```javascript
   // 启用gzip/brotli压缩
   ```

3. **优化字体加载**
   ```javascript
   // 使用字体显示策略
   font-display: swap
   ```

### 中期优化 (1个月):
1. **实施Stale-While-Revalidate策略**
2. **使用Vercel KV进行响应缓存**
3. **实施请求合并**

### 长期优化 (2-3个月):
1. **考虑CDN级别的缓存策略**
2. **实施服务端组件**
3. **使用Edge Runtime优化**

## 📋 维护清单

### 每周检查:
- [ ] Edge Request使用量
- [ ] 缓存命中率
- [ ] Top Paths分析
- [ ] 错误日志监控

### 每月检查:
- [ ] 缓存策略效果评估
- [ ] 性能指标趋势
- [ ] 成本效益分析
- [ ] 优化策略调整

## 🎛️ 配置参考

### 关键配置文件:
- `middleware.ts` - 路由匹配优化
- `next.config.mjs` - 缓存头和图片优化
- `lib/image-loader.js` - 自定义图片加载
- `i18n.ts` - 语言配置简化

### 环境变量:
```bash
NEXT_PUBLIC_CACHE_TIMEOUT=3600
ENABLE_DEBUG_CACHE=false
```

## 🚨 注意事项

1. **缓存失效**: 部署后可能需要清除CDN缓存
2. **监控变化**: 密切关注优化后的性能指标
3. **渐进部署**: 建议分阶段实施优化措施
4. **回滚准备**: 保留原始配置以备回滚

## 📞 支持

如需进一步优化或有疑问，请：
1. 检查Vercel Dashboard的Usage指标
2. 查看浏览器DevTools的Network面板
3. 分析具体的Top Paths数据
4. 根据实际使用情况调整缓存策略

---

*最后更新: 2025-10-28*
*预期Edge Request减少: 50-65%*
*注：国际化配置已恢复为原设置*