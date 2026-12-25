import type { CardType, GameEffectType, PublicPlayer, Role } from '@bang/shared';
import { CARD_META, CHARACTER_META, ROLE_META } from '../utils/gameHelpers';
import { CharacterPortrait } from './CharacterPortrait';
import {
  BulletIcon,
  CardEmblem,
  IconCards,
  IconInfo,
  RoleEmblem,
} from './WesternIcons';

export interface SeatEffectItem {
  id: number;
  type: GameEffectType;
  amount?: number;
  label?: string;
}

interface PlayerSeatProps {
  player: PublicPlayer;
  isMe: boolean;
  myRole: Role;
  isCurrentTurn: boolean;
  isPendingTarget: boolean;
  distanceFromMe: number;
  targetingActive: boolean;
  isTargetable: boolean;
  compact?: boolean;
  activeEffects?: SeatEffectItem[];
  onSelectTarget?: (playerId: string) => void;
  onInspectPlayer?: (player: PublicPlayer) => void;
}

function equipTagStyle(type: CardType): string {
  if (type === 'JAIL') {
    return 'border-[#a84f47]/80 bg-[#2f1816]/95 text-[#f2cbc5]';
  }
  if (type === 'DYNAMITE') {
    return 'border-[#dc723a]/85 bg-[#401b10]/95 text-[#ffe0cc]';
  }
  return 'border-[#5480a1]/80 bg-[#1a2e3d]/95 text-[#d4e7f4]';
}

function renderFloatingEffect(ef: SeatEffectItem) {
  switch (ef.type) {
    case 'HIT':
      return {
        text: `-${ef.amount ?? 1} 탄환`,
        cls: 'border-[#e07d73] bg-[#7f1e1a] text-[#fff1eb]',
      };
    case 'DYNAMITE_BOOM':
      return {
        text: `폭발 -${ef.amount ?? 3}`,
        cls: 'border-[#f3a45f] bg-[#8f2e12] text-[#fff3e2]',
      };
    case 'HEAL':
      return {
        text: `+${ef.amount ?? 1} 회복`,
        cls: 'border-[#84b890] bg-[#264b31] text-[#eaf7ec]',
      };
    case 'MISSED':
      return {
        text: ef.label ?? '빗나감!',
        cls: 'border-[#7fa8c6] bg-[#23435a] text-[#eaf3f9]',
      };
    case 'JAIL_SKIP':
      return {
        text: '수감 · 스킵',
        cls: 'border-[#a69278] bg-[#302720] text-[#efe3cc]',
      };
    case 'DEATH':
      return {
        text: '사망',
        cls: 'border-[#c84942] bg-[#1a0d0c] text-[#f4b0aa]',
      };
    case 'EQUIP':
      return {
        text: '장착 완료',
        cls: 'border-[#6d95b5] bg-[#1f3647] text-[#dcebf5]',
      };
    case 'DRAW':
      return {
        text: `+${ef.amount ?? 1}장`,
        cls: 'border-[#e3be76] bg-[#6d4f1d] text-[#fbf0d8]',
      };
    case 'BANG':
      return {
        text: 'BANG!',
        cls: 'border-[#e3be76] bg-[#7d241f] text-[#fbeee2]',
      };
  }
}

