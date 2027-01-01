import type { ReactNode } from 'react';
import { formatNumber } from '@/shared/lib/format';
import { t, type MessageKey } from '@/shared/lib/i18n';
import './sample-exam.css';

const LIST_SEPARATOR = '|';
const MARKS = { choice: 6, trueFalse: 4, essay: 10 };
const TOTAL_MARKS = MARKS.choice + MARKS.trueFalse + MARKS.essay;

const CHOICE_QUESTIONS = [
  { textKey: 'sampleExam.choiceOne', optionsKey: 'sampleExam.choiceOneOptions' },
  { textKey: 'sampleExam.choiceTwo', optionsKey: 'sampleExam.choiceTwoOptions' },
  { textKey: 'sampleExam.choiceThree', optionsKey: 'sampleExam.choiceThreeOptions' },
] as const satisfies { textKey: MessageKey; optionsKey: MessageKey }[];

const ANSWER_LINES = [1, 2, 3];
const ESSAY_KEYS = ['sampleExam.essayOne', 'sampleExam.essayTwo', 'sampleExam.essayThree'] as const;

interface ExamSectionProps {
  titleKey: MessageKey;
  marks: number;
  children: ReactNode;
}

function ExamSection({ titleKey, marks, children }: ExamSectionProps) {
  return (
    <section>
      <div className="exam-section-title">
        <h3>{t(titleKey)}</h3>
        <p>{t('sampleExam.marks', { marks: formatNumber(marks) })}</p>
      </div>
      {children}
    </section>
  );
}

/** Fixed two-page paper that proves Arabic text, fonts and page breaks survive PDF export. */
export function SampleExam() {
  return (
    <article className="exam">
      <header className="exam-header">
        <div>
          <p>{t('sampleExam.school')}</p>
          <p>{t('sampleExam.grade')}</p>
        </div>
        <h2>{t('sampleExam.title')}</h2>
        <div>
          <p>{t('sampleExam.subject')}</p>
          <p>{t('sampleExam.duration')}</p>
          <p>{t('sampleExam.total', { marks: formatNumber(TOTAL_MARKS) })}</p>
        </div>
      </header>

      <div className="exam-student">
        <p>{t('sampleExam.studentName')}</p>
        <p>{t('sampleExam.studentClass')}</p>
      </div>

      <ExamSection titleKey="sampleExam.choiceTitle" marks={MARKS.choice}>
        <ol className="exam-questions">
          {CHOICE_QUESTIONS.map(({ textKey, optionsKey }) => (
            <li key={textKey}>
              <p>{t(textKey)}</p>
              <ol className="exam-options">
                {t(optionsKey)
                  .split(LIST_SEPARATOR)
                  .map((option) => (
                    <li key={option}>{option}</li>
                  ))}
              </ol>
            </li>
          ))}
        </ol>
      </ExamSection>

      <ExamSection titleKey="sampleExam.trueFalseTitle" marks={MARKS.trueFalse}>
        <ol className="exam-questions">
          {t('sampleExam.trueFalseItems')
            .split(LIST_SEPARATOR)
            .map((statement) => (
              <li key={statement}>
                <p className="exam-statement">{statement}</p>
              </li>
            ))}
        </ol>
      </ExamSection>

      <ExamSection titleKey="sampleExam.essayTitle" marks={MARKS.essay}>
        <ol className="exam-questions">
          {ESSAY_KEYS.map((textKey) => (
            <li key={textKey}>
              <p>{t(textKey)}</p>
              {ANSWER_LINES.map((line) => (
                <div key={line} className="exam-answer-line" />
              ))}
            </li>
          ))}
        </ol>
      </ExamSection>

      <p className="exam-closing">{t('sampleExam.closing')}</p>
    </article>
  );
}
