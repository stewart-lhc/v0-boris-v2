#!/usr/bin/env node

/**
 * Fix Corrupted Translation Strings
 *
 * This script fixes UTF-8 replacement characters (�) in translation JSON files
 * by re-translating corrupted strings from the English source.
 *
 * Target files:
 * - messages/de.json (German)
 * - messages/es.json (Spanish)
 * - messages/it.json (Italian)
 * - messages/pt.json (Portuguese)
 *
 * Reference: messages/en.json (English)
 */

import fs from 'fs/promises';
import path from 'path';

// Language configurations
const LANGUAGES = {
  de: {
    name: 'German',
    systemPrompt: 'You are a professional German translator specializing in technical documentation. Translate the following English text to German. Maintain all placeholders like {value}, {api}, {format}, {sampleId} exactly as they appear. Use proper German characters (ä, ö, ü, ß). Be natural and idiomatic.'
  },
  es: {
    name: 'Spanish',
    systemPrompt: 'You are a professional Spanish translator specializing in technical documentation. Translate the following English text to Spanish. Maintain all placeholders like {value}, {api}, {format}, {sampleId} exactly as they appear. Use proper Spanish characters (á, é, í, ó, ú, ñ, ¿, ¡). Be natural and idiomatic.'
  },
  it: {
    name: 'Italian',
    systemPrompt: 'You are a professional Italian translator specializing in technical documentation. Translate the following English text to Italian. Maintain all placeholders like {value}, {api}, {format}, {sampleId} exactly as they appear. Use proper Italian characters (à, è, é, ì, ò, ù). Be natural and idiomatic.'
  },
  pt: {
    name: 'Portuguese',
    systemPrompt: 'You are a professional Portuguese (Brazilian) translator specializing in technical documentation. Translate the following English text to Brazilian Portuguese. Maintain all placeholders like {value}, {api}, {format}, {sampleId} exactly as they appear. Use proper Portuguese characters (á, â, ã, à, é, ê, í, ó, ô, õ, ú, ç). Be natural and idiomatic.'
  }
};

// Groq API configuration (free tier: 30 requests/minute)
const GROQ_API_KEY = process.env.GROQ_API_KEY || '';
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'llama-3.3-70b-versatile'; // Fast and accurate

// Rate limiting
const RATE_LIMIT_DELAY = 2100; // 2.1 seconds between requests (safe for 30/min limit)
const BATCH_SIZE = 5; // Process 5 translations in parallel

/**
 * Sleep for specified milliseconds
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Find all corrupted strings in an object (recursive)
 * Returns array of {path: string[], value: string, englishValue: string}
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
            value: value,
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
              value: item,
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
 * Set value in object by path array
 */
function setValueByPath(obj, path, value) {
  let current = obj;
  for (let i = 0; i < path.length - 1; i++) {
    if (current[path[i]] === undefined) {
      current[path[i]] = {};
    }
    current = current[path[i]];
  }
  current[path[path.length - 1]] = value;
}

/**
 * Translate text using Groq API
 */
