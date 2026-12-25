import type { CharacterId } from '@bang/shared';

interface CharacterPortraitProps {
  nickname: string;
  avatar?: string | null;
  character?: CharacterId;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<CharacterPortraitProps['size']>, string> = {
  sm: 'h-8 w-8',
  md: 'h-11 w-11',
  lg: 'h-16 w-16',
  xl: 'h-[72px] w-[72px]',
};

interface Palette {
  bg1: string;
  bg2: string;
  ink: string;
  accent: string;
}

const CHARACTER_PALETTES: Partial<Record<CharacterId, Palette>> = {
  BART_CASSIDY: { bg1: '#e6cfa3', bg2: '#a87d48', ink: '#241812', accent: '#8f2c22' },
  BLACK_JACK: { bg1: '#d9d2c5', bg2: '#6f6559', ink: '#171412', accent: '#9b2622' },
  CALAMITY_JANET: { bg1: '#ebd5b0', bg2: '#b37a4e', ink: '#261812', accent: '#a8472e' },
  EL_GRINGO: { bg1: '#edd29c', bg2: '#b8683a', ink: '#2a1810', accent: '#2e6b54' },
  JESSE_JONES: { bg1: '#dec8a6', bg2: '#8a6845', ink: '#1f1612', accent: '#5a3a26' },
  JOURDONNAIS: { bg1: '#d4dce3', bg2: '#566f87', ink: '#19222b', accent: '#c89b4b' },
  KIT_CARLSON: { bg1: '#e2d4b4', bg2: '#7d7a4f', ink: '#201e14', accent: '#8c5a2b' },
  LUCKY_DUKE: { bg1: '#dfeccd', bg2: '#6e8c58', ink: '#1b2416', accent: '#c89b4b' },
  PAUL_REGRET: { bg1: '#d8d5dd', bg2: '#6a6275', ink: '#1c1821', accent: '#7c5c28' },
  PEDRO_RAMIREZ: { bg1: '#edd1a8', bg2: '#a85f3c', ink: '#261610', accent: '#2c2019' },
  ROSE_DOOLAN: { bg1: '#e8d2cd', bg2: '#8f5d56', ink: '#261716', accent: '#365873' },
  SID_KETCHUM: { bg1: '#d8e3da', bg2: '#597861', ink: '#18241b', accent: '#9b2622' },
  SLAB_THE_KILLER: { bg1: '#d4c3be', bg2: '#6e3d38', ink: '#1a0f0e', accent: '#b83c32' },
  SUZY_LAFAYETTE: { bg1: '#efe0d5', bg2: '#a67b72', ink: '#291a19', accent: '#8f2c3c' },
  VULTURE_SAM: { bg1: '#d6cdc2', bg2: '#5c5247', ink: '#1b1714', accent: '#8a6b3e' },
  WILLY_THE_KID: { bg1: '#ebd8ab', bg2: '#b0843c', ink: '#24180f', accent: '#8c2b22' },
};

const DEFAULT_PALETTE: Palette = {
  bg1: '#e4cfab',
  bg2: '#8f6a3d',
  ink: '#221712',
  accent: '#9b2622',
};

function renderAccessory(character: CharacterId | undefined, p: Palette) {
  switch (character) {
    case 'BART_CASSIDY':
      // Classic wide cowboy hat + red bandana
      return (
        <>
          <path d="M12 30c9-2 31-2 40 0-3-4-9-4-11-11-1-4-5-6-9-6s-8 2-9 6c-2 7-8 7-11 11z" fill={p.ink} />
          <path d="M21 25h22" stroke="#c89b4b" strokeWidth="2.2" />
          <path d="M21 44l11 9 11-9-4-3H25l-4 3z" fill={p.accent} />
        </>
      );
    case 'BLACK_JACK':
      // Gambler derby hat + ace card peek
      return (
        <>
          <path d="M16 28c6-1.5 26-1.5 32 0-1-10-6-16-16-16s-15 6-16 16z" fill={p.ink} />
          <path d="M14 28h36" stroke={p.ink} strokeWidth="3.2" strokeLinecap="round" />
          <rect x="42" y="42" width="11" height="15" rx="1.5" transform="rotate(14 47 49)" fill="#f7efdc" stroke={p.ink} strokeWidth="1.4" />
          <circle cx="47.5" cy="49.5" r="2" fill={p.accent} />
        </>
      );
    case 'CALAMITY_JANET':
      // Frontier hat with feather + scarf
      return (
        <>
          <path d="M11 29c10-2 32-2 42 0-4-4-10-4-12-10-2-4-5-6-9-6s-7 2-9 6c-2 6-8 6-12 10z" fill={p.ink} />
          <path d="M40 20c5-7 10-9 13-8-2 5-6 9-12 11z" fill={p.accent} />
          <path d="M22 45h20l-10 8z" fill="#c89b4b" />
        </>
      );
    case 'EL_GRINGO':
      // Wide sombrero + serape stripes
      return (
        <>
          <path d="M6 29c12-4 40-4 52 0-7-4-14-5-16-12-2-4-6-6-10-6s-8 2-10 6c-2 7-9 8-16 12z" fill={p.ink} />
          <path d="M21 23h22" stroke="#e3be76" strokeWidth="2" />
          <path d="M14 54l18-6 18 6v10H14z" fill={p.accent} opacity="0.85" />
          <path d="M18 57h28M16 61h32" stroke="#e3be76" strokeWidth="1.5" />
        </>
      );
    case 'JESSE_JONES':
      // Outlaw mask bandana + tilted brim
      return (
        <>
          <path d="M10 29c11-4 33-2 44 1-3-5-10-5-11-11-1-5-6-7-11-7s-9 2-10 7c-1 6-8 5-12 10z" fill={p.ink} />
          <path d="M22 36h20l-2 10c-5 4-11 4-16 0l-2-10z" fill={p.accent} />
          <path d="M25 39l14 4M39 39l-14 4" stroke="#e8d6b3" strokeWidth="0.9" opacity="0.5" />
        </>
      );
    case 'JOURDONNAIS':
      // Cavalry kepi cap + gold badge
      return (
        <>
          <path d="M18 26l3-12h22l3 12H18z" fill={p.ink} />
          <path d="M16 27c10-2 22-2 32 0l-2 4c-9-2-19-2-28 0l-2-4z" fill="#11161c" />
          <circle cx="32" cy="19" r="3.2" fill={p.accent} />
          <path d="M17 50l15 7 15-7" stroke={p.accent} strokeWidth="2.4" fill="none" />
        </>
      );
    case 'KIT_CARLSON':
      // Scout coonskin cap + brass buckle
      return (
        <>
          <path d="M17 28c1-11 7-16 15-16s14 5 15 16H17z" fill="#4f3825" stroke={p.ink} strokeWidth="1.4" />
          <path d="M44 26c6 3 8 10 5 15-3-3-6-6-7-11z" fill="#3a2819" stroke={p.ink} strokeWidth="1" />
          <path d="M19 23h26" stroke="#c89b4b" strokeWidth="2" strokeDasharray="3 2" />
        </>
      );
    case 'LUCKY_DUKE':
      // Tall top hat + gold horseshoe pin
      return (
        <>
          <path d="M20 27V12c0-2 5-3 12-3s12 1 12 3v15H20z" fill={p.ink} />
          <path d="M14 27h36" stroke={p.ink} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M20 22h24" stroke={p.accent} strokeWidth="2.6" />
          <path d="M29 14a3.5 3.5 0 116 0" stroke="#f0d59b" strokeWidth="1.4" fill="none" />
        </>
      );
    case 'PAUL_REGRET':
      // High collar gambler coat + low brim
      return (
        <>
          <path d="M10 30c12-3 32-3 44 0-4-4-11-4-12-11-1-4-5-6-10-6s-9 2-10 6c-1 7-8 7-12 11z" fill={p.ink} />
          <path d="M16 44l10 12 6-5 6 5 10-12-4-4-12 10-12-10-4 4z" fill="#292230" />
          <path d="M26 24h12" stroke={p.accent} strokeWidth="2" />
        </>
      );
    case 'PEDRO_RAMIREZ':
      // Flat bolero hat + iconic mustache
      return (
        <>
          <rect x="20" y="13" width="24" height="12" rx="2" fill={p.ink} />
          <path d="M10 26h44" stroke={p.ink} strokeWidth="4.2" strokeLinecap="round" />
          <path d="M20 22h24" stroke="#c89b4b" strokeWidth="1.8" />
          <path d="M24 41c4-2 6-1 8 1 2-2 4-3 8-1-2 3-5 3-8 1-3 2-6 2-8-1z" fill="#1a120d" />
        </>
      );
    case 'ROSE_DOOLAN':
      // Frontier hat + brass spyglass circle
      return (
        <>
          <path d="M13 28c11-3 27-3 38 0-3-5-8-5-9-11-1-4-5-6-10-6s-9 2-10 6c-1 6-6 6-9 11z" fill={p.ink} />
          <circle cx="38" cy="34" r="4.8" fill="none" stroke={p.accent} strokeWidth="2" />
          <path d="M23 45c4 4 14 4 18 0" stroke={p.accent} strokeWidth="2.2" fill="none" />
        </>
      );
    case 'SID_KETCHUM':
      // Doctor bowler + cross lapel
      return (
        <>
          <path d="M16 28c1-11 7-15 16-15s15 4 16 15H16z" fill={p.ink} />
          <path d="M12 28h40" stroke={p.ink} strokeWidth="3.4" strokeLinecap="round" />
          <path d="M32 49v8M28 53h8" stroke={p.accent} strokeWidth="2.6" strokeLinecap="round" />
        </>
      );
    case 'SLAB_THE_KILLER':
      // Mean dark hat + twin scar/collar
      return (
        <>
          <path d="M8 29c14-5 34-5 48 0-5-5-11-5-12-12-1-4-6-6-12-6s-11 2-12 6c-1 7-7 7-12 12z" fill={p.ink} />
          <path d="M24 34l5 4" stroke={p.accent} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M18 48h28l-6 14H24l-6-14z" fill="#180d0c" />
        </>
      );
    case 'SUZY_LAFAYETTE':
      // Victorian hat + rose ribbon
      return (
        <>
          <path d="M12 27c10-6 30-6 40 0-3-3-8-3-10-9-1-4-5-6-10-6s-9 2-10 6c-2 6-7 6-10 9z" fill={p.ink} />
          <circle cx="22" cy="24" r="3.4" fill={p.accent} />
          <circle cx="22" cy="24" r="1.2" fill="#f7d5dc" />
          <path d="M22 47h20" stroke="#e6c278" strokeWidth="1.8" />
        </>
      );
    case 'VULTURE_SAM':
      // High jagged collar + vulture wing shadow behind
      return (
        <>
          <path d="M8 38c4-9 10-12 16-10l8 12 8-12c6-2 12 1 16 10l-8 10H16L8 38z" fill={p.ink} opacity="0.28" />
          <path d="M14 29c10-2 26-2 36 0-3-5-8-5-9-11-1-4-4-7-9-7s-8 3-9 7c-1 6-6 6-9 11z" fill={p.ink} />
          <path d="M20 44l12 10 12-10" stroke={p.accent} strokeWidth="2" fill="none" />
        </>
      );
    case 'WILLY_THE_KID':
      // Tilted outlaw hat + brass star badge
      return (
        <>
          <g transform="rotate(-7 32 24)">
            <path d="M10 29c11-3 33-3 44 0-4-4-9-4-11-11-1-4-6-6-11-6s-10 2-11 6c-2 7-7 7-11 11z" fill={p.ink} />
            <path d="M21 24h22" stroke="#e3be76" strokeWidth="2" />
          </g>
          <path d="M21 44l11 9 11-9" fill={p.accent} opacity="0.88" />
        </>
      );
    default:
      // Lone rider classic frontier hat
      return (
        <>
          <path d="M10 29c12-3 32-3 44 0-4-4-9-4-11-11-1-4-5-6-11-6s-10 2-11 6c-2 7-7 7-11 11z" fill={p.ink} />
          <path d="M21 24h22" stroke="#c89b4b" strokeWidth="1.9" />
          <path d="M22 44l10 8 10-8" fill="#7d2b22" opacity="0.8" />
        </>
      );
  }
}

export function CharacterPortrait({
  nickname,
  avatar,
  character,
  size = 'md',
  className = '',
}: CharacterPortraitProps) {
  const sizeCls = SIZE_CLASSES[size];

  if (avatar) {
    return (
      <img
        src={avatar}
        alt={`${nickname} 프로필`}
        className={`${sizeCls} shrink-0 rounded-full object-cover sepia-[0.14] contrast-[1.06] bg-[#1e1510] ${className}`}
      />
    );
  }

  const p = (character && CHARACTER_PALETTES[character]) || DEFAULT_PALETTE;
  const gradId = `cp-${character ?? 'default'}`;

  return (
    <div
      className={`${sizeCls} shrink-0 rounded-full overflow-hidden select-none bg-[#231912] ${className}`}
      aria-label={`${nickname} 초상화`}
    >
      <svg viewBox="0 0 64 64" className="h-full w-full block">
        <defs>
          <radialGradient id={gradId} cx="50%" cy="38%" r="65%">
            <stop offset="0%" stopColor={p.bg1} />
            <stop offset="100%" stopColor={p.bg2} />
          </radialGradient>
        </defs>
        <rect width="64" height="64" fill={`url(#${gradId})`} />
        {/* Faint engraving sun rays */}
        <g stroke={p.ink} strokeOpacity="0.09" strokeWidth="1">
          <path d="M32 64L4 8M32 64L20 0M32 64L44 0M32 64L60 8M32 64L0 30M32 64L64 30" />
        </g>

        {/* Shoulders / Coat */}
        <path
          d="M9 66c2-14 11-22 23-22s21 8 23 22H9z"
          fill={p.ink}
        />
        {/* Shirt V-neck */}
        <path d="M25 44l7 10 7-10H25z" fill={p.bg1} opacity="0.88" />

        {/* Head silhouette */}
        <ellipse cx="32" cy="34" rx="10.5" ry="12" fill="#3a271c" />
        {/* Brim shadow across eyes */}
        <path d="M22 30c4 3 16 3 20 0v3c-4 2.5-16 2.5-20 0v-3z" fill={p.ink} opacity="0.55" />
        {/* Subtle lit jawline highlight */}
        <path
          d="M25.5 39c2 4.5 11 4.5 13 0"
          fill="none"
          stroke={p.bg1}
          strokeWidth="1.2"
          opacity="0.4"
        />

        {/* Character-specific hat / accessory */}
        {renderAccessory(character, p)}

        {/* Inner dark vignette rim */}
        <circle
          cx="32"
          cy="32"
          r="31"
          fill="none"
          stroke={p.ink}
          strokeWidth="2.5"
          opacity="0.32"
        />
      </svg>
    </div>
  );
}
