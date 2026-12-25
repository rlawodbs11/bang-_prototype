import type { Card } from '@bang/shared';
import { CARD_META, isEquipmentCard, SUIT_SYMBOL } from '../utils/gameHelpers';
import { CardEmblem } from './WesternIcons';

export interface CardStatusTag {
  text: string;
  tone: 'target' | 'discard' | 'heal' | 'equip';
}

interface WesternCardProps {
  card: Card;
  size?: 'sm' | 'md' | 'lg';
  statusTag?: CardStatusTag | null;
  overrideDesc?: string;
  className?: string;
}

const SIZE_STYLES = {
  sm: {
    box: 'w-[84px] h-[122px] p-1.5 rounded-[7px]',
    title: 'text-[10px] px-1 py-px',
    artBox: 'py-1.5',
    emblem: 'h-7 w-7',
    desc: 'hidden',
    suit: 'text-[10px]',
  },
  md: {
    box: 'w-[116px] h-[170px] sm:w-[122px] sm:h-[178px] p-2 rounded-[9px]',
    title: 'text-[11px] sm:text-xs px-1.5 py-0.5',
    artBox: 'py-2.5 sm:py-3',
    emblem: 'h-10 w-10 sm:h-11 sm:w-11',
    desc: 'text-[9.5px] leading-[1.25] line-clamp-2',
    suit: 'text-[12px]',
  },
  lg: {
    box: 'w-[138px] h-[202px] p-2.5 rounded-[10px]',
    title: 'text-xs px-2 py-0.5',
    artBox: 'py-4',
    emblem: 'h-12 w-12',
    desc: 'text-[10.5px] leading-[1.3] line-clamp-3',
    suit: 'text-[13px]',
  },
} as const;

const TAG_CLASS: Record<CardStatusTag['tone'], string> = {
  target: 'bg-[#8f241f] text-[#fdf1ea] border-[#c5594f]',
  discard: 'bg-[#8a6121] text-[#fdf3dc] border-[#d3a756]',
  heal: 'bg-[#2f5a3a] text-[#e8f5ea] border-[#73a27d]',
  equip: 'bg-[#234159] text-[#e2edf5] border-[#5b87ab]',
};

export function WesternCard({
  card,
  size = 'md',
  statusTag,
  overrideDesc,
  className = '',
}: WesternCardProps) {
  const meta = CARD_META[card.type];
  const suit = SUIT_SYMBOL[card.suit];
  const isEquip = isEquipmentCard(card.type);
  const s = SIZE_STYLES[size];

  const emblemColor = isEquip
    ? 'text-[#25455e]'
    : card.type === 'BANG' || card.type === 'GATLING' || card.type === 'INDIANS'
      ? 'text-[#8c231e]'
      : card.type === 'BEER'
        ? 'text-[#2f593d]'
        : 'text-[#47301d]';

  const artBg = isEquip
    ? 'bg-gradient-to-b from-[#d8e1e4] via-[#c7d3d8] to-[#b5c4cb] border-[#2e516e]/40'
    : card.type === 'BANG' || card.type === 'GATLING' || card.type === 'INDIANS'
      ? 'bg-gradient-to-b from-[#eed6c4] via-[#e2bda5] to-[#cfa083] border-[#7c3525]/40'
      : card.type === 'BEER'
        ? 'bg-gradient-to-b from-[#dde6d4] via-[#c9d7bd] to-[#b5c7a7] border-[#3d6346]/40'
        : 'bg-gradient-to-b from-[#efe0bf] via-[#e2caa0] to-[#d2b382] border-[#7a522a]/40';

  return (
    <div
      className={`relative flex flex-col justify-between text-left select-none ${
        isEquip ? 'surface-parchment-blue' : 'surface-parchment'
      } ${s.box} ${className}`}
    >
      {/* Inner double hairline frame */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-[3.5px] rounded-[5px] border ${
          isEquip ? 'border-[#2e516e]/35' : 'border-[#724926]/35'
        }`}
      />

      {/* Top Printed Ribbon Title */}
      <div className="relative z-10 text-center">
        <div
          className={`w-full truncate rounded-sm font-serif-kr font-black tracking-tight ${meta.badgeColor} ${s.title}`}
        >
          {meta.name}
        </div>
      </div>

      {/* Framed Vintage Art Window */}
      <div
        className={`relative z-10 my-1 flex items-center justify-center rounded-[4px] border shadow-inner overflow-hidden ${artBg} ${s.artBox}`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 80 60"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
        >
          <g stroke="currentColor" strokeWidth="0.7" className={emblemColor}>
            <path d="M40 30L0 0M40 30L25 0M40 30L55 0M40 30L80 0M40 30L0 60M40 30L25 60M40 30L55 60M40 30L80 60" />
          </g>
        </svg>
        <CardEmblem type={card.type} className={`relative z-10 ${s.emblem} ${emblemColor}`} />
      </div>

      {/* Compact Rule Text */}
      {size !== 'sm' && (
        <p className={`relative z-10 text-center font-medium text-[#3b2b20] ${s.desc}`}>
          {overrideDesc ?? meta.desc}
        </p>
      )}

      {/* Bottom Classic Suit/Rank Index + Optional Status Stamp */}
      <div className="relative z-10 flex items-end justify-between gap-1 pt-0.5">
        <span
          className={`inline-flex items-center gap-0.5 font-black leading-none ${s.suit} ${
            suit.isRed ? 'text-[#9b2622]' : 'text-[#1c1410]'
          }`}
        >
          <span>{card.rank}</span>
          <span>{suit.symbol}</span>
        </span>

        {statusTag && (
          <span
            className={`shrink-0 rounded-sm border px-1 py-px text-[8.5px] font-bold leading-tight ${TAG_CLASS[statusTag.tone]}`}
          >
            {statusTag.text}
          </span>
        )}
      </div>
    </div>
  );
}
