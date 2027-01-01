import type { ReactNode, Ref } from 'react';
import { Link } from 'react-router';
import { ForwardIcon } from './icons';

interface ListRowProps {
  to: string;
  icon: ReactNode;
  title: string;
  description: string;
  className?: string;
  ref?: Ref<HTMLAnchorElement>;
}

/** A list item that opens another screen. Use inside ul or ol. */
export function ListRow({ to, icon, title, description, className = '', ref }: ListRowProps) {
  return (
    <li>
      <Link
        ref={ref}
        to={to}
        className={`pressable flex min-h-18 items-center gap-[min(1rem,5vw)] rounded-3xl px-[min(1rem,5vw)] py-3 ${className}`}
      >
        {icon}
        <span className="min-w-0 flex-1">
          <span className="block font-semibold wrap-break-word">{title}</span>{' '}
          <span className="block text-sm text-muted">{description}</span>
        </span>
        <ForwardIcon />
      </Link>
    </li>
  );
}
