import { useRef, useState } from 'react';
import { formatNumber } from '@/shared/lib/format';
import { t } from '@/shared/lib/i18n';
import { decimalNumberParse } from '@/shared/lib/typed-number';
import { Button, SelectField, StatusMessage, TextAreaField, TextField } from '@/shared/ui';
import { blankCount, optionLetter, type QuestionContent } from '../../question';
import type { BlockFieldsProps, ContentOf } from './block-fields-props';
import { LineCountField } from './LineCountField';
import { MatchingFields } from './MatchingFields';

const MAX_MARKS = 1000;
const MIN_OPTIONS = 2;
const MAX_OPTIONS = 6;
const UNSET = '';

/** The fields of a question: its text, its answer, then its marks. */
export function QuestionFields({ content, onChange }: BlockFieldsProps<QuestionContent>) {
  return (
    <>
      <AnswerFields content={content} onChange={onChange} />
      <MarksField
        marks={content.marks}
        onChange={(marks) => {
          onChange({ ...content, marks });
        }}
      />
    </>
  );
}

function AnswerFields({ content, onChange }: BlockFieldsProps<QuestionContent>) {
  switch (content.type) {
    case 'multipleChoice':
      return <MultipleChoiceFields content={content} onChange={onChange} />;
    case 'trueFalse':
      return <TrueFalseFields content={content} onChange={onChange} />;
    case 'fillBlank':
      return <FillBlankFields content={content} onChange={onChange} />;
    case 'matching':
      return <MatchingFields content={content} onChange={onChange} />;
    case 'ordering':
      return <OrderingFields content={content} onChange={onChange} />;
    case 'essay':
      return <EssayFields content={content} onChange={onChange} />;
  }
}

function MarksField({ marks, onChange }: { marks: number; onChange: (marks: number) => void }) {
  const [isInvalid, setIsInvalid] = useState(false);
  return (
    <TextField
      label={t('questions.marks')}
      hint={t('questions.marksHint')}
      inputMode="decimal"
      defaultValue={marks}
      error={isInvalid ? t('questions.marksInvalid') : undefined}
      autoComplete="off"
      onChange={(event) => {
        const typed = decimalNumberParse(event.target.value);
        const isValid = typed !== null && typed <= MAX_MARKS;
        setIsInvalid(!isValid);
        if (isValid) onChange(typed);
      }}
    />
  );
}

function MultipleChoiceFields({
  content,
  onChange,
}: BlockFieldsProps<ContentOf<'multipleChoice'>>) {
  const [announcement, setAnnouncement] = useState('');
  const { options, correctOptionIndex } = content;
  const lastIndex = options.length - 1;

  return (
    <>
      <TextAreaField
        label={t('questions.prompt')}
        value={content.prompt}
        onChange={(event) => {
          onChange({ ...content, prompt: event.target.value });
        }}
      />
      {options.map((option, index) => (
        // Options have no identity of their own, and every field is controlled.
        <TextField
          key={index}
          label={t('questions.option', { letter: optionLetter(index) })}
          value={option}
          autoComplete="off"
          onChange={(event) => {
            onChange({ ...content, options: options.with(index, event.target.value) });
          }}
        />
      ))}
      <div className="grid gap-3">
        {options.length < MAX_OPTIONS && (
          <Button
            variant="tonal"
            onClick={() => {
              onChange({ ...content, options: [...options, ''] });
              setAnnouncement(t('questions.optionAdded', { letter: optionLetter(options.length) }));
            }}
          >
            {t('questions.optionAdd')}
          </Button>
        )}
        {options.length > MIN_OPTIONS && (
          <Button
            variant="tonal"
            onClick={() => {
              onChange({
                ...content,
                options: options.slice(0, -1),
                correctOptionIndex: correctOptionIndex === lastIndex ? null : correctOptionIndex,
              });
              setAnnouncement(t('questions.optionDeleted', { letter: optionLetter(lastIndex) }));
            }}
          >
            {t('questions.optionDelete')}
          </Button>
        )}
      </div>
      <StatusMessage status={announcement ? { tone: 'success', text: announcement } : null} />
      <SelectField
        label={t('questions.answerChoice')}
        value={correctOptionIndex ?? UNSET}
        onChange={(event) => {
          const { value } = event.target;
          onChange({ ...content, correctOptionIndex: value === UNSET ? null : Number(value) });
        }}
      >
        <option value={UNSET}>{t('questions.answerUnset')}</option>
        {options.map((option, index) => (
          <option key={index} value={index}>
            {t('questions.optionChoice', { letter: optionLetter(index), text: option })}
          </option>
        ))}
      </SelectField>
    </>
  );
}

