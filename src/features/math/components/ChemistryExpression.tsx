import type { ProfileRecord } from '@/shared/lib/schema';
import {
  chemistryParse,
  type ChemistryLine,
  type ChemistryNode,
  type ChemistryPart,
} from '../chemistry-parser';
import { chemistrySpeech } from '../chemistry-speech';
import { mathNotation } from '../math-notation';
import './math.css';

interface ChemistryExpressionProps {
  expression: string;
  numeralSystem: ProfileRecord['numeralSystem'];
}

function hasSymbol({ nodes }: ChemistryLine): boolean {
  return nodes.some(
    (node) => node.type === 'substance' && node.parts.some(({ type }) => type === 'symbol'),
  );
}

/**
 * Draws chemical equations. Those with symbols read from left to right with Western digits, and
 * those in Arabic words from right to left.
 */
export function ChemistryExpression({ expression, numeralSystem }: ChemistryExpressionProps) {
  return (
    <div className="math">
      {chemistryParse(expression).map((line, index) => {
        const isSymbolic = hasSymbol(line);
        // Only the digits are needed: a letter stands for the symbols or the words.
        const { digits } = mathNotation(isSymbolic ? 'x' : 'س', numeralSystem);
        return (
          <div
            key={index}
            role="img"
            aria-label={chemistrySpeech(line.nodes, digits)}
            dir={isSymbolic ? 'ltr' : 'rtl'}
            className="math-line"
          >
            {line.nodes.map((node, nodeIndex) => (
              <ChemistryPiece key={nodeIndex} node={node} digits={digits} />
            ))}
          </div>
        );
      })}
    </div>
  );
}

function ChemistryPiece({
  node,
  digits,
}: {
  node: ChemistryNode;
  digits: (text: string) => string;
}) {
  switch (node.type) {
    case 'substance':
      return (
        <span>
          {node.parts.map((part, index) => (
            <ChemistryPartView key={index} part={part} digits={digits} />
          ))}
        </span>
      );
    case 'plus':
      return <span className="math-operator">+</span>;
    case 'arrow':
      return (
        <span className="chemistry-arrow">
          {node.condition !== '' && <bdi>{node.condition}</bdi>}
          <svg viewBox="0 0 40 12">
            <path d={node.isReversible ? 'M0 4h39l-6-4M40 8H1l6 4' : 'M0 6h38M32 1l7 5-7 5'} />
          </svg>
        </span>
      );
    case 'missing':
      return <span className="math-missing" />;
  }
}

function ChemistryPartView({
  part,
  digits,
}: {
  part: ChemistryPart;
  digits: (text: string) => string;
}) {
  switch (part.type) {
    case 'coefficient':
      return <span className="chemistry-coefficient">{digits(part.text)}</span>;
    case 'count':
      return <sub>{digits(part.text)}</sub>;
    case 'charge':
      return <sup>{`${digits(part.amount)}${part.isPositive ? '+' : '−'}`}</sup>;
    case 'state':
      return <sub>{`(${part.symbol})`}</sub>;
    case 'dot':
      return ' · ';
    case 'symbol':
    case 'bracket':
    case 'text':
      return part.text;
  }
}
