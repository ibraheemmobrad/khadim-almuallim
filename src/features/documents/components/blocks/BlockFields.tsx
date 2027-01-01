import { useState } from 'react';
import { t } from '@/shared/lib/i18n';
import type { BlockContent } from '@/shared/lib/schema';
import { wholeNumberParse } from '@/shared/lib/whole-number';
import { SelectField, TextAreaField, TextField } from '@/shared/ui';
import type { EditableContent } from '../../block-catalog';
import { ImageFields } from './ImageFields';
import { TableFields } from './TableFields';

interface BlockFieldsProps<Content extends BlockContent> {
  content: Content;
  onChange: (content: Content) => void;
}

type ContentOf<Type extends BlockContent['type']> = Extract<BlockContent, { type: Type }>;

const MAX_LINE_COUNT = 60;

/** The fields for writing one block, by its type. */
export function BlockFields({ content, onChange }: BlockFieldsProps<EditableContent>) {
  switch (content.type) {
    case 'paragraph':
      return (
        <TextAreaField
          label={t('blocks.text')}
          rows={8}
          value={content.text}
          onChange={(event) => {
            onChange({ ...content, text: event.target.value });
          }}
        />
      );
    case 'heading':
      return <HeadingFields content={content} onChange={onChange} />;
    case 'list':
      return <ListFields content={content} onChange={onChange} />;
    case 'table':
      return <TableFields content={content} onChange={onChange} />;
    case 'image':
      return <ImageFields content={content} onChange={onChange} />;
    case 'callout':
      return <CalloutFields content={content} onChange={onChange} />;
    case 'answerSpace':
      return <AnswerSpaceFields content={content} onChange={onChange} />;
    case 'pageBreak':
      return <p>{t('blocks.pageBreakHelp')}</p>;
  }
}

function HeadingFields({ content, onChange }: BlockFieldsProps<ContentOf<'heading'>>) {
  return (
    <>
      <TextField
        label={t('blocks.headingText')}
        value={content.text}
        autoComplete="off"
        onChange={(event) => {
          onChange({ ...content, text: event.target.value });
        }}
      />
      <SelectField
        label={t('blocks.headingLevel')}
        value={content.level}
        onChange={(event) => {
          onChange({ ...content, level: event.target.value === '1' ? 1 : 2 });
        }}
      >
        <option value={1}>{t('blocks.headingMain')}</option>
        <option value={2}>{t('blocks.headingSub')}</option>
      </SelectField>
    </>
  );
}

function ListFields({ content, onChange }: BlockFieldsProps<ContentOf<'list'>>) {
  return (
    <>
      <TextAreaField
        label={t('blocks.listItems')}
        hint={t('blocks.listHint')}
        rows={6}
        // Uncontrolled, because empty lines are dropped from the list but must stay while typing.
        defaultValue={content.items.join('\n')}
        onChange={(event) => {
          const lines = event.target.value.split('\n').map((line) => line.trim());
          onChange({ ...content, items: lines.filter((line) => line !== '') });
        }}
      />
      <SelectField
        label={t('blocks.listStyle')}
        value={content.isOrdered ? 'numbers' : 'bullets'}
        onChange={(event) => {
          onChange({ ...content, isOrdered: event.target.value === 'numbers' });
        }}
      >
        <option value="bullets">{t('blocks.listBullets')}</option>
        <option value="numbers">{t('blocks.listNumbers')}</option>
      </SelectField>
    </>
  );
}

const TONES = [
  { tone: 'note', labelKey: 'blocks.toneNote' },
  { tone: 'definition', labelKey: 'blocks.toneDefinition' },
  { tone: 'warning', labelKey: 'blocks.toneWarning' },
] as const;

function CalloutFields({ content, onChange }: BlockFieldsProps<ContentOf<'callout'>>) {
  return (
    <>
      <SelectField
        label={t('blocks.calloutTone')}
        value={content.tone}
        onChange={(event) => {
          const selected = TONES.find(({ tone }) => tone === event.target.value);
          if (selected) onChange({ ...content, tone: selected.tone });
        }}
      >
        {TONES.map(({ tone, labelKey }) => (
          <option key={tone} value={tone}>
            {t(labelKey)}
          </option>
        ))}
      </SelectField>
      <TextField
        label={t('blocks.calloutTitle')}
        value={content.title}
        autoComplete="off"
        onChange={(event) => {
          onChange({ ...content, title: event.target.value });
        }}
      />
      <TextAreaField
        label={t('blocks.calloutText')}
        rows={4}
        value={content.text}
        onChange={(event) => {
          onChange({ ...content, text: event.target.value });
        }}
      />
    </>
  );
}

function AnswerSpaceFields({ content, onChange }: BlockFieldsProps<ContentOf<'answerSpace'>>) {
  const [isInvalid, setIsInvalid] = useState(false);
  return (
    <TextField
      label={t('blocks.lineCount')}
      inputMode="numeric"
      defaultValue={content.lineCount}
      error={isInvalid ? t('blocks.lineCountInvalid') : undefined}
      autoComplete="off"
      onChange={(event) => {
        const lineCount = wholeNumberParse(event.target.value);
        const isValid = lineCount !== null && lineCount >= 1 && lineCount <= MAX_LINE_COUNT;
        setIsInvalid(!isValid);
        if (isValid) onChange({ ...content, lineCount });
      }}
    />
  );
}
