/**
 * i18n 翻译完整性审计工具
 * 以 en.json 为基准，检查所有语言文件的缺失键
 */

const fs = require('fs');
const path = require('path');

const messagesDir = path.join(__dirname, '..', 'messages');

// 递归获取对象的所有键路径
function getAllKeyPaths(obj, prefix = '') {
  const keys = [];
  for (const key of Object.keys(obj)) {
    const fullPath = prefix ? `${prefix}.${key}` : key;
    if (obj[key] && typeof obj[key] === 'object' && !Array.isArray(obj[key])) {
      keys.push(...getAllKeyPaths(obj[key], fullPath));
    } else {
      keys.push(fullPath);
    }
  }
  return keys;
}

// 检查键是否存在于对象中
function hasKeyPath(obj, keyPath) {
  const parts = keyPath.split('.');
  let current = obj;
  for (const part of parts) {
    if (current === undefined || current === null || typeof current !== 'object') {
      return false;
    }
    current = current[part];
  }
  return current !== undefined;
}

// 主审计函数
function auditTranslations() {
  // 读取英文基准文件
  const enPath = path.join(messagesDir, 'en.json');
  const enContent = JSON.parse(fs.readFileSync(enPath, 'utf-8'));
  const enKeys = getAllKeyPaths(enContent);

  console.log(`📋 English baseline: ${enKeys.length} translation keys\n`);

  // 获取所有其他语言文件
  const files = fs.readdirSync(messagesDir).filter(f => f.endsWith('.json') && f !== 'en.json');

  const results = {};
  let totalMissing = 0;

  for (const file of files) {
    const locale = file.replace('.json', '');
    const filePath = path.join(messagesDir, file);
    const content = JSON.parse(fs.readFileSync(filePath, 'utf-8'));

    const missingKeys = [];
    for (const key of enKeys) {
      if (!hasKeyPath(content, key)) {
        missingKeys.push(key);
      }
    }

    if (missingKeys.length > 0) {
      results[locale] = missingKeys;
      totalMissing += missingKeys.length;
    }
  }

  // 输出结果
  if (totalMissing === 0) {
    console.log('✅ All translations are complete! No missing keys found.');
    return;
  }

  console.log(`❌ Found ${totalMissing} missing translations across ${Object.keys(results).length} locales:\n`);

  // 按缺失键分组显示
  const keyToLocales = {};
  for (const [locale, keys] of Object.entries(results)) {
    for (const key of keys) {
      if (!keyToLocales[key]) {
        keyToLocales[key] = [];
      }
      keyToLocales[key].push(locale);
    }
  }

  // 按命名空间分组
  const namespaces = {};
  for (const key of Object.keys(keyToLocales)) {
    const ns = key.split('.')[0];
    if (!namespaces[ns]) {
      namespaces[ns] = [];
    }
    namespaces[ns].push({ key, locales: keyToLocales[key] });
  }

  for (const [ns, items] of Object.entries(namespaces).sort()) {
    console.log(`\n📦 ${ns}:`);
    for (const { key, locales } of items.sort((a, b) => a.key.localeCompare(b.key))) {
      const shortKey = key.substring(ns.length + 1);
      if (locales.length === files.length) {
        console.log(`  ❌ ${shortKey} (ALL locales)`);
      } else {
        console.log(`  ⚠️  ${shortKey} (${locales.join(', ')})`);
      }
    }
  }

  // 按语言统计
  console.log('\n\n📊 Missing count by locale:');
  const sortedResults = Object.entries(results).sort((a, b) => b[1].length - a[1].length);
  for (const [locale, keys] of sortedResults) {
    console.log(`  ${locale}: ${keys.length} missing`);
  }

  // 输出 JSON 格式便于脚本处理
  console.log('\n\n📋 JSON output for scripting:');
  console.log(JSON.stringify(keyToLocales, null, 2));
}

auditTranslations();
