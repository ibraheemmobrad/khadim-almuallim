import type { ReactNode } from 'react';

interface IconProps {
  className?: string;
}

/** Decorative only: the control that holds an icon always has its own text or label. */
function Icon({ className = 'size-6', children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

export function BackIcon() {
  return (
    <Icon className="size-6 rtl:-scale-x-100">
      <path d="M20 12H4m7-7-7 7 7 7" />
    </Icon>
  );
}

/** Points to the screen a list row opens. */
export function ForwardIcon() {
  return (
    <Icon className="size-5 shrink-0 rtl:-scale-x-100">
      <path d="m9 5 7 7-7 7" />
    </Icon>
  );
}

export function DocumentsIcon() {
  return (
    <Icon>
      <path d="M8 3.5h6l5 5V17a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5.5a2 2 0 0 1 2-2zM14 3.5v5h5" />
      <path d="M9.5 12.5h6m-6 3h4" />
    </Icon>
  );
}

export function LessonPlanIcon({ className = 'size-8' }: IconProps) {
  return (
    <Icon className={className}>
      <rect x="4" y="5" width="16" height="15.5" rx="2.5" />
      <path d="M8 3v4m8-4v4M4 10h16M8.5 15.5l2.2 2 4.3-4" />
    </Icon>
  );
}

export function ExamIcon({ className = 'size-8' }: IconProps) {
  return (
    <Icon className={className}>
      <rect x="4.5" y="3" width="15" height="18" rx="2.5" />
      <path d="m8 8.5 1.2 1.2L11.5 7.5M8 15l1.2 1.2 2.3-2.2M14 8.8h2.5M14 15.3h2.5" />
    </Icon>
  );
}

export function WorksheetIcon({ className = 'size-8' }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M19 11V5.5A2.5 2.5 0 0 0 16.5 3h-9A2.5 2.5 0 0 0 5 5.5v13A2.5 2.5 0 0 0 7.5 21H11M9 8h6m-6 4h3" />
      <path d="m14 20.5.7-3 4.8-4.8a1.6 1.6 0 0 1 2.3 2.3L17 19.8z" />
    </Icon>
  );
}

export function BookIcon({ className = 'size-8' }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M12 6.5C9.8 4.8 7 4.2 3 4.5v13.5c4-.3 6.8.3 9 2 2.2-1.7 5-2.3 9-2V4.5c-4-.3-6.8.3-9 2zM12 6.5V20" />
    </Icon>
  );
}

export function SummaryIcon({ className = 'size-8' }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M9.5 17.5h5M10 20.5h4M12 3a6.5 6.5 0 0 0-3.8 11.8c.7.5 1.3 1.4 1.3 2.7h5c0-1.3.6-2.2 1.3-2.7A6.5 6.5 0 0 0 12 3z" />
    </Icon>
  );
}

export function FreeformIcon({ className = 'size-8' }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M4 20l1.2-4.8L16.5 3.9a2 2 0 0 1 2.8 0l.8.8a2 2 0 0 1 0 2.8L8.8 18.8zM14 6.5l3.5 3.5" />
    </Icon>
  );
}

export function PersonIcon() {
  return (
    <Icon className="size-6 shrink-0">
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" />
    </Icon>
  );
}

export function BackupIcon() {
  return (
    <Icon className="size-6 shrink-0">
      <path d="M12 3.5 5 6v5.5c0 4.3 2.9 7.5 7 9 4.1-1.5 7-4.7 7-9V6z" />
      <path d="m9 12 2.2 2.2L15.3 10" />
    </Icon>
  );
}

export function HomeIcon() {
  return (
    <Icon>
      <path d="m3.5 11 8.5-7 8.5 7v7.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2zM9.5 20v-6h5v6" />
    </Icon>
  );
}

export function SettingsIcon() {
  return (
    <Icon>
      <path d="M4 7h9m5 0h2M4 17h2m5 0h9" />
      <circle cx="15.5" cy="7" r="2.5" />
      <circle cx="8.5" cy="17" r="2.5" />
    </Icon>
  );
}

export function InstallIcon({ className }: IconProps) {
  return (
    <Icon {...(className ? { className } : {})}>
      <rect x="5" y="2.5" width="14" height="19" rx="3" />
      <path d="M12 7v8m-3.5-3.5L12 15l3.5-3.5M10 18.5h4" />
    </Icon>
  );
}

