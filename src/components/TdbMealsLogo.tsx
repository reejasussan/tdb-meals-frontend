interface TdbMealsLogoProps {
  className?: string;
}

export function TdbMealsLogo({ className = 'h-10 w-10' }: TdbMealsLogoProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {/* Rounded emblem */}
      <rect width="40" height="40" rx="10" fill="#176B45" />
      <rect x="1.25" y="1.25" width="37.5" height="37.5" rx="8.75" stroke="#D6A84B" strokeWidth="1.5" />

      {/* Gentle rising steam wisps */}
      <path
        d="M15.5 14.5C15.5 13 17 12.6 17 11.2"
        stroke="#D6A84B"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M20 13.8C20 12.1 21.5 11.7 21.5 10.2"
        stroke="#D6A84B"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M24.5 14.5C24.5 13 26 12.6 26 11.2"
        stroke="#D6A84B"
        strokeWidth="1.75"
        strokeLinecap="round"
      />

      {/* Meal bowl rim & dome */}
      <path d="M10.5 19.5H29.5" stroke="#F8F7F1" strokeWidth="2" strokeLinecap="round" />
      <path
        d="M11.5 20C11.5 25.2 15.2 28.5 20 28.5C24.8 28.5 28.5 25.2 28.5 20H11.5Z"
        fill="#F8F7F1"
      />

      {/* Leaf accent inside bowl */}
      <path
        d="M17.2 24.4C17.2 22.3 19.3 21.2 22.2 21.2C22.2 23.6 20.5 25.4 18.2 25.4C17.8 25.4 17.5 25 17.2 24.4Z"
        fill="#176B45"
      />

      {/* Base plate line */}
      <path d="M13 31H27" stroke="#D6A84B" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}
