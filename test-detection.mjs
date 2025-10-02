import fs from 'fs/promises';

console.log('Testing detection...\n');

const targetContent = await fs.readFile('messages/de.json', 'utf8');
console.log('1. File content has �?', targetContent.includes('�'));
console.log('2. File content has \\uFFFD?', targetContent.includes('\uFFFD'));

const targetData = JSON.parse(targetContent);
console.log('3. After JSON parse, pageDescription has �?', targetData.gpuTest.pageDescription.includes('�'));
console.log('4. After JSON parse, pageDescription has \\uFFFD?', targetData.gpuTest.pageDescription.includes('\uFFFD'));

console.log('\n5. Actual value:', targetData.gpuTest.pageDescription.substring(65, 85));

// Check character codes
const text = targetData.gpuTest.pageDescription;
const replacementIndex = text.indexOf('F') + 1;
console.log('\n6. Character code at corruption:', text.charCodeAt(replacementIndex).toString(16));
console.log('7. Expected \\uFFFD code:', '\uFFFD'.charCodeAt(0).toString(16));
console.log('8. Expected � code:', '�'.charCodeAt(0).toString(16));
