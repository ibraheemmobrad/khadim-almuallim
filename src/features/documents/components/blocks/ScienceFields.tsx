import { t } from '@/shared/lib/i18n';
import { TextAreaField, TextField } from '@/shared/ui';
import type { BlockFieldsProps, ContentOf } from './block-fields-props';
import { LinesField } from './LinesField';

export function SolutionStepsFields({
  content,
  onChange,
}: BlockFieldsProps<ContentOf<'solutionSteps'>>) {
  return (
    <>
      <TextAreaField
        label={t('subjects.problem')}
        value={content.problem}
        onChange={(event) => {
          onChange({ ...content, problem: event.target.value });
        }}
      />
      <LinesField
        label={t('subjects.steps')}
        hint={t('subjects.stepsHint')}
        lines={content.steps}
        onChange={(steps) => {
          onChange({ ...content, steps });
        }}
      />
      <TextField
        label={t('subjects.answer')}
        hint={t('blocks.captionHint')}
        value={content.answer}
        autoComplete="off"
        onChange={(event) => {
          onChange({ ...content, answer: event.target.value });
        }}
      />
    </>
  );
}

export function ExperimentFields({ content, onChange }: BlockFieldsProps<ContentOf<'experiment'>>) {
  return (
    <>
      <TextField
        label={t('subjects.experimentTitle')}
        value={content.title}
        autoComplete="off"
        onChange={(event) => {
          onChange({ ...content, title: event.target.value });
        }}
      />
      <LinesField
        label={t('subjects.materials')}
        hint={t('subjects.materialsHint')}
        lines={content.materials}
        onChange={(materials) => {
          onChange({ ...content, materials });
        }}
      />
      <LinesField
        label={t('subjects.steps')}
        hint={t('subjects.stepsHint')}
        lines={content.steps}
        onChange={(steps) => {
          onChange({ ...content, steps });
        }}
      />
      <TextAreaField
        label={t('subjects.observation')}
        hint={t('blocks.captionHint')}
        value={content.observation}
        onChange={(event) => {
          onChange({ ...content, observation: event.target.value });
        }}
      />
      <TextAreaField
        label={t('subjects.conclusion')}
        hint={t('blocks.captionHint')}
        value={content.conclusion}
        onChange={(event) => {
          onChange({ ...content, conclusion: event.target.value });
        }}
      />
    </>
  );
}
