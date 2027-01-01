import { t } from '@/shared/lib/i18n';
import type { ChemistryNode, ChemistryPart } from './chemistry-parser';

const STATE_KEYS = {
  s: 'chemistry.solid',
  l: 'chemistry.liquid',
  g: 'chemistry.gas',
  aq: 'chemistry.aqueous',
} as const;

function partSpeech(part: ChemistryPart, digits: (text: string) => string): string {
  switch (part.type) {
    case 'coefficient':
    case 'count':
      return digits(part.text);
    case 'symbol':
    case 'text':
      return part.text;
    case 'charge': {
      const sign = t(part.isPositive ? 'chemistry.positive' : 'chemistry.negative');
      return part.amount === '' ? sign : `${sign} ${digits(part.amount)}`;
    }
    case 'state':
      return t(STATE_KEYS[part.symbol]);
    case 'bracket':
      return t(
        part.text === '(' || part.text === '[' ? 'chemistry.openBracket' : 'chemistry.closeBracket',
      );
    case 'dot':
      return t('chemistry.dot');
  }
}

/** The equation in words, for screen readers. Every symbol is said alone: CO is not Co. */
export function chemistrySpeech(nodes: ChemistryNode[], digits: (text: string) => string): string {
  return nodes
    .map((node) => {
      switch (node.type) {
        case 'substance':
          return node.parts.map((part) => partSpeech(part, digits)).join(' ');
        case 'plus':
          return t('math.plus');
        case 'arrow': {
          const arrow = t(node.isReversible ? 'chemistry.reversible' : 'chemistry.yields');
          return node.condition === ''
            ? arrow
            : `${arrow} ${t('chemistry.condition', { condition: node.condition })}`;
        }
        case 'missing':
          return t('math.missing');
      }
    })
    .join(' ');
}
