import type { CSSProperties } from 'react';
import type { Card, CharacterId } from '@bang/shared';
import { isEquipmentCard } from '../utils/gameHelpers';
import { WesternCard, type CardStatusTag } from './WesternCard';

interface HandProps {
  hand: Card[];
  canAct: boolean;
  isDiscardMode: boolean;
  myCharacter?: CharacterId;
  isSidHealMode?: boolean;
  selectedAbilityIds?: string[];
  selectedTargetCardId: string | null;
  selectedDiscardIds: string[];
  onCardClick: (card: Card) => void;
}

export function Hand({
  hand,
  canAct,
  isDiscardMode,
  myCharacter,
  isSidHealMode = false,
  selectedAbilityIds = [],
  selectedTargetCardId,
  selectedDiscardIds,
  onCardClick,
}: HandProps) {
  if (hand.length === 0) {
    return (
      <div className="px-6 py-4 font-serif-kr text-sm text-[#c4ad8b]/80 drop-shadow">
        손패가 비어 있습니다
      </div>
    );
  }

  const n = hand.length;
  const mid = (n - 1) / 2;
  const stepDeg = n <= 1 ? 0 : Math.min(4.8, 24 / (n - 1));
  const overlapClass =
    n >= 8 ? '-mx-6' : n >= 6 ? '-mx-4' : n >= 4 ? '-mx-2' : '-mx-0.5';

  const getStatusTag = (card: Card): CardStatusTag | null => {
    if (selectedAbilityIds.includes(card.id)) {
      return { text: '회복용', tone: 'heal' };
    }
    if (selectedDiscardIds.includes(card.id)) {
      return { text: '버림', tone: 'discard' };
    }
    if (selectedTargetCardId === card.id) {
      return {
        text: card.type === 'JAIL' ? '수감' : '조준',
        tone: 'target',
      };
    }
    if (isEquipmentCard(card.type)) {
      return { text: '장착', tone: 'equip' };
    }
    return null;
  };

  return (
    <>
      {/* Desktop: Free-floating fanned arc rising from the bottom edge */}
      <div className="hidden md:flex items-end justify-center px-6 pt-8 pb-5">
        {hand.map((card, idx) => {
          const isTargetSelected = selectedTargetCardId === card.id;
          const isDiscardSelected = selectedDiscardIds.includes(card.id);
          const isAbilitySelected = selectedAbilityIds.includes(card.id);
          const isSelected =
            isTargetSelected || isDiscardSelected || isAbilitySelected;
          const isMissed = card.type === 'MISSED';
          const canPlayMissedAsBang =
            isMissed && myCharacter === 'CALAMITY_JANET';

          const clickable =
            isDiscardMode ||
            isSidHealMode ||
            (canAct && (!isMissed || canPlayMissedAsBang));

          const rot = Number(((idx - mid) * stepDeg).toFixed(2));
          const dropY = Math.round(
            Math.pow(idx - mid, 2) * (n >= 6 ? 1.8 : 2.9)
          );

          const fanStyle: CSSProperties & Record<string, string | number> = {
            zIndex: isSelected ? 42 : 10 + idx,
            '--fan-rot': `${rot}deg`,
            '--fan-y': `${dropY}px`,
          };

          const ringClass = isAbilitySelected
            ? 'ring-2 ring-[#7cc289] rounded-[9px]'
            : isTargetSelected
              ? 'ring-2 ring-[#d4443b] rounded-[9px]'
              : isDiscardSelected
                ? 'ring-2 ring-[#e6c278] rounded-[9px]'
                : '';

          return (
            <button
              key={card.id}
              type="button"
              disabled={!clickable}
              onClick={() => onCardClick(card)}
              style={fanStyle}
              className={`relative shrink-0 touch-manipulation focus:outline-none hand-card-fan ${overlapClass} ${
                isSelected ? 'hand-card-fan-selected' : ''
              } ${
                clickable
                  ? 'cursor-pointer'
                  : 'cursor-not-allowed brightness-[0.78] saturate-[0.82]'
              }`}
            >
              <WesternCard
                card={card}
                size="md"
                statusTag={getStatusTag(card)}
                overrideDesc={
                  canPlayMissedAsBang ? 'BANG! 대체 가능' : undefined
                }
                className={`${ringClass} shadow-[0_12px_26px_rgba(0,0,0,0.72)]`}
              />
            </button>
          );
        })}
      </div>

      {/* Mobile: Clean horizontal snap scroll strip */}
      <div className="flex md:hidden flex-nowrap overflow-x-auto snap-x gap-2.5 px-2 py-2 scrollbar-thin">
        {hand.map((card) => {
          const isTargetSelected = selectedTargetCardId === card.id;
          const isDiscardSelected = selectedDiscardIds.includes(card.id);
          const isAbilitySelected = selectedAbilityIds.includes(card.id);
          const isMissed = card.type === 'MISSED';
          const canPlayMissedAsBang =
            isMissed && myCharacter === 'CALAMITY_JANET';

          const clickable =
            isDiscardMode ||
            isSidHealMode ||
            (canAct && (!isMissed || canPlayMissedAsBang));

          const ringClass = isAbilitySelected
            ? 'ring-2 ring-[#7cc289] -translate-y-1.5'
            : isTargetSelected
              ? 'ring-2 ring-[#d4443b] -translate-y-1.5'
              : isDiscardSelected
                ? 'ring-2 ring-[#e6c278] -translate-y-1.5'
                : '';

          return (
            <button
              key={card.id}
              type="button"
              disabled={!clickable}
              onClick={() => onCardClick(card)}
              className={`shrink-0 snap-start touch-manipulation transition active:scale-95 ${
                clickable ? 'cursor-pointer' : 'cursor-not-allowed opacity-70'
              }`}
            >
              <WesternCard
                card={card}
                size="md"
                statusTag={getStatusTag(card)}
                overrideDesc={
                  canPlayMissedAsBang ? 'BANG! 대체 가능' : undefined
                }
                className={ringClass}
              />
            </button>
          );
        })}
      </div>
    </>
  );
}
