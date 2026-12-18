import fs from 'node:fs';
const path = new URL('../src/App.tsx', import.meta.url);
let source = fs.readFileSync(path, 'utf8');
source = source.replaceAll('rows="3"', 'rows={3}').replaceAll('rows="4"', 'rows={4}');
fs.writeFileSync(path, source, 'utf8');
console.log('Fixed textarea row types while preserving UTF-8 Arabic text.');
