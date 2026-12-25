import type { CardType, Role } from '@bang/shared';

interface IconProps {
  className?: string;
}

export function BulletIcon({
  filled,
  className = 'h-4 w-2.5',
}: {
  filled: boolean;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 12 22" className={className} aria-hidden="true">
      {filled ? (
        <>
          <path
            d="M6 1C3.8 1 2.4 4.2 2.4 7.5H9.6C9.6 4.2 8.2 1 6 1Z"
            fill="#d99438"
            stroke="#6f4318"
            strokeWidth="0.9"
          />
          <rect
            x="2.2"
            y="7.5"
            width="7.6"
            height="11.2"
            rx="0.6"
            fill="#e2bc6b"
            stroke="#6f4318"
            strokeWidth="0.9"
          />
          <rect x="3.5" y="8.2" width="1.6" height="9.6" fill="#f7e2ad" opacity="0.6" />
          <rect
            x="1.4"
            y="18.6"
            width="9.2"
            height="2.4"
            rx="0.6"
            fill="#b58333"
            stroke="#5b3614"
            strokeWidth="0.8"
          />
        </>
      ) : (
        <>
          <path
            d="M6 1.2C4 1.2 2.6 4.3 2.6 7.5H9.4C9.4 4.3 8 1.2 6 1.2Z"
            fill="none"
            stroke="#5c4a3a"
            strokeWidth="1"
            strokeDasharray="1.8 1.4"
            opacity="0.55"
          />
          <rect
            x="2.4"
            y="7.5"
            width="7.2"
            height="11"
            rx="0.6"
            fill="rgba(26,18,14,0.45)"
            stroke="#5c4a3a"
            strokeWidth="1"
          />
          <rect
            x="1.6"
            y="18.5"
            width="8.8"
            height="2.2"
            rx="0.5"
            fill="#3a2c22"
            stroke="#5c4a3a"
            strokeWidth="0.9"
          />
        </>
      )}
    </svg>
  );
}

