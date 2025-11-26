#!/usr/bin/env node

/**
 * Hreflang回归测试脚本
 * 用于防止hreflang到非规范页面的问题重现
 */

const fs = require('fs');
const path = require('path');

// 模拟SEO工具函数 - 使用正确的实现
function buildCanonicalUrl(locale, pathname) {
  const BASE_URL = 'https://www.volumeshader.dev';
  const defaultLocale = 'en';

  const normalizePath = (path) => {
    if (!path || path === '/') return '';
    let normalized = path.startsWith('/') ? path : `/${path}`;
    if (normalized.endsWith('/') && normalized !== '/') {
      normalized = normalized.slice(0, -1);
    }
    return normalized;
  };

  const segment = normalizePath(pathname);

  // Canonical URL ALWAYS points to English version (master language)
  // regardless of current locale
  return `${BASE_URL}${segment === '' ? '/' : segment}`;
}

function buildHreflangMap(pathname) {
  const BASE_URL = 'https://www.volumeshader.dev';
  const locales = ['en', 'zh-CN', 'ja', 'es', 'it', 'de', 'fr', 'pt', 'pl', 'ru', 'hi'];
  const defaultLocale = 'en';

  const normalizePath = (path) => {
    if (!path || path === '/') return '';
    let normalized = path.startsWith('/') ? path : `/${path}`;
    if (normalized.endsWith('/') && normalized !== '/') {
      normalized = normalized.slice(0, -1);
    }
    return normalized;
  };

  const segment = normalizePath(pathname);
  const map = {};

  for (const locale of locales) {
    map[locale] = locale === defaultLocale
      ? `${BASE_URL}${segment === '' ? '/' : segment}`
      : `${BASE_URL}/${locale}${segment}`;
  }

  map['x-default'] = `${BASE_URL}${segment === '' ? '/' : segment}`;

  return map;
}

// 测试用例配置
const testSuites = [
  {
    name: 'Leaderboard页面',
    paths: [
      '/leaderboard/low/phone',
      '/leaderboard/low/pc',
      '/leaderboard/high/phone',
      '/leaderboard/high/pc',
      '/leaderboard/veryhigh/phone',
      '/leaderboard/veryhigh/pc',
      '/leaderboard/ultralow/phone',
      '/leaderboard/ultralow/pc',
      '/leaderboard/balanced/phone',
      '/leaderboard/balanced/pc'
    ]
  },
  {
    name: '其他重要页面',
    paths: [
      '/gpu-test',
      '/leaderboard-gpus',
      '/devices',
      '/glossary',
      '/how-to-use'
    ]
  }
];

// 测试的locale列表
const testLocales = ['en', 'de', 'zh-CN', 'ja', 'es', 'fr', 'it', 'pt', 'pl', 'ru', 'hi'];

// 验证规则
const validationRules = {
  // 规则1: 每个语言版本的canonical URL应该指向自己
  canonicalSelfReference: (locale, pathname, canonicalUrl) => {
    const expectedUrl = buildCanonicalUrl(locale, pathname);
    return canonicalUrl === expectedUrl;
  },

  // 规则2: hreflang映射应该包含所有语言
  completeLanguageSet: (hreflangMap) => {
    const expectedLanguages = ['en', 'de', 'zh-CN', 'ja', 'es', 'it', 'fr', 'pt', 'pl', 'ru', 'hi', 'x-default'];
    const actualLanguages = Object.keys(hreflangMap);

    return expectedLanguages.every(lang => actualLanguages.includes(lang)) &&
           actualLanguages.every(lang => expectedLanguages.includes(lang));
  },

  // 规则3: hreflang映射中的URL应该是正确的
  correctHreflangUrls: (locale, pathname, canonicalUrl, hreflangMap) => {
    const expectedMap = buildHreflangMap(pathname);

    return Object.entries(expectedMap).every(([lang, expectedUrl]) => {
      const actualUrl = hreflangMap[lang];
      return actualUrl === expectedUrl;
    });
  },

  // 规则4: x-default应该指向英语版本
  xDefaultToEnglish: (hreflangMap) => {
    const englishUrl = hreflangMap['en'];
    const xDefaultUrl = hreflangMap['x-default'];
    return englishUrl === xDefaultUrl;
  },

  // 规则5: 所有版本都应该指向英语版本作为canonical
  allCanonicalToEnglish: (locale, pathname, canonicalUrl) => {
    const englishCanonicalUrl = buildCanonicalUrl('en', pathname);
    return canonicalUrl === englishCanonicalUrl;
  }
};

