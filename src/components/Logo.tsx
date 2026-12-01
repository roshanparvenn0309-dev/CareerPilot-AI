interface LogoProps {
  className?: string;
  showText?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function Logo({ className = '', showText = true, size = 'md' }: LogoProps) {
  const iconSize = size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-10 w-10' : 'h-8 w-8';
  const textSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-xl' : 'text-lg';

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <span
        className={`${iconSize} inline-flex items-center justify-center rounded-lg bg-slate-900 text-white dark:bg-indigo-600 shrink-0`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.5" />
          <path
            d="M15.6 8.4L13.3 13.3L8.4 15.6L10.7 10.7L15.6 8.4Z"
            fill="currentColor"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="1.2" fill="#818CF8" />
        </svg>
      </span>
      {showText && (
        <span className={`font-display font-bold tracking-tight text-slate-900 dark:text-slate-100 ${textSize}`}>
          CareerPilot <span className="text-indigo-600 dark:text-indigo-400">AI</span>
        </span>
      )}
    </span>
  );
}
