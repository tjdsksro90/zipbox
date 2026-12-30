import { Link } from 'react-router'

export function Logo({ className = '' }: { className?: string }) {
  return (
    <Link to="/" className={`flex items-center gap-[9px] font-logo text-[23px] font-semibold tracking-tight lg:text-[26px] ${className}`}>
      <svg className="size-[30px] lg:size-[34px]" viewBox="0 0 64 64" fill="currentColor" aria-hidden="true">
        <path d="M32 5 4 25l6 8 22-16 22 16 6-8z" />
        <path
          fillRule="evenodd"
          d="M12 38v21h40V38L32 24zM32 53c-7-2-10-8-9-16 7 1 11 6 9 16zm2-3c-1-7 2-11 8-12 0 7-2 11-8 12z"
        />
      </svg>
      <span>zipbox</span>
    </Link>
  )
}