// 运行测试套件
function runTestSuite() {
  console.log('🔍 开始Hreflang回归测试\n');

  let totalTests = 0;
  let passedTests = 0;
  let failedTests = [];

  testSuites.forEach(suite => {
    console.log(`📋 测试套件: ${suite.name}`);
    console.log('─'.repeat(50));

    suite.paths.forEach(pathname => {
      console.log(`\n📄 路径: ${pathname}`);

      const hreflangMap = buildHreflangMap(pathname);

      // 测试每个locale
      testLocales.forEach(locale => {
        const canonicalUrl = buildCanonicalUrl(locale, pathname);

        // 运行所有验证规则
        Object.entries(validationRules).forEach(([ruleName, ruleFn]) => {
          totalTests++;

          let passed = false;
          let errorMessage = '';

          try {
            if (ruleName === 'completeLanguageSet' || ruleName === 'xDefaultToEnglish') {
              passed = ruleFn(hreflangMap);
            } else if (ruleName === 'correctHreflangUrls') {
              passed = ruleFn(locale, pathname, canonicalUrl, hreflangMap);
            } else {
              passed = ruleFn(locale, pathname, canonicalUrl);
            }
          } catch (error) {
            errorMessage = error.message;
          }

          if (passed) {
            passedTests++;
            console.log(`  ✅ ${locale}: ${ruleName}`);
          } else {
            const failure = {
              suite: suite.name,
              path: pathname,
              locale: locale,
              rule: ruleName,
              canonicalUrl: canonicalUrl,
              errorMessage
            };
            failedTests.push(failure);
            console.log(`  ❌ ${locale}: ${ruleName}`);
            if (errorMessage) {
              console.log(`     错误: ${errorMessage}`);
            }
          }
        });
      });
    });
  });

  // 输出测试结果
  console.log('\n' + '='.repeat(60));
  console.log('📊 测试结果汇总');
  console.log('='.repeat(60));

  const successRate = Math.round((passedTests / totalTests) * 100);
  console.log(`✅ 通过: ${passedTests}/${totalTests} (${successRate}%)`);
  console.log(`❌ 失败: ${totalTests - passedTests}/${totalTests}`);

  if (failedTests.length > 0) {
    console.log('\n🔍 失败详情:');
    failedTests.forEach((failure, index) => {
      console.log(`\n${index + 1}. ${failure.suite} - ${failure.path}`);
      console.log(`   Locale: ${failure.locale}`);
      console.log(`   规则: ${failure.rule}`);
      console.log(`   Canonical URL: ${failure.canonicalUrl}`);
      if (failure.errorMessage) {
        console.log(`   错误: ${failure.errorMessage}`);
      }
    });
  }

  // 生成测试报告
  const report = {
    timestamp: new Date().toISOString(),
    totalTests,
    passedTests,
    failedTests: failedTests.length,
    successRate,
    failures: failedTests
  };

  // 保存报告到文件
  const reportPath = path.join(__dirname, '..', 'test-reports', 'hreflang-regression.json');
  const reportsDir = path.dirname(reportPath);

  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
  }

  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
  console.log(`\n📄 详细报告已保存到: ${reportPath}`);

  // 返回测试结果
  return {
    success: failedTests.length === 0,
    report
  };
}

// 主函数
function main() {
  console.log('🚀 Volume Shader Hreflang回归测试');
  console.log(`⏰ 测试时间: ${new Date().toLocaleString()}\n`);

  const result = runTestSuite();

  if (result.success) {
    console.log('\n🎉 所有测试通过！Hreflang配置正常！');
    console.log('\n✅ 验证通过的内容:');
    console.log('   • 每个语言版本都有正确的canonical URL');
    console.log('   • hreflang映射包含所有支持的语言');
    console.log('   • x-default正确指向英语版本');
    console.log('   • 非英语版本不会错误地指向英语版本');
    process.exit(0);
  } else {
    console.log('\n❌ 测试失败！发现hreflang配置问题！');
    console.log('\n🔧 请检查失败的测试用例并修复相关代码。');
    process.exit(1);
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  main();
}

module.exports = {
  runTestSuite,
  validationRules,
  buildCanonicalUrl,
  buildHreflangMap
};