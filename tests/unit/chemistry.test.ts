import { expect, test } from 'vitest';
import { chemistryParse, type ChemistryNode } from '@/features/math/chemistry-parser';
import { chemistrySpeech } from '@/features/math/chemistry-speech';

/** The structure as text: counts after _, charges after ^, conditions in the arrow. */
function shape(nodes: ChemistryNode[]): string {
  return nodes
    .map((node) => {
      switch (node.type) {
        case 'plus':
          return '+';
        case 'missing':
          return '?';
        case 'arrow':
          return `${node.isReversible ? '<' : ''}-${node.condition}>`;
        case 'substance':
          return node.parts
            .map((part) => {
              switch (part.type) {
                case 'coefficient':
                  return `${part.text}*`;
                case 'count':
                  return `_${part.text}`;
                case 'charge':
                  return `^${part.amount}${part.isPositive ? '+' : '-'}`;
                case 'state':
                  return `{${part.symbol}}`;
                case 'dot':
                  return '.';
                case 'symbol':
                case 'bracket':
                case 'text':
                  return part.text;
              }
            })
            .join('');
      }
    })
    .join(' ');
}

const line = (text: string) => chemistryParse(text)[0];

test.each([
  ['2H2 + O2 -> 2H2O', '2*H_2 + O_2 -> 2*H_2O'],
  ['2H2 زائد O2 ينتج 2H2O', '2*H_2 + O_2 -> 2*H_2O'],
  ['٢H٢ + O٢ = ٢H٢O', '2*H_2 + O_2 -> 2*H_2O'],
  ['CO + Co', 'CO + Co'],
  ['N2+3H2->2NH3', 'N_2 + 3*H_2 -> 2*NH_3'],
  ['Fe + (NH4)2SO4', 'Fe + (NH_4)_2SO_4'],
  ['Ca(OH)2', 'Ca(OH)_2'],
  ['N2 + 3H2 <=> 2NH3', 'N_2 + 3*H_2 <-> 2*NH_3'],
  ['N2 + 3H2 تفاعل عكسي 2NH3', 'N_2 + 3*H_2 <-> 2*NH_3'],
  ['CaCO3 ينتج [حرارة] CaO + CO2', 'CaCO_3 -حرارة> CaO + CO_2'],
  ['NaCl(aq) + AgNO3(aq)', 'NaCl{aq} + AgNO_3{aq}'],
  ['Na+ + Cl- -> NaCl', 'Na^+ + Cl^- -> NaCl'],
  ['Na موجب زائد Cl سالب ينتج NaCl', 'Na^+ + Cl^- -> NaCl'],
  ['Ca2+ + CO3^2-', 'Ca^2+ + CO_3^2-'],
  ['SO4 2-', 'SO_4^2-'],
  ['SO4 سالب 2', 'SO_4^2-'],
  ['Zn -> Zn^2+ + 2e-', 'Zn -> Zn^2+ + 2*e^-'],
  ['CuSO4·5H2O', 'CuSO_4.5*H_2O'],
  ['1/2 O2', '1/2*O_2'],
  ['هيدروجين + غاز الأكسجين ينتج ماء', 'هيدروجين + غاز الأكسجين -> ماء'],
])('reads %s', (text, expected) => {
  expect(shape(line(text)?.nodes ?? [])).toBe(expected);
  expect(line(text)).toMatchObject({ isComplete: true, unknownSymbols: [] });
});

test.each([
  ['2H2 +', '2*H_2 + ?'],
  ['-> H2O', '? -> H_2O'],
  ['Ca(OH', 'Ca(OH'],
  ['OH)2', 'OH)_2'],
])('reports the unfinished %s', (text, expected) => {
  expect(shape(line(text)?.nodes ?? [])).toBe(expected);
  expect(line(text)?.isComplete).toBe(false);
});

test('reports letters that are not elements, and keeps them', () => {
  expect(line('h2o + Xy')).toMatchObject({ unknownSymbols: ['h', 'o', 'Xy'] });
  expect(shape(line('h2o')?.nodes ?? [])).toBe('h_2o');
});

test('any mixture is read to its end', () => {
  const pieces = ['H', '2', '+', '-', '->', '(', ')', '[', ']', '^', '·', 'س', ' ', '؟', 'زائد'];
  let seed = 5;
  for (let round = 0; round < 3000; round += 1) {
    const text = Array.from({ length: 10 }, () => {
      seed = (seed * 16807) % 2147483647;
      return pieces[seed % pieces.length] ?? '';
    }).join('');
    // Conditions are read as one text, so only what stands outside of brackets is counted.
    if (text.includes('[')) continue;
    const shown = chemistryParse(text)
      .map(({ nodes }) => shape(nodes))
      .join('');
    expect(shown.match(/H/g)?.length ?? 0, text).toBe(text.match(/H/g)?.length ?? 0);
    expect(shown.match(/؟/g)?.length ?? 0, text).toBe(text.match(/؟/g)?.length ?? 0);
  }
});

test('says every symbol alone', () => {
  const speak = (text: string) => chemistrySpeech(line(text)?.nodes ?? [], (digits) => digits);
  expect(speak('CO + Co')).toBe('C O زائد Co');
  expect(speak('CaCO3 -> [حرارة] CaO + CO2(g)')).toBe(
    'Ca C O 3 ينتج بوجود حرارة، Ca O زائد C O 2 غاز',
  );
});