export function DeviceIcon() {
  return (
    <Icon>
      <rect x="6.5" y="2.5" width="11" height="19" rx="2.5" />
      <path d="M11 18.5h2" />
    </Icon>
  );
}

export function SunIcon() {
  return (
    <Icon>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2m0 15v2M2.5 12h2m15 0h2M5.3 5.3l1.4 1.4m10.6 10.6 1.4 1.4m0-13.4-1.4 1.4M6.7 17.3l-1.4 1.4" />
    </Icon>
  );
}

export function MoonIcon() {
  return (
    <Icon>
      <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />
    </Icon>
  );
}

export function HeadingIcon() {
  return (
    <Icon>
      <path d="M6 5v14M18 5v14M6 12h12" />
    </Icon>
  );
}

export function ParagraphIcon() {
  return (
    <Icon>
      <path d="M4 6h16M8 10.5h12M4 15h16M12 19.5h8" />
    </Icon>
  );
}

export function ListIcon() {
  return (
    <Icon>
      <path d="M4 6h11M4 12h11M4 18h11M19.5 6h.01M19.5 12h.01M19.5 18h.01" strokeWidth="2.5" />
    </Icon>
  );
}

export function TableIcon() {
  return (
    <Icon>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
      <path d="M3.5 9.5h17M3.5 14.5h17M12 9.5v10" />
    </Icon>
  );
}

export function ImageIcon() {
  return (
    <Icon>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
      <circle cx="9" cy="9.5" r="1.5" />
      <path d="m4 17 4.5-4 3.5 3 3.5-3.5 5 4.5" />
    </Icon>
  );
}

export function CalloutIcon() {
  return (
    <Icon>
      <rect x="3.5" y="4.5" width="17" height="15" rx="3" />
      <path d="M12 8.5v4M12 15.5h.01" />
    </Icon>
  );
}

export function AnswerSpaceIcon() {
  return (
    <Icon>
      <path d="M4 19h16M4 14h9M14 11.5l5.5-5.5 2 2-5.5 5.5-2.5.5z" />
    </Icon>
  );
}

export function PageBreakIcon() {
  return (
    <Icon>
      <path d="M6 3v5h12V3M6 21v-5h12v5M3 12h2m3.5 0h2m3 0h2m3.5 0h2" />
    </Icon>
  );
}

export function MoreIcon() {
  return (
    <Icon>
      <path d="M12 5h.01M12 12h.01M12 19h.01" strokeWidth="3.5" />
    </Icon>
  );
}

export function PrintIcon() {
  return (
    <Icon>
      <path d="M7 8V3.5h10V8M7 17H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
      <path d="M7 13.5h10v7H7z" />
    </Icon>
  );
}

export function DesignIcon() {
  return (
    <Icon>
      <path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.5 0 2-1 1.5-2.2-.6-1.5.4-2.8 2-2.8h2c1.700 0 3-1.3 3-3.2 0-4.900-3.8-8.8-8.5-8.8z" />
      <path d="M8 12h.01M10 8h.01M14.5 8h.01" strokeWidth="2.5" />
    </Icon>
  );
}

export function MultipleChoiceIcon() {
  return (
    <Icon>
      <circle cx="18.5" cy="6.5" r="2" />
      <circle cx="18.5" cy="12" r="2" fill="currentColor" />
      <circle cx="18.5" cy="17.5" r="2" />
      <path d="M3.5 6.5H13M3.5 12H13M3.5 17.5H13" />
    </Icon>
  );
}

export function TrueFalseIcon() {
  return (
    <Icon>
      <path d="m13.5 9 2.5 2.5L20.5 6M4 13l5.5 5.5M9.5 13 4 18.5" />
    </Icon>
  );
}

export function FillBlankIcon() {
  return (
    <Icon>
      <path d="M4 7.5h16M15 13h5M4 14.5h7M4 19h16" />
    </Icon>
  );
}

export function MatchingIcon() {
  return (
    <Icon>
      <path d="M7 6.5 17 17.5M17 6.5 7 17.5" />
      <path d="M4.5 6.5h.01M4.5 17.5h.01M19.5 6.5h.01M19.5 17.5h.01" strokeWidth="3.5" />
    </Icon>
  );
}

