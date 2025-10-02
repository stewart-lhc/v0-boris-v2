#!/usr/bin/env node
/**
 * Analyze translation files for corrupted characters (U+FFFD replacement character)
 */
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';

const REPLACEMENT_CHAR = '\uFFFD';

function findCorrupted(obj, path = '') {
  const corrupted = [];

  if (typeof obj === 'object' && obj !== null) {
    if (Array.isArray(obj)) {
      obj.forEach((item, i) => {
        corrupted.push(...findCorrupted(item, `${path}[${i}]`));
      });
    } else {
      for (const [key, value] of Object.entries(obj)) {
        const newPath = path ? `${path}.${key}` : key;
        corrupted.push(...findCorrupted(value, newPath));
      }
    }
  } else if (typeof obj === 'string' && obj.includes(REPLACEMENT_CHAR)) {
    corrupted.push({ path, value: obj });
  }

  return corrupted;
}

function analyzeFile(filePath) {
  const content = readFileSync(filePath, 'utf-8');
  const data = JSON.parse(content);
  return findCorrupted(data);
}

function main() {
  const messagesDir = './messages';
  const files = readdirSync(messagesDir).filter(f => f.endsWith('.json') && f !== 'en.json');

  console.log('Analyzing translation files for corrupted characters...\n');
  console.log('='.repeat(80));

  const results = {};
  let totalCorrupted = 0;

  for (const file of files.sort()) {
    const langCode = file.replace('.json', '');
    const corrupted = analyzeFile(join(messagesDir, file));

    if (corrupted.length > 0) {
      results[langCode] = corrupted;
      totalCorrupted += corrupted.length;

      console.log(`\n${file}: ${corrupted.length} corrupted string(s)`);
      console.log('-'.repeat(80));

      // Group by section
      const bySection = {};
      for (const { path, value } of corrupted) {
        const section = path.split('.')[0];
        if (!bySection[section]) bySection[section] = [];
        bySection[section].push({ path, value });
      }

      for (const [section, items] of Object.entries(bySection).sort()) {
        console.log(`\n  [${section}] - ${items.length} item(s):`);
        for (const { path, value } of items.slice(0, 3)) {
          const preview = value.length > 60 ? value.slice(0, 60) + '...' : value;
          console.log(`    • ${path}`);
          console.log(`      ${preview.replace(/\uFFFD/g, '�')}`);
        }
        if (items.length > 3) {
          console.log(`    ... and ${items.length - 3} more`);
        }
      }
    }
  }

  console.log('\n' + '='.repeat(80));
  console.log('\nSummary:');
  if (Object.keys(results).length > 0) {
    console.log(`  Found ${totalCorrupted} corrupted strings across ${Object.keys(results).length} file(s):`);
    for (const [lang, items] of Object.entries(results).sort((a, b) => b[1].length - a[1].length)) {
      console.log(`    • ${lang}: ${items.length} corrupted strings`);
    }
    console.log('\n⚠️  These files need re-translation for corrupted entries.');
  } else {
    console.log('  ✅ No corrupted strings found! All files are clean.');
  }
}

main();
