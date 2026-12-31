// Adds one more taco to the menu, just after the birria.
import { readFileSync, writeFileSync } from 'node:fs';

const menu = 'src/tacos.ts';
const taco = `  {
    id: 'quesabirria',
    name: 'Quesabirria',
    price: '$6.00',
    image: '/tacos/birria.webp',
    alt: 'Shredded beef and melted cheese in a crisp folded tortilla',
  },
`;
const text = readFileSync(menu, 'utf8');
writeFileSync(menu, text.replace(/(?=  \{\n    id: 'pollo-asado')/, taco));
console.log('Added Quesabirria to the menu.');