export function RoleEmblem({
  role,
  className = 'h-4 w-4',
}: {
  role: Role | null;
  className?: string;
}) {
  if (role === 'SHERIFF') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
        <path d="M12 1.8l2.5 5.1 5.6.5-4.2 3.8 1.2 5.5-5.1-2.8-5.1 2.8 1.2-5.5-4.2-3.8 5.6-.5L12 1.8z" />
        <circle cx="12" cy="11.2" r="2.2" fill="#1e1611" opacity="0.45" />
      </svg>
    );
  }
  if (role === 'DEPUTY') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
        <path d="M12 2.5L4.5 5.5v6c0 5 3.4 8.5 7.5 10 4.1-1.5 7.5-5 7.5-10v-6L12 2.5z" fill="currentColor" fillOpacity="0.2" />
        <path d="M12 7.2l1.2 2.6 2.8.3-2.1 1.9.6 2.8-2.5-1.4-2.5 1.4.6-2.8-2.1-1.9 2.8-.3L12 7.2z" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (role === 'OUTLAW') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="8" fill="currentColor" fillOpacity="0.16" />
        <path d="M8 8l8 8M16 8l-8 8" />
        <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (role === 'RENEGADE') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
        <path d="M12 2l2.6 6.2L21 9.1l-4.7 4.4 1.2 6.5-5.5-3.2-5.5 3.2 1.2-6.5L3 9.1l6.4-.9L12 2zm0 5.3l-1.4 3.4 1.4 6.1 1.4-6.1L12 7.3z" fillOpacity="0.9" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M9.6 9.2a2.5 2.5 0 014.8.8c0 1.6-2.4 2.1-2.4 3.7" strokeLinecap="round" />
      <circle cx="12" cy="17.2" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function CardEmblem({
  type,
  className = 'h-7 w-7',
}: {
  type: CardType;
  className?: string;
}) {
  switch (type) {
    case 'BANG':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M16 3l2.4 6.8L25 7l-3.6 6.2L28 16l-6.6 2.8L25 25l-6.6-2.8L16 29l-2.4-6.8L7 25l3.6-6.2L4 16l6.6-2.8L7 7l6.6 2.8L16 3z" fill="currentColor" fillOpacity="0.18" />
          <circle cx="16" cy="16" r="3.4" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'MISSED':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 23c6-1.5 11-6 15-14" />
          <path d="M15 9h5v5" />
          <path d="M22 21c-2.5 3-6.5 4.2-10 2.5" strokeDasharray="3 3" />
          <circle cx="24" cy="18" r="2.2" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'BEER':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M8 11h12v14a2 2 0 01-2 2h-8a2 2 0 01-2-2V11z" fill="currentColor" fillOpacity="0.16" />
          <path d="M20 14h3.5a2.5 2.5 0 010 5H20" />
          <path d="M7.5 11c0-2.5 2-4.2 4.2-4.2 1-1.6 3.5-1.8 4.8-.3 2.1-.3 4 1.5 3.8 4.5" />
          <path d="M12 15v8M16 15v8" opacity="0.7" />
        </svg>
      );
    case 'STAGECOACH':
    case 'WELLS_FARGO':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="16" cy="16" r="11" />
          <circle cx="16" cy="16" r="2.6" fill="currentColor" stroke="none" />
          <path d="M16 5v22M5 16h22M8.2 8.2l15.6 15.6M23.8 8.2L8.2 23.8" />
        </svg>
      );
    case 'BARREL':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <path d="M10 6h12c2.8 4.5 2.8 15.5 0 20H10c-2.8-4.5-2.8-15.5 0-20z" fill="currentColor" fillOpacity="0.16" />
          <path d="M8.5 11.5h15M8.5 20.5h15" />
          <path d="M16 6v20" opacity="0.55" />
        </svg>
      );
    case 'MUSTANG':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" aria-hidden="true">
          <path d="M9 8v9a7 7 0 0014 0V8" />
          <path d="M6.5 8h5M20.5 8h5" />
          <circle cx="9" cy="14" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="23" cy="14" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="16" cy="24" r="0.9" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'SCOPE':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
          <circle cx="16" cy="16" r="8.5" />
          <circle cx="16" cy="16" r="3" />
          <path d="M16 3v6M16 23v6M3 16h6M23 16h6" />
        </svg>
      );
    case 'JAIL':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <rect x="5" y="6" width="22" height="20" rx="1.5" />
          <path d="M10.5 6v20M16 6v20M21.5 6v20" />
          <path d="M5 12h22M5 20h22" opacity="0.65" />
        </svg>
      );
    case 'DYNAMITE':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="8" y="13" width="4.5" height="14" rx="1" fill="currentColor" fillOpacity="0.22" />
          <rect x="13.8" y="13" width="4.5" height="14" rx="1" fill="currentColor" fillOpacity="0.22" />
          <rect x="19.5" y="13" width="4.5" height="14" rx="1" fill="currentColor" fillOpacity="0.22" />
          <path d="M7.5 18h17M7.5 22h17" />
          <path d="M16 13c0-3 2-5 5-5" />
          <path d="M23 5l1 2.2L26.2 8 24 9l-1 2.2L22 9l-2.2-1 2.2-.8L23 5z" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'WEAPON_VOLCANIC':
    case 'WEAPON_SCHOFIELD':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 13h20v4H13l-2.5 8H6l2.5-8H4v-4z" fill="currentColor" fillOpacity="0.16" />
          <path d="M24 14h4M15 17v2.5a2 2 0 01-2 2h-1" />
          <path d="M7 13v-2h4" />
        </svg>
      );
    case 'WEAPON_REMINGTON':
    case 'WEAPON_CARABINE':
    case 'WEAPON_WINCHESTER':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M2 15h27M21 15l-3 5-6-1-7 4-2-4 6-4" fill="currentColor" fillOpacity="0.16" />
          <path d="M24 12.5v2.5M14 15v-2.2h4" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
          <rect x="7" y="5" width="18" height="22" rx="2" fill="currentColor" fillOpacity="0.12" />
          <path d="M12 12h8M12 16h8M12 20h5" />
        </svg>
      );
  }
}

