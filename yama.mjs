import fs from 'node:fs';
let s = fs.readFileSync('bot.mjs', 'utf8');
s = s.replace(', ButtonRowBuilder }', ' }');
fs.writeFileSync('bot.mjs', s, 'utf8');
console.log('import duzeltildi:', s.includes('ButtonRowBuilder') ? 'hala var' : 'temiz');
