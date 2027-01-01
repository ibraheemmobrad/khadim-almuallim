export interface Status {
  tone: 'success' | 'error';
  text: string;
}

/** Always keep this mounted: screen readers announce only changes inside an existing region. */
export function StatusMessage({ status }: { status: Status | null }) {
  return (
    <div role="status" aria-live="polite" className="empty:absolute">
      {status && (
        <p
          className={`mt-4 rounded-3xl px-5 py-3 font-medium ${
            status.tone === 'error' ? 'bg-danger text-on-danger' : 'bg-tonal text-on-tonal'
          }`}
        >
          {status.text}
        </p>
      )}
    </div>
  );
}
