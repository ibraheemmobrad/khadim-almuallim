import {
  mathTokensRead,
  type MathToken,
  type Operator,
  type Postfix,
  type Relation,
} from './math-tokens';

export type MathNode =
  | { type: 'number' | 'name' | 'other'; text: string }
  | { type: 'operator'; symbol: Operator | Relation }
  /** A minus or plus that belongs to the number after it. */
  | { type: 'sign'; symbol: Operator }
  | { type: 'postfix'; base: MathNode; symbol: Exclude<Postfix, '²' | '³'> }
  | { type: 'power'; base: MathNode; exponent: MathNode[] }
  | { type: 'fraction'; numerator: MathNode[]; denominator: MathNode[] }
  | { type: 'root'; index: 2 | 3; radicand: MathNode[] }
  | { type: 'group'; content: MathNode[] }
  /** Something is missing here, such as the number after a plus. */
  | { type: 'missing' };

export interface MathLine {
  nodes: MathNode[];
  /** False when a part is missing or a bracket has no partner. */
  isComplete: boolean;
}

const FACTOR_TYPES: MathToken['type'][] = ['number', 'name', 'other', 'open', 'root'];

const EXPONENTS = { '²': '2', '³': '3' } as const;

/** Brackets that only say what belongs together are not needed around these parts. */
function withoutBrackets(nodes: MathNode[]): MathNode[] {
  const [first] = nodes;
  return nodes.length === 1 && first?.type === 'group' ? first.content : nodes;
}

/**
 * Reads one line by these rules, from the tightest to the loosest: powers and roots, things written
 * beside each other, fractions, then the other operators and relations.
 */
class MathReader {
  readonly #tokens: MathToken[];
  #position = 0;
  #isComplete = true;

  constructor(tokens: MathToken[]) {
    this.#tokens = tokens;
  }

  read(): MathLine {
    const nodes = this.#row();
    for (;;) {
      if (!this.#peek()) return { nodes, isComplete: this.#isComplete };
      // Only a bracket that was never opened stops a row before its end.
      this.#position += 1;
      this.#isComplete = false;
      nodes.push({ type: 'other', text: ')' }, ...this.#rowAfterBracket());
    }
  }

  #peek(): MathToken | undefined {
    return this.#tokens[this.#position];
  }

  #rowAfterBracket(): MathNode[] {
    const next = this.#peek();
    return !next || next.type === 'close' ? [] : this.#row();
  }

  #missing(): MathNode {
    this.#isComplete = false;
    return { type: 'missing' };
  }

  /** Everything up to the end of the line or to a closing bracket. */
  #row(): MathNode[] {
    const nodes: MathNode[] = [];
    // Where the current side of the relation begins, for "الكل على".
    let sideStart = 0;
    nodes.push(...this.#term());
    for (let token = this.#peek(); token && token.type !== 'close'; token = this.#peek()) {
      if (token.type === 'operator' || token.type === 'relation') {
        this.#position += 1;
        nodes.push({ type: 'operator', symbol: token.symbol });
        if (token.type === 'relation') sideStart = nodes.length;
      } else if (token.type === 'wholeFraction') {
        this.#position += 1;
        const numerator = nodes.splice(sideStart);
        nodes.push({ type: 'fraction', numerator, denominator: withoutBrackets(this.#product()) });
        continue;
      }
      nodes.push(...this.#term());
    }
    return nodes;
  }

  /** Products and fractions, with a sign before them when there is one. */
  #term(): MathNode[] {
    const token = this.#peek();
    if (token?.type === 'operator' && ['+', '−', '±'].includes(token.symbol)) {
      this.#position += 1;
      return [{ type: 'sign', symbol: token.symbol }, ...this.#term()];
    }
    let nodes = this.#product();
    while (this.#peek()?.type === 'fraction') {
      this.#position += 1;
      const numerator = withoutBrackets(nodes);
      nodes = [{ type: 'fraction', numerator, denominator: withoutBrackets(this.#product()) }];
    }
    return nodes;
  }

  /** Factors beside each other, such as 2س. */
  #product(): MathNode[] {
    const factors: MathNode[] = [];
    // A power without a base is read too, so that nothing the teacher wrote is skipped.
    const firstTypes: MathToken['type'][] = [...FACTOR_TYPES, 'postfix', 'power'];
    for (let token = this.#peek(); token; token = this.#peek()) {
      const types = factors.length === 0 ? firstTypes : FACTOR_TYPES;
      if (!types.includes(token.type)) break;
      factors.push(this.#factor());
    }
    return factors.length === 0 ? [this.#missing()] : factors;
  }

  #factor(): MathNode {
    const token = this.#peek();
    if (token?.type === 'root') {
      this.#position += 1;
      return { type: 'root', index: token.index, radicand: withoutBrackets([this.#factor()]) };
    }
    let node = this.#base();
    for (let next = this.#peek(); next; next = this.#peek()) {
      if (next.type === 'postfix') {
        this.#position += 1;
        const { symbol } = next;
        node =
          symbol === '²' || symbol === '³'
            ? { type: 'power', base: node, exponent: [{ type: 'number', text: EXPONENTS[symbol] }] }
            : { type: 'postfix', base: node, symbol };
      } else if (next.type === 'power') {
        this.#position += 1;
        node = { type: 'power', base: node, exponent: this.#exponent() };
      } else {
        break;
      }
    }
    return node;
  }

  #exponent(): MathNode[] {
    const token = this.#peek();
    if (token?.type === 'operator' && token.symbol === '−') {
      this.#position += 1;
      return [{ type: 'sign', symbol: token.symbol }, ...this.#exponent()];
    }
    return withoutBrackets([this.#base()]);
  }

  #base(): MathNode {
    const token = this.#peek();
    switch (token?.type) {
      case 'number':
      case 'name':
      case 'other':
        this.#position += 1;
        return { type: token.type, text: token.text };
      case 'open': {
        this.#position += 1;
        const content = this.#row();
        if (this.#peek()?.type === 'close') this.#position += 1;
        else this.#isComplete = false;
        return { type: 'group', content };
      }
      default:
        return this.#missing();
    }
  }
}

/** Reads an equation, one on each line. Empty lines are skipped. */
export function mathParse(expression: string): MathLine[] {
  return expression
    .split('\n')
    .map(mathTokensRead)
    .filter((tokens) => tokens.length > 0)
    .map((tokens) => new MathReader(tokens).read());
}
