import type { EditableContent } from '@/features/documents';
import { languageDirection } from '@/shared/lib/language';
import { t } from '@/shared/lib/i18n';

type SubjectContent = Extract<
  EditableContent,
  {
    type:
      | 'hadith'
      | 'grammarAnalysis'
      | 'solutionSteps'
      | 'experiment'
      | 'vocabulary'
      | 'foreignText'
      | 'timeline'
      | 'code';
  }
>;

/** Blocks that serve one subject. Parts that are not written do not appear. */
export function PaperSubject({ content }: { content: SubjectContent }) {
  switch (content.type) {
    case 'hadith':
      return (
        <figure className="paper-hadith">
          {content.narrator.trim() !== '' && (
            <p className="paper-hadith-narrator">{content.narrator}</p>
          )}
          <p className="paper-hadith-text">{content.text}</p>
          {content.source.trim() !== '' && <figcaption>{content.source}</figcaption>}
        </figure>
      );
    case 'grammarAnalysis':
      return (
        <PaperPairs
          firstTitle={t('subjects.word')}
          secondTitle={t('subjects.analysis')}
          pairs={content.rows.map(({ word, analysis }) => [word, analysis])}
        />
      );
    case 'vocabulary':
      return (
        <PaperPairs
          firstTitle={t('subjects.word')}
          secondTitle={t('subjects.meaning')}
          firstLanguageCode={content.languageCode}
          pairs={content.entries.map(({ term, meaning }) => [term, meaning])}
        />
      );
    case 'solutionSteps':
      return (
        <div className="paper-steps">
          <LabelledText label={t('subjects.problem')} text={content.problem} />
          <LabelledList label={t('subjects.solution')} items={content.steps} isOrdered />
          <LabelledText label={t('subjects.answer')} text={content.answer} />
        </div>
      );
    case 'experiment':
      return (
        <div className="paper-experiment">
          {content.title.trim() !== '' && (
            <p className="paper-passage-title">
              {t('subjects.experimentName', { title: content.title })}
            </p>
          )}
          <LabelledList label={t('subjects.materials')} items={content.materials} />
          <LabelledList label={t('subjects.steps')} items={content.steps} isOrdered />
          <LabelledText label={t('subjects.observation')} text={content.observation} />
          <LabelledText label={t('subjects.conclusion')} text={content.conclusion} />
        </div>
      );
    case 'foreignText':
      return (
        <div lang={content.languageCode} dir={languageDirection(content.languageCode)}>
          <p className="paper-text">{content.text}</p>
        </div>
      );
    case 'timeline':
      return (
        <ol className="paper-timeline">
          {content.events.map(({ date, description }, index) => (
            <li key={index}>
              <b>{date}</b> <span>{description}</span>
            </li>
          ))}
        </ol>
      );
    case 'code':
      return (
        <div className="paper-code">
          {content.languageName.trim() !== '' && (
            <p className="paper-label">{content.languageName}</p>
          )}
          <pre dir="ltr">
            <code>{content.code}</code>
          </pre>
        </div>
      );
  }
}

function LabelledText({ label, text }: { label: string; text: string }) {
  if (text.trim() === '') return null;
  return (
    <div>
      <p className="paper-label">{label}</p>
      <p className="paper-text">{text}</p>
    </div>
  );
}

interface LabelledListProps {
  label: string;
  items: string[];
  isOrdered?: boolean;
}

function LabelledList({ label, items, isOrdered = false }: LabelledListProps) {
  if (items.length === 0) return null;
  const ListTag = isOrdered ? 'ol' : 'ul';
  return (
    <div>
      <p className="paper-label">{label}</p>
      <ListTag>
        {items.map((item, index) => (
          <li key={index}>
            <bdi>{item}</bdi>
          </li>
        ))}
      </ListTag>
    </div>
  );
}

interface PaperPairsProps {
  firstTitle: string;
  secondTitle: string;
  firstLanguageCode?: string;
  pairs: [string, string][];
}

function PaperPairs({ firstTitle, secondTitle, firstLanguageCode, pairs }: PaperPairsProps) {
  return (
    <table className="paper-pairs">
      <thead>
        <tr>
          <th scope="col">{firstTitle}</th>
          <th scope="col">{secondTitle}</th>
        </tr>
      </thead>
      <tbody>
        {pairs.map(([first, second], index) => (
          <tr key={index}>
            <td>
              <bdi lang={firstLanguageCode}>{first}</bdi>
            </td>
            <td>{second}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
