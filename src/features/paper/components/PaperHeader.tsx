import { t } from '@/shared/lib/i18n';
import type { AssetRecord, DocumentRecord, ProfileRecord } from '@/shared/lib/schema';
import { BlobImage } from '@/shared/ui';
import { paperFacts } from '../paper-facts';
import type { PaperFormat } from '../paper-format';

interface PaperHeaderProps {
  document: DocumentRecord;
  profile: ProfileRecord;
  logo: AssetRecord | undefined;
  totalMarks: number;
  isAnswerKey: boolean;
  format: PaperFormat;
}

export function PaperHeader({
  document,
  profile,
  logo,
  totalMarks,
  isAnswerKey,
  format,
}: PaperHeaderProps) {
  const facts = paperFacts(document, totalMarks, format);
  const hasStudentFields =
    !isAnswerKey && (document.kind === 'exam' || document.kind === 'worksheet');
  const instructions = 'instructions' in document.details ? document.details.instructions : '';

  return (
    <>
      <div className="paper-header">
        {document.pageSettings.hasHeader && <Letterhead profile={profile} logo={logo} />}
        <h2>{document.title}</h2>
        {isAnswerKey && <p className="paper-subtitle">{t('paper.answerKey')}</p>}
        {document.kind === 'book' && document.details.subtitle !== '' && (
          <p className="paper-subtitle">{document.details.subtitle}</p>
        )}
        {facts.length > 0 && (
          <dl className="paper-facts">
            {facts.map(({ label, value }) => (
              <div key={label}>
                <dt>{`${label}:`}</dt> <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      {hasStudentFields && (
        <div className="paper-student">
          <p>{t('paper.studentName')}</p>
          <p>{t('paper.studentClass')}</p>
          {totalMarks > 0 && <p>{t('paper.studentMarks')}</p>}
        </div>
      )}
      {!isAnswerKey && instructions.trim() !== '' && (
        <p className="paper-instructions">{instructions}</p>
      )}
    </>
  );
}

function Letterhead({ profile, logo }: Pick<PaperHeaderProps, 'profile' | 'logo'>) {
  const { authorityName, schoolName, teacherName } = profile;
  if (!logo && [authorityName, schoolName, teacherName].every((name) => name === '')) return null;
  return (
    <div className="paper-letterhead">
      <div>
        {authorityName !== '' && <p>{authorityName}</p>}
        {schoolName !== '' && <p>{schoolName}</p>}
      </div>
      {logo && <BlobImage blob={logo.blob} alt={logo.altText} className="paper-logo" />}
      <div>{teacherName !== '' && <p>{t('paper.teacher', { name: teacherName })}</p>}</div>
    </div>
  );
}
