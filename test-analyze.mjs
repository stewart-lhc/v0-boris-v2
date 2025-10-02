import fs from 'fs/promises';
import path from 'path';

function getValueByPath(obj, path) {
  let current = obj;
  for (const key of path) {
    if (current === undefined || current === null) return undefined;
    current = current[key];
  }
  return current;
}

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

async function test() {
  console.log('Testing German file analysis...\n');

  const englishData = JSON.parse(await fs.readFile('messages/en.json', 'utf8'));
  const targetContent = await fs.readFile('messages/de.json', 'utf8');

  console.log('File has replacement char:', targetContent.includes('\uFFFD') || targetContent.includes('�'));

  const targetData = JSON.parse(targetContent);

  console.log('\nSearching for corrupted strings...');
  const corrupted = findCorruptedStrings(targetData, englishData);

  console.log(`\nFound: ${corrupted.length} corrupted strings`);

  if (corrupted.length > 0) {
    console.log('\nFirst 3 examples:');
    corrupted.slice(0, 3).forEach((item, i) => {
      console.log(`\n${i + 1}. ${item.jsonPath}`);
      console.log(`   Current: ${item.currentValue.substring(0, 80)}...`);
      console.log(`   English: ${item.englishValue.substring(0, 80)}...`);
    });
  }
}

test();
