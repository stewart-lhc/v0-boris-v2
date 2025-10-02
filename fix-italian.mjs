import fs from 'fs';

const inputFile = 'messages/it.json';
const outputFile = 'messages/it.json';

let content = fs.readFileSync(inputFile, 'utf-8');

// Common Italian character encoding fixes
const replacements = {
  // Resolutions
  '1024�1024': '1024×1024',
  '256�256': '256×256',
  '512�512': '512×512',
  '2048�2048': '2048×2048',
  '4096�4096': '4096×4096',
  ' � ': ' • ',

  // Common Italian words
  'pi�': 'più',
  'Pi�': 'Più',
  'pu�': 'può',
  'Pu�': 'Può',
  'gi�': 'già',
  'Gi�': 'Già',
  'cio�': 'cioè',
  'Cio�': 'Cioè',
  'per�': 'però',
  'Per�': 'Però',
  'cos�': 'così',
  'Cos�': 'Così',
  'perch�': 'perché',
  'Perch�': 'Perché',
  'stabilit�': 'stabilità',
  'Stabilit�': 'Stabilità',
  'capacit�': 'capacità',
  'Capacit�': 'Capacità',
  'modalit�': 'modalità',
  'Modalit�': 'Modalità',
  'funzionalit�': 'funzionalità',
  'Funzionalit�': 'Funzionalità',
  'compatibilit�': 'compatibilità',
  'Compatibilit�': 'Compatibilità',
  'attivit�': 'attività',
  'Attivit�': 'Attività',
  'qualit�': 'qualità',
  'Qualit�': 'Qualità',
  'possibilit�': 'possibilità',
  'Possibilit�': 'Possibilità',
  'velocit�': 'velocità',
  'Velocit�': 'Velocità',
  'difficolt�': 'difficoltà',
  'Difficolt�': 'Difficoltà',
  'identit�': 'identità',
  'Identit�': 'Identità',
  'comunit�': 'comunità',
  'Comunit�': 'Comunità',
  'sicurezza�': 'sicurezza',
  'privacy�': 'privacy',
  'criticit�': 'criticità',
  'sensibilit�': 'sensibilità',
  // Additional missing patterns
  'meglio �': 'meglio è',
  "c'�": "c'è",
  '�': 'è',
};

// Sort by length (longest first) to avoid partial matches
const sortedReplacements = Object.entries(replacements).sort((a, b) => b[0].length - a[0].length);

for (const [old, newVal] of sortedReplacements) {
  content = content.split(old).join(newVal);
}

fs.writeFileSync(outputFile, content, 'utf-8');

console.log('✓ Italian encoding issues fixed');

try {
  JSON.parse(content);
  console.log('✓ JSON format validated');
} catch (e) {
  console.error('✗ JSON format error:', e.message);
}
