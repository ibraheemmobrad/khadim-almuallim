import { anyWord } from '@/shared/lib/arabic-pattern';
import { westernDigits } from '@/shared/lib/typed-number';

const ELEMENTS = new Set(
  (
    'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se ' +
    'Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb ' +
    'Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm ' +
    'Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'
  ).split(' '),
);

export type ChemistryPart =
  /** How many of the whole substance, before it. */
  | { type: 'coefficient'; text: string }
  | { type: 'symbol'; text: string }
  /** How many atoms of the part before it. */
  | { type: 'count'; text: string }
  | { type: 'charge'; amount: string; isPositive: boolean }
  | { type: 'state'; symbol: ChemistryState }
  | { type: 'bracket'; text: '(' | ')' | '[' | ']' }
  /** Joins water to a crystal. */
  | { type: 'dot' }
  /** Arabic names, or anything the app does not know. */
  | { type: 'text'; text: string };

export type ChemistryNode =
  | { type: 'substance'; parts: ChemistryPart[] }
  | { type: 'plus' }
  | { type: 'arrow'; isReversible: boolean; condition: string }
  | { type: 'missing' };

export type ChemistryState = 's' | 'l' | 'g' | 'aq';

export interface ChemistryLine {
  nodes: ChemistryNode[];
  /** False when a substance is missing or a bracket has no partner. */
  isComplete: boolean;
  /** Latin letters that are not the symbol of an element, such as "h" or "Xy". */
  unknownSymbols: string[];
}

const wordEnd = '(?![\\p{L}\\p{M}])';
const SPACES = /\s+/uy;
const REVERSIBLE = new RegExp(
  `<[-=]+>|⇌|⇄|↔|${anyWord('تفاعل عكسي', 'تفاعل منعكس', 'ينتج ويعود', 'اتزان')}${wordEnd}`,
  'uy',
);
const FORWARD = new RegExp(
  `[-=]+>|→|=|${anyWord('ينتج عنه', 'ينتج', 'يعطي', 'يتكون', 'سهم')}${wordEnd}`,
  'uy',
);
const CONDITION = /\s*\[([^\]]*)\]/uy;
const PLUS = new RegExp(`\\+|${anyWord('زائد')}${wordEnd}`, 'uy');
const STATE = /\((aq|s|l|g)\)/uy;
const WRITTEN_CHARGE = /\^(\d*)([+−-])/uy;
const SPACED_CHARGE = /\s+(\d+)([+−-])(?=\s|$)/uy;
// A plus beside a symbol is its charge only when the substance ends there.
const ATTACHED_CHARGE = /(?<!\s)([+−-])(?=\s*(?:$|[+→⇌=<)\]]|-+>|\(|\p{Script=Arabic}))/uy;
const SPOKEN_CHARGE = new RegExp(`\\s*(${anyWord('موجب')}|${anyWord('سالب')})${wordEnd}`, 'uy');
const NUMBER = /\d+(?:[./]\d+)?/uy;
const COUNT = /\d+/uy;
const BRACKET = /[()[\]]/uy;
const DOT = /[·•*.]/uy;
const ELECTRON = /e(?![a-z])/uy;
const LATIN = /\p{Script=Latin}\p{Ll}*/uy;
const ARABIC = /[\p{Script=Arabic}\p{M}]+/uy;

class ChemistryReader {
  readonly #text: string;
  #position = 0;
  #parts: ChemistryPart[] = [];
  readonly #nodes: ChemistryNode[] = [];
  readonly #unknownSymbols: string[] = [];
  #openBrackets = 0;
  #isComplete = true;

  constructor(line: string) {
    this.#text = westernDigits(line);
  }

