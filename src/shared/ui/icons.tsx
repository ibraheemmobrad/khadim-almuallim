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
      <path d="M12 3.5 5 6v5.500c0 4.3 2.9 7.5 7 9 4.1-1.5 7-4.7 7-9V6z" />
      <path d="m9 12 2.2 2.200L15.3 10" />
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
