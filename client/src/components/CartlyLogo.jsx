export default function CartlyLogo({ variant = 'light', size = 34 }) {
  const isDark = variant === 'dark';
  const strokeMain = isDark ? '#F8FAFC' : '#0F172A';
  const accent = '#F97316';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="15"
        fill={isDark ? '#1E293B' : '#FFFFFF'}
        stroke={isDark ? 'rgba(248, 250, 252, 0.16)' : 'rgba(15, 23, 42, 0.14)'}
        strokeWidth="2"
      />
      <path
        d="M14 19H21L26.5 41H47.5L51.5 25H23"
        stroke={strokeMain}
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M41.5 29.5C39.8 27.9 37.5 27.2 35.1 27.5C31.6 28 29 31 29 34.5C29 38.3 32 41 35.8 41C38.1 41 40.1 40 41.4 38.5"
        stroke={accent}
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <circle cx="28" cy="49" r="3.4" fill={accent} />
      <circle cx="45" cy="49" r="3.4" fill={strokeMain} />
    </svg>
  );
}
