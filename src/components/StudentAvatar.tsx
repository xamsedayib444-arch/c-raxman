import type { StudentGender } from '../types/student';

interface StudentAvatarProps {
  gender: StudentGender;
  name: string;
  size?: number;
}

export function StudentAvatar({ gender, name, size = 40 }: StudentAvatarProps) {
  const isFemale = gender === 'Female';
  const bg = isFemale ? '#FDE68A' : '#CBD5E1';
  const shirt = isFemale ? '#2563EB' : '#334155';
  const hair = isFemale ? '#475569' : '#1E293B';
  const skin = '#D99B72';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`${name} avatar`}
      className="shrink-0 rounded-full"
    >
      <circle cx="24" cy="24" r="24" fill={bg} />
      <mask
        id={`avatar-mask-${gender}-${size}`}
        style={{ maskType: 'alpha' }}
        maskUnits="userSpaceOnUse"
        x="0"
        y="0"
        width="48"
        height="48"
      >
        <circle cx="24" cy="24" r="24" fill="#FFFFFF" />
      </mask>
      <g mask={`url(#avatar-mask-${gender}-${size})`}>
        {/* Shoulders / Shirt */}
        <path
          d="M8 48C8 38.6 15.2 33 24 33C32.8 33 40 38.6 40 48H8Z"
          fill={shirt}
        />
        {/* Neck */}
        <rect x="20.5" y="27" width="7" height="8" rx="3.5" fill={skin} />
        {/* Hair / Hijab silhouette */}
        {isFemale ? (
          <path
            d="M12.5 22C12.5 14.2 17.6 9.5 24 9.5C30.4 9.5 35.5 14.2 35.5 22V35.5C33 37 29.2 38 24 38C18.8 38 15 37 12.5 35.5V22Z"
            fill={hair}
          />
        ) : (
          <path
            d="M15 19.5C15 13.8 19 10.5 24 10.5C29 10.5 33 13.8 33 19.5V21H15V19.5Z"
            fill={hair}
          />
        )}
        {/* Face */}
        <circle cx="24" cy="21.5" r="7.5" fill={skin} />
        {/* Subtle facial features */}
        <circle cx="21.4" cy="21" r="0.9" fill="#1E293B" />
        <circle cx="26.6" cy="21" r="0.9" fill="#1E293B" />
        <path
          d="M21.8 24.4C22.4 25.1 25.6 25.1 26.2 24.4"
          stroke="#7C2D12"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
