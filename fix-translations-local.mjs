#!/usr/bin/env node

/**
 * Fix Corrupted Translation Strings (Local Version)
 *
 * This script identifies corrupted strings and provides a report.
 * Users can then use external translation tools to fix them manually.
 *
 * This is a simpler alternative that doesn't require API keys.
 */

import fs from 'fs/promises';
import path from 'path';

// Language configurations
const LANGUAGES = {
  de: { name: 'German', file: 'de.json' },
  es: { name: 'Spanish', file: 'es.json' },
  it: { name: 'Italian', file: 'it.json' },
  pt: { name: 'Portuguese', file: 'pt.json' }
};

/**
 * Find all corrupted strings in an object (recursive)
 */
function findCorruptedStrings(obj, englishObj, currentPath = []) {
  const corrupted = [];

  if (!obj || typeof obj !== 'object') {
    return corrupted;
  }

  for (const [key, value] of Object.entries(obj)) {
    const newPath = [...currentPath, key];

    if (typeof value === 'string') {
      // Check for UTF-8 replacement character
      if (value.includes('\uFFFD') || value.includes('�')) {
        const englishValue = getValueByPath(englishObj, newPath);
        if (englishValue && typeof englishValue === 'string') {
          corrupted.push({
            path: newPath,
            jsonPath: newPath.join('.'),
            currentValue: value,
            englishValue: englishValue
          });
        }
      }
    } else if (Array.isArray(value)) {
      // Handle arrays
      value.forEach((item, index) => {
        const arrayPath = [...newPath, index];
        if (typeof item === 'string' && (item.includes('\uFFFD') || item.includes('�'))) {
          const englishValue = getValueByPath(englishObj, arrayPath);
          if (englishValue && typeof englishValue === 'string') {
            corrupted.push({
              path: arrayPath,
              jsonPath: `${newPath.join('.')}[${index}]`,
              currentValue: item,
              englishValue: englishValue
            });
          }
        } else if (typeof item === 'object' && item !== null) {
          const englishItem = getValueByPath(englishObj, arrayPath);
          if (englishItem && typeof englishItem === 'object') {
            corrupted.push(...findCorruptedStrings(item, englishItem, arrayPath));
          }
        }
      });
    } else if (typeof value === 'object' && value !== null) {
      // Recursively check nested objects
      const englishValue = getValueByPath(englishObj, newPath);
      if (englishValue && typeof englishValue === 'object') {
        corrupted.push(...findCorruptedStrings(value, englishValue, newPath));
      }
    }
  }

  return corrupted;
}

/**
 * Get value from object by path array
 */
function getValueByPath(obj, path) {
  let current = obj;
  for (const key of path) {
    if (current === undefined || current === null) return undefined;
    current = current[key];
  }
  return current;
}

/**
 * Analyze corrupted strings for a language
 */
async function analyzeLanguage(langCode) {
  const langConfig = LANGUAGES[langCode];
  const messagesDir = path.join(process.cwd(), 'messages');
  const englishPath = path.join(messagesDir, 'en.json');
  const targetPath = path.join(messagesDir, langConfig.file);

  // Read files
  const englishData = JSON.parse(await fs.readFile(englishPath, 'utf8'));
  const targetData = JSON.parse(await fs.readFile(targetPath, 'utf8'));

  // Find corrupted strings
  const corrupted = findCorruptedStrings(targetData, englishData);

  return {
    langCode,
    langName: langConfig.name,
    file: langConfig.file,
    corrupted
  };
}

/**
 * Generate CSV report
 */
function generateCSV(results) {
  const rows = [
    ['Language', 'File', 'JSON Path', 'Current Value (Corrupted)', 'English Reference']
  ];

  for (const result of results) {
    for (const item of result.corrupted) {
      rows.push([
        result.langName,
        result.file,
        item.jsonPath,
        item.currentValue.replace(/\n/g, '\\n'),
        item.englishValue.replace(/\n/g, '\\n')
      ]);
    }
  }

  return rows.map(row =>
    row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(',')
  ).join('\n');
}

/**
 * Generate detailed text report
 */