function TrueFalseFields({ content, onChange }: BlockFieldsProps<ContentOf<'trueFalse'>>) {
  return (
    <>
      <TextAreaField
        label={t('questions.statement')}
        value={content.statement}
        onChange={(event) => {
          onChange({ ...content, statement: event.target.value });
        }}
      />
      <SelectField
        label={t('questions.answerChoice')}
        value={content.isTrue === null ? UNSET : String(content.isTrue)}
        onChange={(event) => {
          const { value } = event.target;
          onChange({ ...content, isTrue: value === UNSET ? null : value === 'true' });
        }}
      >
        <option value={UNSET}>{t('questions.answerUnset')}</option>
        <option value="true">{t('questions.isTrue')}</option>
        <option value="false">{t('questions.isFalse')}</option>
      </SelectField>
    </>
  );
}

function FillBlankFields({ content, onChange }: BlockFieldsProps<ContentOf<'fillBlank'>>) {
  const caretRef = useRef<number | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const { text, answers } = content;
  const count = blankCount(text);

  function handleBlankAdd(): void {
    const caret = caretRef.current ?? text.length;
    const before = `${text.slice(0, caret).trimEnd()} ... `.trimStart();
    const nextText = before + text.slice(caret).trimStart();
    caretRef.current = before.length;
    onChange({ ...content, text: nextText });
    setAnnouncement(t('questions.blankAdded', { count: formatNumber(blankCount(nextText)) }));
  }

  return (
    <>
      <TextAreaField
        label={t('questions.blankText')}
        hint={t('questions.blankHint')}
        value={text}
        onSelect={(event) => {
          caretRef.current = event.currentTarget.selectionEnd;
        }}
        onChange={(event) => {
          caretRef.current = event.target.selectionEnd;
          onChange({ ...content, text: event.target.value });
        }}
      />
      <Button variant="tonal" className="w-full" onClick={handleBlankAdd}>
        {t('questions.blankAdd')}
      </Button>
      <StatusMessage status={announcement ? { tone: 'success', text: announcement } : null} />
      {Array.from({ length: count }, (_, index) => (
        <TextField
          key={index}
          label={t('questions.blankAnswer', { number: formatNumber(index + 1) })}
          value={answers[index] ?? ''}
          autoComplete="off"
          onChange={(event) => {
            const allAnswers = Array.from({ length: count }, (_, at) => answers[at] ?? '');
            onChange({ ...content, answers: allAnswers.with(index, event.target.value) });
          }}
        />
      ))}
    </>
  );
}

function OrderingFields({ content, onChange }: BlockFieldsProps<ContentOf<'ordering'>>) {
  return (
    <>
      <TextAreaField
        label={t('questions.prompt')}
        hint={t('questions.promptOptional')}
        value={content.prompt}
        onChange={(event) => {
          onChange({ ...content, prompt: event.target.value });
        }}
      />
      <TextAreaField
        label={t('questions.orderItems')}
        hint={t('questions.orderHint')}
        rows={6}
        // Uncontrolled, because empty lines are dropped from the items but must stay while typing.
        defaultValue={content.items.join('\n')}
        onChange={(event) => {
          const lines = event.target.value.split('\n').map((line) => line.trim());
          onChange({ ...content, items: lines.filter((line) => line !== '') });
        }}
      />
    </>
  );
}

function EssayFields({ content, onChange }: BlockFieldsProps<ContentOf<'essay'>>) {
  return (
    <>
      <TextAreaField
        label={t('questions.prompt')}
        value={content.prompt}
        onChange={(event) => {
          onChange({ ...content, prompt: event.target.value });
        }}
      />
      <TextAreaField
        label={t('questions.modelAnswer')}
        hint={t('questions.modelAnswerHint')}
        value={content.modelAnswer}
        onChange={(event) => {
          onChange({ ...content, modelAnswer: event.target.value });
        }}
      />
      <LineCountField
        label={t('questions.essayLines')}
        lineCount={content.lineCount}
        onChange={(lineCount) => {
          onChange({ ...content, lineCount });
        }}
      />
    </>
  );
}
