import { t } from '@/shared/lib/i18n';
import type { MathNode } from './math-parser';

const SYMBOL_KEYS = {
  '+': 'math.plus',
  '−': 'math.minus',
  '±': 'math.plusMinus',
  '×': 'math.times',
  '÷': 'math.dividedBy',
  '=': 'math.equals',
  '≠': 'math.notEqual',
  '≈': 'math.almostEqual',
  '>': 'math.greater',
  '<': 'math.less',
  '≥': 'math.greaterOrEqual',
  '≤': 'math.lessOrEqual',
  '%': 'math.percent',
  '°': 'math.degrees',
} as const;

/** Says where long parts end, so that the listener knows what belongs together. */
function nodeSpeech(node: MathNode, digits: (text: string) => string): string {
  const speak = (nodes: MathNode[]) => mathSpeech(nodes, digits);
  switch (node.type) {
    case 'number':
      return digits(node.text);
    case 'name':
      return node.text === 'π' ? t('math.pi') : node.text;
    case 'other':
      return node.text;
    case 'operator':
      return t(SYMBOL_KEYS[node.symbol]);
    case 'sign':
      return t(node.symbol === '−' ? 'math.negative' : SYMBOL_KEYS[node.symbol]);
    case 'postfix':
      return `${speak([node.base])} ${t(SYMBOL_KEYS[node.symbol])}`;
    case 'power': {
      const base = speak([node.base]);
      const exponent = speak(node.exponent);
      const [first] = node.exponent;
      if (node.exponent.length > 1) return t('math.longPower', { base, exponent });
      if (first?.type === 'number' && first.text === '2') return t('math.squared', { base });
      if (first?.type === 'number' && first.text === '3') return t('math.cubed', { base });
      return t('math.power', { base, exponent });
    }
    case 'fraction': {
      const isShort = node.numerator.length === 1 && node.denominator.length === 1;
      return t(isShort ? 'math.fraction' : 'math.longFraction', {
        numerator: speak(node.numerator),
        denominator: speak(node.denominator),
      });
    }
    case 'root': {
      const radicand = speak(node.radicand);
      if (node.radicand.length === 1) {
        return t(node.index === 3 ? 'math.cubeRoot' : 'math.root', { radicand });
      }
      return t(node.index === 3 ? 'math.longCubeRoot' : 'math.longRoot', { radicand });
    }
    case 'group':
      return t('math.group', { content: speak(node.content) });
    case 'missing':
      return t('math.missing');
  }
}

/** The equation in words, for screen readers. */
export function mathSpeech(nodes: MathNode[], digits: (text: string) => string): string {
  return nodes.map((node) => nodeSpeech(node, digits)).join(' ');
}
