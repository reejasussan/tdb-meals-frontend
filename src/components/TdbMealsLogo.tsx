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
      <rect width="40" height="40" rx="10" fill="#E8F2EC" />
      <rect
        x="0.75"
        y="0.75"
        width="38.5"
        height="38.5"
        rx="9.25"
        stroke="#B8D4C5"
        strokeWidth="1.5"
      />

      {/* Fork (left) */}
      <path
        d="M11.5 9.5V16.5C11.5 18.7 13 20 14.5 20C16 20 17.5 18.7 17.5 16.5V9.5"
        stroke="#176B45"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.5 9.5V30.5"
        stroke="#176B45"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Knife (right) */}
      <path
        d="M26 9.5C23.5 11.2 22.5 14.8 22.5 18.5C22.5 20 23.4 21 25 21H26V9.5Z"
        fill="#176B45"
        stroke="#176B45"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <path
        d="M25.75 21V30.5"
        stroke="#176B45"
        strokeWidth="2.25"
        strokeLinecap="round"
      />
    </svg>
  );
}
