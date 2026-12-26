const shoulders = [
  'M43 69C24 71 20 85 19 107h90c-1-22-5-36-24-38Z',
  'M43 68C20 66 13 83 11 107h106c-2-24-9-41-32-39Z',
  'M43 66Q30 64 25 86l7 21h64l7-21Q98 64 85 66Z',
];
const arms = [
  'M23 90c5-7 11-7 15-3l1 20H19ZM105 90c-5-7-11-7-15-3l-1 20h20Z',
  'M14 91c9-11 20-10 26-5l2 21H11ZM114 91c-9-11-20-10-26-5l-2 21h31Z',
  'M38 81Q35 63 22 66l3-14 6-5q3-13-8-13-8 0-10 9L5 73q1 23 23 20l5-4-2-4Zm52 0q3-18 16-15l-3-14-6-5q-3-13 8-13 8 0 10 9l8 30q-1 23-23 20l-5-4 2-4Z',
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
      {powerful && <path d="M43 68l6 9-5 4 9 4m32-17-6 9 5 4-9 4M46 96q9-7 16 0m4 0q8-7 16 0M16 72q7-6 14 2m82-2q-7-6-14 2" />}
    </svg>
  );
}