function generateTextReport(results) {
  let report = '';
  report += '═'.repeat(80) + '\n';
  report += '                CORRUPTED TRANSLATION STRINGS REPORT\n';
  report += '═'.repeat(80) + '\n\n';

  let totalCorrupted = 0;

  for (const result of results) {
    report += '─'.repeat(80) + '\n';
    report += `${result.langName} (${result.file})\n`;
    report += '─'.repeat(80) + '\n\n';

    if (result.corrupted.length === 0) {
      report += '✅ No corrupted strings found!\n\n';
      continue;
    }

    report += `Found ${result.corrupted.length} corrupted string(s)\n\n`;
    totalCorrupted += result.corrupted.length;

    for (let i = 0; i < result.corrupted.length; i++) {
      const item = result.corrupted[i];
      report += `${i + 1}. ${item.jsonPath}\n`;
      report += `   Current (corrupted): ${item.currentValue}\n`;
      report += `   English reference:   ${item.englishValue}\n`;
      report += `   Action: Translate the English text to ${result.langName}\n\n`;
    }
  }

  report += '═'.repeat(80) + '\n';
  report += `SUMMARY: ${totalCorrupted} corrupted strings across ${results.length} language(s)\n`;
  report += '═'.repeat(80) + '\n';

  return report;
}

/**
 * Generate JSON report
 */
function generateJSONReport(results) {
  const report = {
    timestamp: new Date().toISOString(),
    summary: {
      totalLanguages: results.length,
      totalCorrupted: results.reduce((sum, r) => sum + r.corrupted.length, 0)
    },
    languages: results.map(result => ({
      code: result.langCode,
      name: result.langName,
      file: result.file,
      corruptedCount: result.corrupted.length,
      corrupted: result.corrupted.map(item => ({
        path: item.jsonPath,
        currentValue: item.currentValue,
        englishReference: item.englishValue
      }))
    }))
  };

  return JSON.stringify(report, null, 2);
}

/**
 * Main function
 */
async function main() {
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║     Analyze Corrupted Translation Strings                  ║');
  console.log('╚════════════════════════════════════════════════════════════╝\n');

  console.log('Analyzing translation files...\n');

  const results = [];
  for (const langCode of Object.keys(LANGUAGES)) {
    console.log(`Analyzing ${LANGUAGES[langCode].name}...`);
    const result = await analyzeLanguage(langCode);
    results.push(result);
  }

  // Generate reports
  console.log('\nGenerating reports...\n');

  const textReport = generateTextReport(results);
  const csvReport = generateCSV(results);
  const jsonReport = generateJSONReport(results);

  // Save reports
  const reportsDir = path.join(process.cwd(), 'translation-reports');
  await fs.mkdir(reportsDir, { recursive: true });

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
  const txtPath = path.join(reportsDir, `corrupted-strings-${timestamp}.txt`);
  const csvPath = path.join(reportsDir, `corrupted-strings-${timestamp}.csv`);
  const jsonPath = path.join(reportsDir, `corrupted-strings-${timestamp}.json`);

  await fs.writeFile(txtPath, textReport, 'utf8');
  await fs.writeFile(csvPath, csvReport, 'utf8');
  await fs.writeFile(jsonPath, jsonReport, 'utf8');

  // Display summary
  console.log(textReport);

  console.log('\n📄 Reports saved:');
  console.log(`   - Text:  ${path.relative(process.cwd(), txtPath)}`);
  console.log(`   - CSV:   ${path.relative(process.cwd(), csvPath)}`);
  console.log(`   - JSON:  ${path.relative(process.cwd(), jsonPath)}`);

  console.log('\n💡 Next steps:');
  console.log('   1. Open the CSV file in your favorite translation tool');
  console.log('   2. Translate the English reference to the target language');
  console.log('   3. Update the JSON files manually with the correct translations');
  console.log('   4. Or use the AI-powered script: node fix-all-translations.mjs');

  const totalCorrupted = results.reduce((sum, r) => sum + r.corrupted.length, 0);
  if (totalCorrupted === 0) {
    console.log('\n🎉 All translation files are clean! No corrupted strings found.');
  } else {
    console.log(`\n⚠️  Found ${totalCorrupted} corrupted string(s) that need fixing.`);
  }
}

// Run the script
main().catch(error => {
  console.error('\n❌ Fatal error:', error);
  process.exit(1);
});
