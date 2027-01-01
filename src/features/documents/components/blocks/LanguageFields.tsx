import { languageDirection } from '@/shared/lib/language';
import { t } from '@/shared/lib/i18n';
import { TextAreaField, TextField } from '@/shared/ui';
import type { BlockFieldsProps, ContentOf } from './block-fields-props';
import { LanguageField } from './LanguageField';
import { PairsField } from './PairsField';

export function HadithFields({ content, onChange }: BlockFieldsProps<ContentOf<'hadith'>>) {
  return (
    <>
      <TextAreaField
        label={t('subjects.hadithText')}
        rows={5}
        value={content.text}
        onChange={(event) => {
          onChange({ ...content, text: event.target.value });
        }}
      />
      <TextField
        label={t('subjects.narrator')}
        hint={t('subjects.narratorHint')}
        value={content.narrator}
        autoComplete="off"
        onChange={(event) => {
          onChange({ ...content, narrator: event.target.value });
        }}
      />
      <TextField
        label={t('subjects.hadithSource')}
        hint={t('subjects.hadithSourceHint')}
        value={content.source}
        autoComplete="off"
        onChange={(event) => {
          onChange({ ...content, source: event.target.value });
        }}
      />
    </>
  );
}

export function VocabularyFields({ content, onChange }: BlockFieldsProps<ContentOf<'vocabulary'>>) {
  return (
    <>
      <LanguageField
        languageCode={content.languageCode}
        onChange={(languageCode) => {
          onChange({ ...content, languageCode });
        }}
      />
      <PairsField
        label={t('subjects.words')}
        hint={t('subjects.wordsHint')}
        pairs={content.entries.map(({ term, meaning }) => [term, meaning])}
        onChange={(pairs) => {
          onChange({ ...content, entries: pairs.map(([term, meaning]) => ({ term, meaning })) });
        }}
      />
    </>
  );
}

export function ForeignTextFields({
  content,
  onChange,
}: BlockFieldsProps<ContentOf<'foreignText'>>) {
  return (
    <>
      <LanguageField
        languageCode={content.languageCode}
        onChange={(languageCode) => {
          onChange({ ...content, languageCode });
        }}
      />
      <TextAreaField
        label={t('blocks.text')}
        rows={8}
        lang={content.languageCode}
        dir={languageDirection(content.languageCode)}
        value={content.text}
        onChange={(event) => {
          onChange({ ...content, text: event.target.value });
        }}
      />
    </>
  );
}

export function CodeFields({ content, onChange }: BlockFieldsProps<ContentOf<'code'>>) {
  return (
    <>
      <TextField
        label={t('subjects.programmingLanguage')}
        hint={t('subjects.programmingLanguageHint')}
        value={content.languageName}
        autoComplete="off"
        onChange={(event) => {
          onChange({ ...content, languageName: event.target.value });
        }}
      />
      <TextAreaField
        label={t('subjects.code')}
        rows={8}
        dir="ltr"
        // Keyboards must not correct code.
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        value={content.code}
        onChange={(event) => {
          onChange({ ...content, code: event.target.value });
        }}
      />
    </>
  );
}