export function PlayerSeat({
  player,
  isMe,
  myRole,
  isCurrentTurn,
  isPendingTarget,
  distanceFromMe,
  targetingActive,
  isTargetable,
  compact = false,
  activeEffects = [],
  onSelectTarget,
  onInspectPlayer,
}: PlayerSeatProps) {
  const visibleRole = isMe ? myRole : player.role;
  const roleInfo = visibleRole ? ROLE_META[visibleRole] : null;
  const charMeta = player.character ? CHARACTER_META[player.character] : null;
  const weaponCard = player.equipped.find((c) => c.type.startsWith('WEAPON_'));
  const otherEquips = player.equipped.filter((c) => !c.type.startsWith('WEAPON_'));

  const latestEffect =
    activeEffects.length > 0 ? activeEffects[activeEffects.length - 1] : null;

  let animClass = '';
  if (latestEffect?.type === 'DYNAMITE_BOOM') {
    animClass = 'animate-bang-boom-shake';
  } else if (latestEffect?.type === 'HIT') {
    animClass = 'animate-bang-shake';
  } else if (latestEffect?.type === 'HEAL') {
    animClass = 'animate-bang-heal';
  } else if (latestEffect?.type === 'MISSED') {
    animClass = 'animate-bang-dodge';
  }

  const floatingList = activeEffects.filter(
    (ef) => ef.type !== 'BANG' && ef.type !== 'DRAW'
  );

  // Mobile compact plaque layout
  if (compact) {
    const mobileRing =
      isPendingTarget
        ? 'ring-2 ring-[#c83b32] border-[#e07d73]'
        : targetingActive && isTargetable
          ? 'ring-2 ring-[#d4443b] border-[#f09489] cursor-pointer'
          : isCurrentTurn
            ? 'ring-2 ring-[#e3be76] border-[#e3be76]'
            : '';

    return (
      <div
        role={targetingActive && isTargetable ? 'button' : undefined}
        tabIndex={targetingActive && isTargetable ? 0 : undefined}
        onClick={() => {
          if (targetingActive && isTargetable && onSelectTarget) {
            onSelectTarget(player.id);
          }
        }}
        onKeyDown={(e) => {
          if (
            (e.key === 'Enter' || e.key === ' ') &&
            targetingActive &&
            isTargetable &&
            onSelectTarget
          ) {
            e.preventDefault();
            onSelectTarget(player.id);
          }
        }}
        className={`relative surface-leather rounded-[10px] p-2.5 w-full select-none ${mobileRing} ${animClass} ${
          !player.isAlive ? 'opacity-65 grayscale-[0.65]' : ''
        }`}
      >
        {!player.isAlive && (
          <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
            <span className="font-western text-xs tracking-[0.2em] text-[#cf4941] border-2 border-[#cf4941] bg-[#1a0e0d]/85 px-2 py-0.5 -rotate-12">
              DEAD
            </span>
          </div>
        )}

        {floatingList.length > 0 && (
          <div className="pointer-events-none absolute -top-3 left-1/2 z-30 flex flex-col items-center gap-0.5">
            {floatingList.map((ef) => {
              const badge = renderFloatingEffect(ef);
              return (
                <span
                  key={ef.id}
                  className={`whitespace-nowrap rounded border px-2 py-0.5 text-[10px] font-black shadow-lg animate-bang-float-up ${badge.cls}`}
                >
                  {badge.text}
                </span>
              );
            })}
          </div>
        )}

        <div className="flex items-center gap-2 mb-1.5">
          <CharacterPortrait
            nickname={player.nickname}
            avatar={player.avatar}
            character={player.character}
            size="sm"
            className="ring-1 ring-[#c89b4b]/70"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-1">
              <span className="truncate font-serif-kr font-bold text-xs text-[#f3e7cf]">
                {player.nickname}
                {isMe ? ' (나)' : ''}
              </span>
              {roleInfo ? (
                <span
                  className={`shrink-0 inline-flex items-center gap-0.5 rounded-sm border px-1 py-px text-[9px] font-bold ${roleInfo.badgeClass}`}
                >
                  <RoleEmblem role={visibleRole} className="h-2.5 w-2.5" />
                  <span>{roleInfo.name}</span>
                </span>
              ) : (
                <RoleEmblem role={null} className="h-3.5 w-3.5 text-[#9e8669]" />
              )}
            </div>
            {charMeta && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onInspectPlayer?.(player);
                }}
                className="inline-flex items-center gap-1 text-[10px] text-[#dfc082] truncate max-w-full cursor-pointer"
              >
                <span className="truncate font-serif-kr">{charMeta.name}</span>
                <IconInfo className="h-2.5 w-2.5 shrink-0" />
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-1 mb-1">
          <div className="flex items-center gap-[2px]">
            {Array.from({ length: player.maxHp }).map((_, i) => (
              <BulletIcon key={i} filled={i < player.hp} className="h-3.5 w-2" />
            ))}
          </div>
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#e6d5b7]">
            <IconCards className="h-3 w-3 text-[#c89b4b]" />
            <span>{player.handCount}</span>
          </span>
        </div>

        <div className="flex items-center justify-between text-[10px] text-[#b89f7e]">
          <span className="truncate">
            {weaponCard
              ? `${CARD_META[weaponCard.type].name} (${player.weaponRange})`
              : `콜트 (${player.weaponRange})`}
          </span>
          {player.isAlive && !isMe && (
            <span className="rounded-sm bg-[#19120d] border border-[#6e563c]/40 px-1 text-[#dfc082]">
              거리 {distanceFromMe}
            </span>
          )}
        </div>

        {otherEquips.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-1">
            {otherEquips.map((eq) => (
              <span
                key={eq.id}
                className={`inline-flex items-center gap-0.5 rounded-sm border px-1 py-px text-[9px] font-semibold ${equipTagStyle(
                  eq.type
                )}`}
              >
                <CardEmblem type={eq.type} className="h-2.5 w-2.5" />
                <span>{CARD_META[eq.type].name}</span>
              </span>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Desktop: Object-style Saloon Medallion Seat (No boxy card!)
  const miniCardCount = Math.min(player.handCount, 3);
  const frameClass =
    targetingActive && isTargetable
      ? 'medallion-frame-target'
      : isPendingTarget
        ? 'medallion-frame-target'
        : isCurrentTurn && player.isAlive
          ? 'medallion-frame-turn'
          : 'medallion-frame';

  return (
    <div
      role={targetingActive && isTargetable ? 'button' : undefined}
      tabIndex={targetingActive && isTargetable ? 0 : undefined}
      onClick={() => {
        if (targetingActive && isTargetable && onSelectTarget) {
          onSelectTarget(player.id);
        }
      }}
      onKeyDown={(e) => {
        if (
          (e.key === 'Enter' || e.key === ' ') &&
          targetingActive &&
          isTargetable &&
          onSelectTarget
        ) {
          e.preventDefault();
          onSelectTarget(player.id);
        }
      }}
      className={`group relative flex flex-col items-center select-none ${
        targetingActive && isTargetable
          ? 'cursor-pointer transition-transform hover:scale-105'
          : ''
      } ${animClass} ${!player.isAlive ? 'opacity-65 grayscale-[0.68]' : ''}`}
    >
      {/* Warm saloon lamp spotlight behind active turn player */}
      {isCurrentTurn && player.isAlive && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 h-44 w-44 rounded-full table-spotlight -z-10"
        />
      )}

      {/* Floating combat effects */}
      {floatingList.length > 0 && (
        <div className="pointer-events-none absolute -top-7 left-1/2 z-40 flex flex-col items-center gap-0.5">
          {floatingList.map((ef) => {
            const badge = renderFloatingEffect(ef);
            return (
              <span
                key={ef.id}
                className={`whitespace-nowrap rounded border px-2 py-0.5 text-[11px] font-black tracking-wide shadow-lg animate-bang-float-up ${badge.cls}`}
              >
                {badge.text}
              </span>
            );
          })}
        </div>
      )}

      {/* Portrait Medallion + Role Seal + Mini Fanned Card Backs */}
      <div className="relative flex items-center justify-center">
        <button
          type="button"
          onClick={(e) => {
            if (targetingActive && isTargetable) return;
            e.stopPropagation();
            onInspectPlayer?.(player);
          }}
          title={charMeta ? `${charMeta.name}: ${charMeta.desc}` : player.nickname}
          className={`relative rounded-full overflow-visible ${
            targetingActive && isTargetable ? 'cursor-pointer' : 'cursor-pointer'
          } ${frameClass}`}
        >
          <CharacterPortrait
            nickname={player.nickname}
            avatar={player.avatar}
            character={player.character}
            size="xl"
          />

          {/* Eliminated DEAD stamp */}
          {!player.isAlive && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <span className="font-western text-[12px] tracking-[0.16em] text-[#db4e45] border-2 border-[#db4e45] bg-[#1a0d0c]/88 px-1.5 py-0.5 -rotate-12 shadow-lg">
                DEAD
              </span>
            </span>
          )}
        </button>

        {/* Role Wax/Brass Seal tucked on top-left rim */}
        <div
          title={roleInfo ? `${roleInfo.name}` : '직업 비공개'}
          className={`absolute -top-1 -left-2 z-20 flex h-7 w-7 items-center justify-center rounded-full border shadow-md ${
            roleInfo
              ? roleInfo.badgeClass
              : 'border-[#7c6142] bg-[#211812] text-[#a99071]'
          }`}
        >
          <RoleEmblem role={visibleRole} className="h-3.5 w-3.5" />
        </div>

        {/* Opponent mini fanned red card backs (handCount) */}
        {player.handCount > 0 && player.isAlive && (
          <div
            title={`손패 ${player.handCount}장`}
            className="absolute -right-7 top-3 flex items-center z-10 pointer-events-none"
          >
            <div className="relative h-10 w-8">
              {Array.from({ length: miniCardCount }).map((_, idx) => (
                <span
                  key={idx}
                  style={{
                    transform: `translateX(${idx * 4}px) rotate(${
                      (idx - (miniCardCount - 1) / 2) * 10
                    }deg)`,
                  }}
                  className="absolute top-0 left-0 h-9 w-6 rounded-[3px] card-back-western"
                />
              ))}
              <span className="absolute -bottom-1 right-0 rounded-full border border-[#e3be76] bg-[#1d140e] px-1.5 py-px font-mono text-[10px] font-bold text-[#f3dfb6] shadow">
                {player.handCount}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Overlapping Riveted Leather Nameplate Ribbon */}
      <div
        className={`relative z-10 -mt-2.5 min-w-[152px] max-w-[180px] rounded-md px-2.5 py-1.5 text-center shadow-[0_8px_18px_rgba(0,0,0,0.75)] ${
          targetingActive && isTargetable
            ? 'border border-[#e67367] bg-[#3f1613]/95'
            : isCurrentTurn && player.isAlive
              ? 'surface-leather border-[#e6c278]'
              : 'surface-leather'
        }`}
      >
        <div className="flex items-center justify-center gap-1.5">
          <span className="truncate font-serif-kr text-xs font-black text-[#f5e9d2]">
            {player.nickname}
          </span>
          {roleInfo && (
            <span className="shrink-0 text-[9px] font-bold text-[#e3be76]">
              {roleInfo.name}
            </span>
          )}
        </div>

        {charMeta && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onInspectPlayer?.(player);
            }}
            className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-medium text-[#d4b680] hover:text-[#f5dfa8] max-w-full cursor-pointer"
          >
            <span className="truncate font-serif-kr">{charMeta.name}</span>
            <IconInfo className="h-2.5 w-2.5 shrink-0 opacity-80" />
          </button>
        )}

        {/* Brass Bullet Belt */}
        <div
          className="mt-1 flex items-center justify-center gap-[3px]"
          title={`체력 ${player.hp}/${player.maxHp}`}
        >
          {Array.from({ length: player.maxHp }).map((_, i) => (
            <BulletIcon key={i} filled={i < player.hp} className="h-[15px] w-[9px]" />
          ))}
        </div>

        {/* Weapon & Distance Footer */}
        <div className="mt-1 flex items-center justify-between gap-2 border-t border-[#7c5c28]/30 pt-1 text-[10px] text-[#baa282]">
          <span className="inline-flex items-center gap-0.5 truncate">
            <CardEmblem
              type={weaponCard?.type ?? 'WEAPON_SCHOFIELD'}
              className="h-2.5 w-2.5 shrink-0 text-[#c89b4b]"
            />
            <span className="truncate">
              {weaponCard
                ? `${CARD_META[weaponCard.type].name}(${player.weaponRange})`
                : `콜트(${player.weaponRange})`}
            </span>
          </span>

          {player.isAlive && !isMe && (
            <span
              className={`shrink-0 rounded-sm px-1 py-px text-[9px] font-bold ${
                targetingActive && isTargetable
                  ? 'bg-[#b8322b] text-[#fff1eb]'
                  : 'bg-[#140e0a] text-[#e0c48e] border border-[#7c5c28]/45'
              }`}
            >
              거리 {distanceFromMe}
            </span>
          )}
        </div>
      </div>

      {/* Tucked Blue Equipment Chips Underneath */}
      {otherEquips.length > 0 && (
        <div className="mt-1 flex flex-wrap justify-center gap-1 max-w-[190px]">
          {otherEquips.map((eq) => (
            <span
              key={eq.id}
              className={`inline-flex items-center gap-1 rounded-sm border px-1.5 py-0.5 text-[10px] font-semibold shadow-md ${equipTagStyle(
                eq.type
              )}`}
            >
              <CardEmblem type={eq.type} className="h-3 w-3 shrink-0" />
              <span>{CARD_META[eq.type].name}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