export function OrderingIcon() {
  return (
    <Icon>
      <path d="M7 4.5v15M4 16.5l3 3 3-3M20 6h-6M20 12h-5M20 18h-4" />
    </Icon>
  );
}

export function EssayIcon() {
  return (
    <Icon>
      <path d="M9.5 9a2.5 2.5 0 1 1 3.7 2.2c-.8.45-1.2.95-1.2 1.8M12 16.5h.01" />
      <circle cx="12" cy="12" r="8.5" />
    </Icon>
  );
}

export function PassageIcon() {
  return (
    <Icon>
      <path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5v13" />
    </Icon>
  );
}

export function AnswerKeyIcon() {
  return (
    <Icon>
      <rect x="5" y="4.5" width="14" height="16" rx="2" />
      <path d="M9 4.5V3h6v1.5M8.5 13l2.5 2.5 4.5-5" />
    </Icon>
  );
}

export function QuickEntryIcon() {
  return (
    <Icon>
      <path d="M13 3 5.5 13.5H11L10 21l8-11h-5.5L13 3z" />
    </Icon>
  );
}

export function LessonPartsIcon() {
  return (
    <Icon>
      <rect x="4" y="4" width="16" height="16" rx="2.5" />
      <path d="M4 9.5h16M4 14.5h16M15 4v16" />
    </Icon>
  );
}

export function CalendarIcon() {
  return (
    <Icon>
      <rect x="4" y="5.5" width="16" height="15" rx="2.5" />
      <path d="M4 10.5h16M8.5 3.5v4M15.5 3.5v4" />
    </Icon>
  );
}

export function ChapterIcon() {
  return (
    <Icon>
      <path d="M7 4h10.5A1.5 1.5 0 0 1 19 5.5v15l-6-3.5-6 3.5z" />
    </Icon>
  );
}

export function CoverIcon() {
  return (
    <Icon>
      <rect x="5" y="3.5" width="14" height="17" rx="2" />
      <path d="M9 8.5h6M10.5 12h3" />
    </Icon>
  );
}

export function QuranIcon() {
  return (
    <Icon>
      <rect x="5" y="3.5" width="14" height="17" rx="2" />
      <path d="M9.5 9.5h5v5h-5zM12 8.5l3.5 3.5-3.5 3.5L8.5 12z" />
    </Icon>
  );
}

export function EquationIcon() {
  return (
    <Icon>
      <path d="m3 13 2-1 3 7L11.5 5H21M14 11l5 6M19 11l-5 6" />
    </Icon>
  );
}

export function PoetryIcon() {
  return (
    <Icon>
      <path d="M14 6h6M4 6h6M14 12h6M4 12h6M14 18h6M4 18h6" />
    </Icon>
  );
}

export function HadithIcon() {
  return (
    <Icon>
      <path d="M4 5h16v11h-9l-4 4v-4H4zM8 9h8M8 12h5" />
    </Icon>
  );
}

export function GrammarIcon() {
  return (
    <Icon>
      <path d="M5 4h14v5H5zM12 9v4M6 13h12M6 13v3M18 13v3M4 16h4v4H4zM16 16h4v4h-4z" />
    </Icon>
  );
}

export function StepsIcon() {
  return (
    <Icon>
      <path d="M20 20h-4v-4h-4v-4H8V8H4" />
    </Icon>
  );
}

export function ExperimentIcon() {
  return (
    <Icon>
      <path d="M9 3.5h6M10 3.5V10l-5 8.5a1.5 1.5 0 0 0 1.3 2h11.4a1.5 1.5 0 0 0 1.3-2L14 10V3.5M7.5 15h9" />
    </Icon>
  );
}

export function VocabularyIcon() {
  return (
    <Icon>
      <path d="M4 5.5h7v13H4zM13 5.5h7v13h-7zM6 10h3M15 10h3M6 14h3M15 14h3" />
    </Icon>
  );
}

export function ForeignTextIcon() {
  return (
    <Icon>
      <>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M3.5 12h17M12 3.5c5 5 5 12 0 17M12 3.5c-5 5-5 12 0 17" />
      </>
    </Icon>
  );
}

export function TimelineIcon() {
  return (
    <Icon>
      <path d="M17 3v18M17 7h-6M17 12H7M17 17h-8" />
    </Icon>
  );
}

export function CodeIcon() {
  return (
    <Icon>
      <path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14" />
    </Icon>
  );
}