async function translateText(text, targetLang, systemPrompt) {
  if (!GROQ_API_KEY) {
    throw new Error('GROQ_API_KEY environment variable not set');
  }

  const response = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${GROQ_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        {
          role: 'system',
          content: systemPrompt
        },
        {
          role: 'user',
          content: `Translate to ${LANGUAGES[targetLang].name}:\n\n${text}\n\nProvide ONLY the translation, no explanations.`
        }
      ],
      temperature: 0.3,
      max_tokens: 1000
    })
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Groq API error: ${response.status} - ${error}`);
  }

  const data = await response.json();
  const translation = data.choices[0]?.message?.content?.trim();

  if (!translation) {
    throw new Error('No translation returned from API');
  }

  return translation;
}

/**
 * Process corrupted strings in batches with rate limiting
 */
async function processCorruptedStrings(corruptedStrings, targetLang, systemPrompt) {
  const results = [];
  const total = corruptedStrings.length;

  console.log(`  Found ${total} corrupted strings`);

  for (let i = 0; i < corruptedStrings.length; i += BATCH_SIZE) {
    const batch = corruptedStrings.slice(i, i + BATCH_SIZE);

    console.log(`  Processing batch ${Math.floor(i / BATCH_SIZE) + 1}/${Math.ceil(total / BATCH_SIZE)}...`);

    // Process batch in parallel
    const batchPromises = batch.map(async (item) => {
      try {
        await sleep(RATE_LIMIT_DELAY); // Rate limit
        const translation = await translateText(item.englishValue, targetLang, systemPrompt);
        return {
          path: item.path,
          oldValue: item.value,
          newValue: translation,
          englishValue: item.englishValue
        };
      } catch (error) {
        console.error(`  ❌ Error translating "${item.englishValue.substring(0, 50)}...": ${error.message}`);
        return null;
      }
    });

    const batchResults = await Promise.all(batchPromises);
    results.push(...batchResults.filter(r => r !== null));

    // Progress indicator
    console.log(`  Completed ${Math.min(i + BATCH_SIZE, total)}/${total} translations`);
  }

  return results;
}

/**
 * Fix translations for a single language
 */
async function fixLanguage(langCode) {
  const langConfig = LANGUAGES[langCode];
  console.log(`\n${'='.repeat(60)}`);
  console.log(`Processing ${langConfig.name} (${langCode})`);
  console.log('='.repeat(60));

  // Load files
  const messagesDir = path.join(process.cwd(), 'messages');
  const englishPath = path.join(messagesDir, 'en.json');
  const targetPath = path.join(messagesDir, `${langCode}.json`);

  console.log(`Reading files...`);
  const englishData = JSON.parse(await fs.readFile(englishPath, 'utf8'));
  const targetData = JSON.parse(await fs.readFile(targetPath, 'utf8'));

  // Find corrupted strings
  console.log(`Scanning for corrupted strings...`);
  const corruptedStrings = findCorruptedStrings(targetData, englishData);

  if (corruptedStrings.length === 0) {
    console.log(`✅ No corrupted strings found!`);
    return { langCode, fixed: 0, errors: 0 };
  }

  // Process translations
  console.log(`Translating corrupted strings...`);
  const results = await processCorruptedStrings(corruptedStrings, langCode, langConfig.systemPrompt);

  // Apply fixes
  console.log(`Applying fixes...`);
  let fixedCount = 0;
  for (const result of results) {
    setValueByPath(targetData, result.path, result.newValue);
    fixedCount++;

    // Log the fix
    console.log(`  ✓ Fixed: ${result.path.join('.')}`);
    console.log(`    Old: ${result.oldValue.substring(0, 80)}...`);
    console.log(`    New: ${result.newValue.substring(0, 80)}...`);
  }

  // Save fixed file
  console.log(`Saving fixed file...`);
  await fs.writeFile(
    targetPath,
    JSON.stringify(targetData, null, 2) + '\n',
    { encoding: 'utf8' }
  );

  console.log(`✅ Fixed ${fixedCount} strings in ${langConfig.name}`);

  return {
    langCode,
    fixed: fixedCount,
    errors: corruptedStrings.length - fixedCount
  };
}

/**
 * Main function
 */
async function main() {
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║     Fix Corrupted Translation Strings                      ║');
  console.log('╚════════════════════════════════════════════════════════════╝');

  // Check for API key
  if (!GROQ_API_KEY) {
    console.error('\n❌ Error: GROQ_API_KEY environment variable not set');
    console.error('\nTo get a free API key:');
    console.error('1. Visit https://console.groq.com/');
    console.error('2. Sign up for a free account');
    console.error('3. Generate an API key');
    console.error('4. Set the environment variable:');
    console.error('   Windows: set GROQ_API_KEY=your_key_here');
    console.error('   Linux/Mac: export GROQ_API_KEY=your_key_here');
    process.exit(1);
  }

  const startTime = Date.now();
  const results = [];

  // Process each language
  for (const langCode of Object.keys(LANGUAGES)) {
    try {
      const result = await fixLanguage(langCode);
      results.push(result);
    } catch (error) {
      console.error(`\n❌ Error processing ${langCode}: ${error.message}`);
      results.push({ langCode, fixed: 0, errors: -1 });
    }
  }

  // Summary
  const endTime = Date.now();
  const duration = ((endTime - startTime) / 1000 / 60).toFixed(2);

  console.log('\n' + '='.repeat(60));
  console.log('SUMMARY');
  console.log('='.repeat(60));

  let totalFixed = 0;
  let totalErrors = 0;

  for (const result of results) {
    const lang = LANGUAGES[result.langCode].name;
    if (result.errors === -1) {
      console.log(`${lang} (${result.langCode}): ❌ FAILED`);
    } else {
      console.log(`${lang} (${result.langCode}): ✅ ${result.fixed} fixed, ${result.errors} errors`);
      totalFixed += result.fixed;
      totalErrors += result.errors;
    }
  }

  console.log('='.repeat(60));
  console.log(`Total Fixed: ${totalFixed}`);
  console.log(`Total Errors: ${totalErrors}`);
  console.log(`Duration: ${duration} minutes`);
  console.log('='.repeat(60));

  if (totalErrors > 0) {
    console.log('\n⚠️  Some translations could not be fixed. Please review manually.');
  } else {
    console.log('\n🎉 All corrupted translations have been fixed successfully!');
  }
}

// Run the script
main().catch(error => {
  console.error('\n❌ Fatal error:', error);
  process.exit(1);
});
