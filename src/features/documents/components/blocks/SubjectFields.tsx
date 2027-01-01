import { useLiveQuery } from 'dexie-react-hooks';
import { EquationFields } from '@/features/math';
import { profileRead } from '@/features/profile';
import { QuranFields } from '@/features/quran';
import { formatNumber } from '@/shared/lib/format';
import { t } from '@/shared/lib/i18n';
import { TextAreaField, TextField } from '@/shared/ui';
import type { SubjectType } from '../../block-catalog';
import { versesParse, versesText } from '../../poetry';
import type { BlockFieldsProps, ContentOf } from './block-fields-props';
import { CodeFields, ForeignTextFields, HadithFields, VocabularyFields } from './LanguageFields';
import { PairsField } from './PairsField';
import { ExperimentFields, SolutionStepsFields } from './ScienceFields';

/** The fields of the blocks that serve one subject. */
export function SubjectFields({ content, onChange }: BlockFieldsProps<ContentOf<SubjectType>>) {
  const profile = useLiveQuery(profileRead);
  switch (content.type) {
    case 'quranVerses':
      return (
        <QuranFields
          range={content}
          onChange={(range) => {
            onChange({ ...content, ...range });
          }}
        />
      );
    case 'equation':
      return (
        <EquationFields
          equation={content}
          numeralSystem={profile?.numeralSystem ?? 'arab'}
          onChange={(equation) => {
            onChange({ ...content, ...equation });
          }}
        />
      );
    case 'poetry':
      return <PoetryFields content={content} onChange={onChange} />;
    case 'hadith':
      return <HadithFields content={content} onChange={onChange} />;
    case 'solutionSteps':
      return <SolutionStepsFields content={content} onChange={onChange} />;
    case 'experiment':
      return <ExperimentFields content={content} onChange={onChange} />;
    case 'vocabulary':
      return <VocabularyFields content={content} onChange={onChange} />;
    case 'foreignText':
      return <ForeignTextFields content={content} onChange={onChange} />;
    case 'code':
      return <CodeFields content={content} onChange={onChange} />;
    case 'grammarAnalysis':
      return (
        <PairsField
          label={t('subjects.analysis')}
          hint={t('subjects.analysisHint')}
          pairs={content.rows.map(({ word, analysis }) => [word, analysis])}
          onChange={(pairs) => {
            onChange({ ...content, rows: pairs.map(([word, analysis]) => ({ word, analysis })) });
          }}
        />
      );
    case 'timeline':
      return (
        <PairsField
          label={t('subjects.events')}
          hint={t('subjects.eventsHint')}
          pairs={content.events.map(({ date, description }) => [date, description])}
          onChange={(pairs) => {
            const events = pairs.map(([date, description]) => ({ date, description }));
            onChange({ ...content, events });
          }}
        />
      );
  }
}

function PoetryFields({ content, onChange }: BlockFieldsProps<ContentOf<'poetry'>>) {
  return (
    <>
      <TextAreaField
        label={t('poetry.verses')}
        hint={t('poetry.versesHint')}
        rows={8}
        // Uncontrolled, because the text is split into verses but must stay as it is typed.
        defaultValue={versesText(content.verses)}
        onChange={(event) => {
          onChange({ ...content, verses: versesParse(event.target.value) });
        }}
      />
      <p>{t('poetry.verseCount', { count: formatNumber(content.verses.length) })}</p>
      <TextField
        label={t('poetry.poet')}
        hint={t('blocks.captionHint')}
        value={content.poet}
        autoComplete="off"
        onChange={(event) => {
          onChange({ ...content, poet: event.target.value });
        }}
      />
    </>
  );
}
