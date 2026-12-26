const shoulders = [
  'M43 69C24 71 20 85 19 107h90c-1-22-5-36-24-38Z',
  'M43 69Q30 69 26 86l8 21h60l8-21q-4-17-17-17Z',
  'M43 65Q27 59 20 82l8 25h72l8-25Q101 59 85 65Z',
];
const arms = [
  'M23 90c5-7 11-7 15-3l1 20H19ZM105 90c-5-7-11-7-15-3l-1 20h20Z',
  'M37 78Q32 66 23 70l1-15 5-5v-6q-3-7-10-5-7 1-7 9L8 76q1 18 23 14l4-5Zm54 0q5-12 14-8l-1-15-5-5v-6q3-7 10-5 7 1 7 9l4 28q-1 18-23 14l-4-5Z',
  'M42 77Q35 56 21 64l4-17 8-6q5-15-7-17-11-3-15 9L3 68q-4 21 13 25 9 2 17-3l1-6Zm44 0q7-21 21-13l-4-17-8-6q-5-15 7-17 11-3 15 9l8 35q4 21-13 25-9 2-17-3l-1-6Z',
];

export function LoyaltyPortrait({ strength }: { strength: number }) {
  const powerful = strength === 2;
  return (
    <svg
      viewBox="0 0 128 112"
      fill="none"
      stroke="var(--ink)"
      strokeWidth="3"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="64" cy="58" r="52" fill="var(--paper)" stroke="none" />
      <path d={shoulders[strength]} fill={strength === 0 ? 'var(--milk)' : 'var(--orange)'} />
      <path d={arms[strength]} fill="var(--art-cap-light)" />
      <path d="M53 62v9q11 13 22 0v-9" fill="var(--art-cap-light)" />
      <path
        d="M43 32q0-20 21-20t21 20v12c8-2 8 11 0 11q-5 12-21 12T43 55c-8 0-8-13 0-11Z"
        fill="var(--art-cap-light)"
      />
      <path d="M42 43V31q0-21 22-21 17 0 23 12l-4 12q-13 0-22-9l-13 7-1 11Z" fill="var(--ink)" />
      <path d="M54 43v3m19-3v3m-17 8q8 11 16 0" />
      {strength === 1 && <path d="M16 76q6-5 13 0m83 0q-6-5-13 0" />}
      {powerful && (
        <path d="M43 68l6 9-5 4 9 4m32-17-6 9 5 4-9 4M46 96q9-7 16 0m4 0q8-7 16 0M11 70q9-11 20-2m86 2q-9-11-20-2M14 81q8 6 16 0m84 0q-8 6-16 0" />
      )}
    </svg>
  );
}
