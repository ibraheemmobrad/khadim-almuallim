import type { ProfileRecord } from '@/shared/lib/schema';
import type { Equation } from '../equation';
import { ChemistryExpression } from './ChemistryExpression';
import { MathExpression } from './MathExpression';

interface EquationViewProps {
  equation: Equation;
  numeralSystem: ProfileRecord['numeralSystem'];
}

export function EquationView({ equation, numeralSystem }: EquationViewProps) {
  const Expression = equation.notation === 'chemistry' ? ChemistryExpression : MathExpression;
  return <Expression expression={equation.expression} numeralSystem={numeralSystem} />;
}
