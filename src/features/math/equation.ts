import type { BlockContent } from '@/shared/lib/schema';
import { chemistryParse } from './chemistry-parser';
import { mathParse } from './math-parser';

export type Equation = Pick<Extract<BlockContent, { type: 'equation' }>, 'notation' | 'expression'>;

export interface EquationReport {
  isWritten: boolean;
  isComplete: boolean;
  /** Letters in a chemical equation that are not the symbol of an element. */
  unknownSymbols: string[];
}

/** What a sighted person would notice by looking at the equation. */
export function equationCheck({ notation, expression }: Equation): EquationReport {
  const lines = notation === 'chemistry' ? chemistryParse(expression) : mathParse(expression);
  return {
    isWritten: lines.length > 0,
    isComplete: lines.every((line) => line.isComplete),
    unknownSymbols: lines.flatMap((line) => ('unknownSymbols' in line ? line.unknownSymbols : [])),
  };
}
