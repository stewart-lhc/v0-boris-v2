import fs from 'fs/promises';

function getValueByPath(obj, path) {
  let current = obj;
  for (const key of path) {
    if (current === undefined || current === null) return undefined;
    current = current[key];
  }
  return current;
}

let depth = 0;

function findCorruptedStrings(obj, englishObj, currentPath = []) {
  depth++;
  const indent = '  '.repeat(depth);
  const corrupted = [];

  if (!obj || typeof obj !== 'object') {
    depth--;
    return corrupted;
  }

  for (const [key, value] of Object.entries(obj)) {
    const newPath = [...currentPath, key];

    if (depth <= 2) {  // Only log top 2 levels
      console.log(`${indent}Checking: ${newPath.join('.')}`);
    }

    if (typeof value === 'string') {
      if (value.includes('\uFFFD') || value.includes('�')) {
        console.log(`${indent}  → FOUND CORRUPTED: ${newPath.join('.')}`);
        const englishValue = getValueByPath(englishObj, newPath);
        console.log(`${indent}    English type: ${typeof englishValue}`);
        if (englishValue && typeof englishValue === 'string') {
          corrupted.push({
            path: newPath,
            jsonPath: newPath.join('.'),
            currentValue: value,
            englishValue: englishValue
          });
          console.log(`${indent}    ✓ ADDED`);
        } else {
          console.log(`${indent}    ✗ SKIPPED`);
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
      if (depth <= 2) {
        console.log(`${indent}  → Nested object, English type: ${typeof englishValue}`);
      }
      if (englishValue && typeof englishValue === 'object') {
        corrupted.push(...findCorruptedStrings(value, englishValue, newPath));
      }
    }
  }

  depth--;
  return corrupted;
}

const enData = JSON.parse(await fs.readFile('messages/en.json', 'utf8'));
const deData = JSON.parse(await fs.readFile('messages/de.json', 'utf8'));

console.log('Tracing findCorruptedStrings:\n');
const result = findCorruptedStrings(deData, enData);
console.log(`\nFinal result: ${result.length} corrupted strings found`);
if (result.length > 0) {
  console.log('\nFirst 3:');
  result.slice(0, 3).forEach(r => console.log(`  - ${r.jsonPath}`));
}
