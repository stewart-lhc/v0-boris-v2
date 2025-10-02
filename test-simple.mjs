import fs from 'fs/promises';

const enData = JSON.parse(await fs.readFile('messages/en.json', 'utf8'));
const deData = JSON.parse(await fs.readFile('messages/de.json', 'utf8'));

console.log('Testing direct access:');
console.log('DE gpuTest.pageDescription has �?', deData.gpuTest.pageDescription.includes('�'));
console.log('EN gpuTest.pageDescription type:', typeof enData.gpuTest.pageDescription);
console.log('EN gpuTest.pageDescription value:', enData.gpuTest.pageDescription.substring(0, 50));

console.log('\nTesting from root:');
console.log('DE root is object?', typeof deData === 'object');
console.log('DE.gpuTest exists?', 'gpuTest' in deData);
console.log('DE.gpuTest is object?', typeof deData.gpuTest === 'object');
console.log('DE.gpuTest.pageDescription exists?', 'pageDescription' in deData.gpuTest);
console.log('DE.gpuTest.pageDescription type:', typeof deData.gpuTest.pageDescription);

console.log('\nEN.gpuTest exists?', 'gpuTest' in enData);
console.log('EN.gpuTest is object?', typeof enData.gpuTest === 'object');
console.log('EN.gpuTest.pageDescription exists?', 'pageDescription' in enData.gpuTest);
console.log('EN.gpuTest.pageDescription type:', typeof enData.gpuTest.pageDescription);
