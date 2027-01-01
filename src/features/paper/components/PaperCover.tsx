import { documentSubjectText } from '@/features/documents';
import { t } from '@/shared/lib/i18n';
import type { AssetRecord, DocumentRecord, ProfileRecord } from '@/shared/lib/schema';
import { BlobImage } from '@/shared/ui';

interface PaperCoverProps {
  document: Extract<DocumentRecord, { kind: 'book' }>;
  profile: ProfileRecord;
  logo: AssetRecord | undefined;
}

/** The first page of a book. Anything the teacher left out is skipped. */
export function PaperCover({ document, profile, logo }: PaperCoverProps) {
  const { title, subjectKey, customSubject, gradeLabel, details, pageSettings } = document;
  const hasSubject = subjectKey !== 'other' || customSubject !== '';
  const topics = [hasSubject ? documentSubjectText(document) : '', gradeLabel];
  const credits = [details.authorName, details.edition];

  return (
    <div className="paper-cover">
      <div>
        {pageSettings.hasHeader && (
          <>
            <TextLines texts={[profile.authorityName, profile.schoolName]} />
            {logo && <BlobImage blob={logo.blob} alt={logo.altText} className="paper-logo" />}
          </>
        )}
      </div>
      <div className="paper-cover-title">
        <h2>{title}</h2>
        {details.subtitle !== '' && <p className="paper-cover-subtitle">{details.subtitle}</p>}
        <p className="paper-cover-topics">
          {topics.filter((text) => text !== '').join(t('book.topicSeparator'))}
        </p>
      </div>
      <div className="paper-cover-credits">
        <TextLines texts={credits} />
      </div>
    </div>
  );
}

function TextLines({ texts }: { texts: string[] }) {
  return texts.filter((text) => text !== '').map((text) => <p key={text}>{text}</p>);
}
