import { readFileSync } from 'node:fs';
try {
  if (readFileSync('public/materials/invoice-demo.pdf').subarray(0, 5).toString() !== '%PDF-') throw new Error('это не PDF');
  console.log('Счёт на месте');
} catch (e) { console.error('Нет корректного public/materials/invoice-demo.pdf:', e.message); process.exit(1); }
