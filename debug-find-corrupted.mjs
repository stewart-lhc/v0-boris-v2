import fs from 'fs/promises';

const data = JSON.parse(await fs.readFile('messages/de.json', 'utf8'));

function find(obj, path = []) {
  let found = [];
  for (const [k, v] of Object.entries(obj)) {
    if (typeof v === 'string' && (v.includes('�') || v.includes('\uFFFD'))) {
      found.push({path: [...path, k].join('.'), value: v.substring(0, 80)});
    } else if (Array.isArray(v)) {
      v.forEach((item, index) => {
        if (typeof item === 'string' && (item.includes('�') || item.includes('\uFFFD'))) {
          found.push({path: [...path, k, `[${index}]`].join('.'), value: item.substring(0, 80)});
        } else if (typeof item === 'object' && item !== null) {
          found.push(...find(item, [...path, k, `[${index}]`]));
        }
      });
    } else if (typeof v === 'object' && v !== null) {
      found.push(...find(v, [...path, k]));
    }
  }
  return found;
}

const results = find(data);
console.log('Found corrupted:', results.length);
results.slice(0, 10).forEach(r => {
  console.log(`\n${r.path}:`);
  console.log(`  ${r.value}...`);
});