  read(): ChemistryLine {
    while (this.#position < this.#text.length) this.#next();
    this.#substanceEnd();
    if (this.#openBrackets > 0) this.#isComplete = false;
    return {
      nodes: this.#nodes,
      isComplete: this.#isComplete,
      unknownSymbols: this.#unknownSymbols,
    };
  }

  #take(pattern: RegExp): RegExpExecArray | null {
    pattern.lastIndex = this.#position;
    const match = pattern.exec(this.#text);
    if (match) this.#position = pattern.lastIndex;
    return match;
  }

  #substanceEnd(): void {
    if (this.#parts.length === 0) {
      this.#nodes.push({ type: 'missing' });
      this.#isComplete = false;
    } else {
      this.#nodes.push({ type: 'substance', parts: this.#parts });
      this.#parts = [];
    }
  }

  #next(): void {
    if (this.#parts.length > 0 && this.#chargeRead()) return;
    if (this.#take(SPACES)) return;
    const reversible = this.#take(REVERSIBLE);
    if (reversible ?? this.#take(FORWARD)) {
      this.#substanceEnd();
      const condition = this.#take(CONDITION)?.[1]?.trim() ?? '';
      this.#nodes.push({ type: 'arrow', isReversible: reversible !== null, condition });
      return;
    }
    if (this.#take(PLUS)) {
      this.#substanceEnd();
      this.#nodes.push({ type: 'plus' });
      return;
    }
    this.#partRead();
  }

  #chargeRead(): boolean {
    const numbered = this.#take(WRITTEN_CHARGE) ?? this.#take(SPACED_CHARGE);
    if (numbered) {
      this.#parts.push({
        type: 'charge',
        amount: numbered[1] ?? '',
        isPositive: numbered[2] === '+',
      });
      return true;
    }
    const attached = this.#take(ATTACHED_CHARGE);
    if (attached) {
      // "Ca2+" means two charges: an ion of one element has no count of atoms before its sign.
      const [symbol, count] = this.#parts.filter(({ type }) => type !== 'coefficient');
      let amount = '';
      if (symbol?.type === 'symbol' && count?.type === 'count' && count === this.#parts.at(-1)) {
        amount = count.text;
        this.#parts.pop();
      }
      this.#parts.push({ type: 'charge', amount, isPositive: attached[1] === '+' });
      return true;
    }
    const spoken = this.#take(SPOKEN_CHARGE);
    if (!spoken) return false;
    this.#take(SPACES);
    const amount = this.#take(COUNT)?.[0] ?? '';
    this.#parts.push({ type: 'charge', amount, isPositive: spoken[1]?.startsWith('م') ?? true });
    return true;
  }

  #partRead(): void {
    const previous = this.#parts.at(-1);
    const isStart = !previous || previous.type === 'dot';
    const number = isStart ? this.#take(NUMBER) : this.#take(COUNT);
    if (number) {
      this.#parts.push({ type: isStart ? 'coefficient' : 'count', text: number[0] });
      return;
    }
    const state = this.#take(STATE)?.[1];
    if (state) {
      this.#parts.push({ type: 'state', symbol: state as ChemistryState });
      return;
    }
    const bracket = this.#take(BRACKET)?.[0] as '(' | ')' | '[' | ']' | undefined;
    if (bracket) {
      this.#openBrackets += bracket === '(' || bracket === '[' ? 1 : -1;
      if (this.#openBrackets < 0) {
        this.#isComplete = false;
        this.#openBrackets = 0;
      }
      this.#parts.push({ type: 'bracket', text: bracket });
      return;
    }
    if (!isStart && this.#take(DOT)) {
      this.#parts.push({ type: 'dot' });
      return;
    }
    this.#nameRead();
  }

  #nameRead(): void {
    for (const length of [2, 1]) {
      const symbol = this.#text.slice(this.#position, this.#position + length);
      if (!ELEMENTS.has(symbol)) continue;
      this.#position += length;
      this.#parts.push({ type: 'symbol', text: symbol });
      return;
    }
    const electron = this.#take(ELECTRON);
    if (electron) {
      this.#parts.push({ type: 'symbol', text: electron[0] });
      return;
    }
    const latin = this.#take(LATIN)?.[0];
    if (latin) this.#unknownSymbols.push(latin);
    const arabic = latin ? undefined : this.#take(ARABIC)?.[0];
    const previous = this.#parts.at(-1);
    if (arabic && previous?.type === 'text') {
      previous.text += ` ${arabic}`;
      return;
    }
    let text = latin ?? arabic;
    if (!text) {
      [text = ''] = this.#text.slice(this.#position);
      this.#position += text.length;
    }
    this.#parts.push({ type: 'text', text });
  }
}

/** Reads chemical equations, one on each line. Empty lines are skipped. */
export function chemistryParse(expression: string): ChemistryLine[] {
  return expression
    .split('\n')
    .filter((line) => line.trim() !== '')
    .map((line) => new ChemistryReader(line).read());
}
