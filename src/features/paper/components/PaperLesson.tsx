import { writtenLessonParts } from '@/features/documents';
import { t } from '@/shared/lib/i18n';
import type { DocumentRecord } from '@/shared/lib/schema';
import { lessonLines, PART_LAYOUTS } from '../lesson-text';

/** The parts of a lesson plan, each beside its name. Parts not written are left out. */
export function PaperLesson({ document }: { document: DocumentRecord }) {
  const names = writtenLessonParts(document);
  if (document.kind !== 'lessonPlan' || names.length === 0) return null;
  return (
    <div className="paper-lesson">
      {names.map((name) => (
        <div key={name} className="paper-part">
          <h3>{t(`lesson.${name}`)}</h3>
          <PartText text={document.details[name]} layout={PART_LAYOUTS[name]} />
        </div>
      ))}
    </div>
  );
}

interface PartTextProps {
  text: string;
  layout: 'numbered' | 'bulleted' | 'text';
}

function PartText({ text, layout }: PartTextProps) {
  const lines = lessonLines(text);
  if (layout === 'text' || lines.length < 2) {
    return <p className="paper-text">{layout === 'text' ? text.trim() : lines.join('')}</p>;
  }
  const List = layout === 'numbered' ? 'ol' : 'ul';
  return (
    <List>
      {lines.map((line, index) => (
        <li key={index}>{line}</li>
      ))}
    </List>
  );
}
