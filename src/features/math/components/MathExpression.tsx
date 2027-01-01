import { Fragment } from 'react';
import type { ProfileRecord } from '@/shared/lib/schema';
import { mathLineNotation } from '../math-notation';
import { mathParse, type MathNode } from '../math-parser';
import { mathSpeech } from '../math-speech';
import './math.css';

interface MathExpressionProps {
  expression: string;
  numeralSystem: ProfileRecord['numeralSystem'];
}

/** Draws the equations, one on each line. Screen readers get each one in words. */
export function MathExpression({ expression, numeralSystem }: MathExpressionProps) {
  return (
    <div className="math">
      {expression.split('\n').map((line, index) => {
        const { direction, digits } = mathLineNotation(line, expression, numeralSystem);
        // An empty line has no equation.
        return mathParse(line).map(({ nodes }) => (
          <div
            key={index}
            role="img"
            aria-label={mathSpeech(nodes, digits)}
            dir={direction}
            className="math-line"
          >
            <MathRow nodes={nodes} digits={digits} />
          </div>
        ));
      })}
    </div>
  );
}

interface MathRowProps {
  nodes: MathNode[];
  digits: (text: string) => string;
}

function MathRow({ nodes, digits }: MathRowProps) {
  return nodes.map((node, index) => (
    <Fragment key={index}>
      <MathPart node={node} digits={digits} />
    </Fragment>
  ));
}

function isTall(nodes: MathNode[]): boolean {
  return nodes.some(
    (node) =>
      node.type === 'fraction' ||
      (node.type === 'group' && isTall(node.content)) ||
      (node.type === 'root' && isTall(node.radicand)) ||
      (node.type === 'power' && isTall([node.base])),
  );
}

function MathPart({ node, digits }: { node: MathNode; digits: (text: string) => string }) {
  switch (node.type) {
    case 'number':
      return <span>{digits(node.text)}</span>;
    case 'name':
      return <span className={/^[a-z]$/i.test(node.text) ? 'italic' : undefined}>{node.text}</span>;
    case 'other':
      return <span>{node.text}</span>;
    case 'operator':
      return <span className="math-operator">{node.symbol}</span>;
    case 'sign':
      return <span>{node.symbol}</span>;
    case 'missing':
      return <span className="math-missing" />;
    case 'postfix':
      return (
        <span className="math-row math-tight">
          <MathPart node={node.base} digits={digits} />
          <span>{node.symbol}</span>
        </span>
      );
    case 'power':
      return (
        <span className="math-row math-tight">
          <MathPart node={node.base} digits={digits} />
          <span className="math-exponent">
            <MathRow nodes={node.exponent} digits={digits} />
          </span>
        </span>
      );
    case 'fraction':
      return (
        <span className="math-fraction">
          <span className="math-row">
            <MathRow nodes={node.numerator} digits={digits} />
          </span>
          <span className="math-row">
            <MathRow nodes={node.denominator} digits={digits} />
          </span>
        </span>
      );
    case 'root':
      return (
        <span className="math-row math-tight">
          {node.index === 3 && <span className="math-root-index">{digits('3')}</span>}
          <svg viewBox="0 0 10 20" preserveAspectRatio="none" className="math-root-sign">
            <path d="M0 12 2.5 10.5 6 19 10 0.5" vectorEffect="non-scaling-stroke" />
          </svg>
          <span className="math-row math-radicand">
            <MathRow nodes={node.radicand} digits={digits} />
          </span>
        </span>
      );
    case 'group': {
      const bracketClassName = isTall(node.content) ? 'math-bracket-tall' : undefined;
      return (
        <span className="math-row">
          <span className={bracketClassName}>(</span>
          <MathRow nodes={node.content} digits={digits} />
          <span className={bracketClassName}>)</span>
        </span>
      );
    }
  }
}
