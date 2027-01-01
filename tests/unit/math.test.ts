import { expect, test } from 'vitest';
import { mathLineNotation, mathNotation } from '@/features/math/math-notation';
import { mathParse, type MathNode } from '@/features/math/math-parser';
import { mathSpeech } from '@/features/math/math-speech';

/** The structure as text: fractions in {}, exponents after ^, roots after √. */
function shape(nodes: MathNode[]): string {
  return nodes
    .map((node) => {
      switch (node.type) {
        case 'number':
        case 'name':
        case 'other':
          return node.text;
        case 'operator':
          return ` ${node.symbol} `;
        case 'sign':
          return node.symbol;
        case 'postfix':
          return shape([node.base]) + node.symbol;
        case 'power':
          return `${shape([node.base])}^${shape(node.exponent)}`;
        case 'fraction':
          return `{${shape(node.numerator)}|${shape(node.denominator)}}`;
        case 'root':
          return `${node.index === 3 ? '∛' : '√'}[${shape(node.radicand)}]`;
        case 'group':
          return `(${shape(node.content)})`;
        case 'missing':
          return '?';
      }
    })
    .join('');
}

const read = (text: string) => mathParse(text).map(({ nodes }) => shape(nodes));

test.each([
  // Words as they are dictated, and the same in signs.
  ['س تربيع زائد ٣ يساوي ١٢', 'س^2 + 3 = 12'],
  ['س² + ٣ = ١٢', 'س^2 + 3 = 12'],
  ['x^2 - 4x + 4 = 0', 'x^2 − 4x + 4 = 0'],
  ['سين زائد صاد أكبر من أو يساوي خمسة', 'س + ص ≥ 5'],
  ['٣ على ٤ زائد ١ على ٤ يساوي ١', '{3|4} + {1|4} = 1'],
  ['2س على 3', '{2س|3}'],
  ['(س + 1) / (س - 1)', '{س + 1|س − 1}'],
  ['(س + 1)(س - 1)', '(س + 1)(س − 1)'],
  ['ص يساوي س زائد 1 الكل على 2', 'ص = {س + 1|2}'],
  ['جذر ٩ زائد ١', '√[9] + 1'],
  ['الجذر التربيعي ل قوس س زائد ١ أغلق القوس', '√[س + 1]'],
  ['الجذر التكعيبي ٨ يساوي ٢', '∛[8] = 2'],
  ['٢ ضرب قوس س زائد ١ أغلق القوس', '2 × (س + 1)'],
  ['١٠ أس ناقص ٣', '10^−3'],
  ['س أس قوس ن زائد ١ قوس مغلق', 'س^ن + 1'],
  ['سالب ٥ ناقص ٣', '−5 − 3'],
  ['٣ فاصلة ٥ في ٢', '3.5 × 2'],
  ['٢٠ في المئة', '20%'],
  ['٣٠ تقسيم ٥ لا يساوي ٧', '30 ÷ 5 ≠ 7'],
  ['مساحة المربع = طول الضلع تربيع', 'مساحة المربع = طول الضلع^2'],
  ['الزاوية = ٩٠ درجة', 'الزاوية = 90°'],
  ['س = ؟', 'س = ؟'],
  ['sin x', 'sinx'],
])('reads %s', (text, expected) => {
  expect(read(text)).toEqual([expected]);
  expect(mathParse(text).every(({ isComplete }) => isComplete)).toBe(true);
});

test('reads one equation from every line', () => {
  expect(read('س = ٢\n\nص = ٣\n')).toEqual(['س = 2', 'ص = 3']);
});

test.each([
  ['٣ زائد', '3 + ?'],
  ['س على', '{س|?}'],
  ['(س + ١', '(س + 1)'],
  ['س + ١)', 'س + 1)'],
  ['تربيع', '?^2'],
  ['^ ^ ٢', '?^?^2'],
  ['/ ٢', '{?|2}'],
  ['الكل على ٢', '{?|2}'],
  [') ( ) =', '?)(?) = ?'],
])('keeps the unfinished %s and reports it', (text, expected) => {
  const [line] = mathParse(text);
  expect(shape(line?.nodes ?? [])).toBe(expected);
  expect(line?.isComplete).toBe(false);
});

test('any mixture of words and signs is read to its end', () => {
  const words = ['ص', '٢', 'على', 'الكل على', 'أس', 'تربيع', 'جذر', '(', ')', '+', '=', '%', '؟'];
  let seed = 11;
  for (let round = 0; round < 3000; round += 1) {
    const text = Array.from({ length: 9 }, () => {
      seed = (seed * 16807) % 2147483647;
      return words[seed % words.length] ?? '';
    }).join(' ');
    const shown = read(text).join('');
    const count = (source: string, sign: RegExp) => source.match(sign)?.length ?? 0;
    expect(count(shown, /ص/g), text).toBe(count(text, /ص/g));
    expect(count(shown, /؟/g), text).toBe(count(text, /؟/g));
  }
});

test('says equations without doubt about what belongs together', () => {
  const speak = (text: string) =>
    mathSpeech(mathParse(text)[0]?.nodes ?? [], mathNotation(text, 'arab').digits);
  expect(speak('س^2 + 3 = 12')).toBe('س تربيع زائد ٣ يساوي ١٢');
  expect(speak('3/4')).toBe('٣ على ٤');
  expect(speak('(س+1)/2')).toBe('كسر بسطه س زائد ١، ومقامه ٢، نهاية الكسر،');
  expect(speak('√(س+1)')).toBe('جذر س زائد ١، نهاية الجذر،');
});

test('chooses the direction and the digits from the letters', () => {
  expect(mathNotation('x زائد 1', 'arab').direction).toBe('ltr');
  expect(mathNotation('x + 1', 'arab').digits('1.5')).toBe('1.5');
  expect(mathNotation('س + 1', 'latn').direction).toBe('rtl');
  expect(mathNotation('3 زائد 2', 'latn').direction).toBe('ltr');
  expect(mathNotation('3 زائد 2', 'arab').direction).toBe('rtl');
  expect(mathNotation('3', 'arab').digits('1.5')).toBe('١٫٥');
});

test('every line has its own direction, and lines without letters follow the others', () => {
  const expression = 'x = 2\nس = ٢\n٢ + ٢';
  const directionOf = (line: string, all: string) => mathLineNotation(line, all, 'arab').direction;
  expect(directionOf('x = 2', expression)).toBe('ltr');
  expect(directionOf('س = ٢', expression)).toBe('rtl');
  expect(directionOf('٢ + ٢', 'x = 2\n٢ + ٢')).toBe('ltr');
  expect(directionOf('٢ + ٢', 'س = ٢\n٢ + ٢')).toBe('rtl');
});