export function IconBook({ className = 'h-3.5 w-3.5' }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 4.5C5.2 3.6 7.8 3.6 10 5c2.2-1.4 4.8-1.4 7-.5v11.2c-2.2-.9-4.8-.9-7 .5-2.2-1.4-4.8-1.4-7-.5V4.5z" />
      <path d="M10 5v11.2" />
    </svg>
  );
}

export function IconVolumeOn({ className = 'h-3.5 w-3.5' }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 8h3l4-3.5v11L6 12H3V8z" fill="currentColor" fillOpacity="0.2" />
      <path d="M13.2 7.2a4 4 0 010 5.6M15.6 5a7 7 0 010 10" />
    </svg>
  );
}

export function IconVolumeOff({ className = 'h-3.5 w-3.5' }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 8h3l4-3.5v11L6 12H3V8z" fill="currentColor" fillOpacity="0.2" />
      <path d="M13.5 7.5l4 5M17.5 7.5l-4 5" />
    </svg>
  );
}

export function IconImage({ className = 'h-3.5 w-3.5' }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2.5" y="3.5" width="15" height="13" rx="1.8" />
      <circle cx="7" cy="7.5" r="1.4" />
      <path d="M3 14.5l4.2-4 3.4 3 2.5-2.2 4.4 3.7" />
    </svg>
  );
}

export function IconShuffle({ className = 'h-3.5 w-3.5' }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2.5 5.5h3.2l8.6 9h3.2M14.8 12l2.7 2.5-2.7 2.5" />
      <path d="M2.5 14.5h3.2l2.3-2.4M12 7.9l2.3-2.4h3.2M14.8 3l2.7 2.5-2.7 2.5" />
    </svg>
  );
}

export function IconScroll({ className = 'h-3.5 w-3.5' }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 3.5h10a2 2 0 012 2V15a1.5 1.5 0 01-1.5 1.5H5.5A2 2 0 013.5 14.5V5.5A2 2 0 015 3.5z" />
      <path d="M6.8 7.5h6.4M6.8 10.5h6.4M6.8 13.5h4" />
    </svg>
  );
}

export function IconExit({ className = 'h-3.5 w-3.5' }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 3.5H5.5a2 2 0 00-2 2v9a2 2 0 002 2H11" />
      <path d="M13 6.5l3.5 3.5-3.5 3.5M7.5 10h9" />
    </svg>
  );
}

export function IconDust({ className = 'h-3.5 w-3.5' }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="currentColor" aria-hidden="true">
      <circle cx="5.5" cy="7" r="1.4" />
      <circle cx="11.5" cy="4.5" r="1.1" />
      <circle cx="14.5" cy="10.5" r="1.6" />
      <circle cx="7.5" cy="13.5" r="1.2" />
      <circle cx="12" cy="15.5" r="0.9" />
    </svg>
  );
}

export function IconInfo({ className = 'h-3.5 w-3.5' }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
      <circle cx="10" cy="10" r="7.2" />
      <path d="M10 9.2v4.3" />
      <circle cx="10" cy="6.4" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconCards({ className = 'h-3.5 w-3.5' }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4.5" width="9" height="12" rx="1.4" transform="rotate(-8 7.5 10.5)" fill="currentColor" fillOpacity="0.14" />
      <rect x="7.5" y="4" width="9" height="12" rx="1.4" fill="currentColor" fillOpacity="0.22" />
    </svg>
  );
}

export function IconClose({ className = 'h-3.5 w-3.5' }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
    </svg>
  );
}

export function IconCheck({ className = 'h-3.5 w-3.5' }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4.5 10.5l3.6 3.6 7.4-8" />
    </svg>
  );
}
