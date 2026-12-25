import type { PublicPlayer } from '@bang/shared';
import { CHARACTER_META, ROLE_META } from '../utils/gameHelpers';
import { Avatar } from './Avatar';
import { RoleEmblem } from './WesternIcons';

interface DeathStampOverlayProps {
  player: PublicPlayer;
}

export function DeathStampOverlay({ player }: DeathStampOverlayProps) {
  const roleInfo = player.role ? ROLE_META[player.role] : null;
  const charMeta = player.character ? CHARACTER_META[player.character] : null;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-24 sm:top-28 z-40 flex justify-center px-4 animate-bang-card-pop">
      <div className="relative surface-parchment rounded-lg px-6 py-4 w-72 text-center shadow-[0_18px_50px_rgba(0,0,0,0.75)]">
        <div className="border border-[#724926]/50 px-3 py-2.5 rounded-sm">
          <p className="font-western text-[11px] tracking-[0.26em] text-[#6d4525]">
            WANTED
          </p>

          <div className="mt-2 flex items-center justify-center gap-2.5">
            <div className="grayscale contrast-125 rounded-full ring-2 ring-[#5a3b22]/60">
              <Avatar
                nickname={player.nickname}
                avatar={player.avatar}
                character={player.character}
                size="md"
              />
            </div>
            <div className="text-left min-w-0">
              <p className="font-serif-kr text-base font-black text-[#231914] truncate">
                {player.nickname}
              </p>
              {charMeta && (
                <p className="text-[11px] font-semibold text-[#6b4d2a] truncate">
                  {charMeta.name}
                </p>
              )}
            </div>
          </div>

          {roleInfo && (
            <div className="mt-2.5 inline-flex items-center gap-1.5 rounded border border-[#724926]/50 bg-[#261c15] px-2.5 py-1 text-xs font-bold text-[#f0dfbd]">
              <RoleEmblem role={player.role} className="h-3.5 w-3.5" />
              <span>정체: {roleInfo.name}</span>
            </div>
          )}
        </div>

        {/* Slammed DEAD ink stamp */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-western text-3xl tracking-[0.18em] text-[#9b2622] border-4 border-[#9b2622] px-3 py-0.5 bg-[#f4e7cb]/85 shadow-md animate-bang-stamp">
            DEAD
          </span>
        </div>
      </div>
    </div>
  );
}
