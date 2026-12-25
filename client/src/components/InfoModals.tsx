import { useState } from 'react';
import type { CharacterId, PublicPlayer } from '@bang/shared';
import { CARD_META, CHARACTER_META, ROLE_META } from '../utils/gameHelpers';
import { Avatar } from './Avatar';
import {
  BulletIcon,
  CardEmblem,
  IconClose,
  RoleEmblem,
} from './WesternIcons';

interface CharacterDetailModalProps {
  player: PublicPlayer;
  isMe: boolean;
  onClose: () => void;
}

export function CharacterDetailModal({
  player,
  isMe,
  onClose,
}: CharacterDetailModalProps) {
  const charMeta = player.character ? CHARACTER_META[player.character] : null;
  const visibleRole = player.role ? ROLE_META[player.role] : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md surface-wood rounded-xl p-5 animate-bang-card-pop"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#7c5c28]/35 pb-3.5 mb-4">
          <div className="flex items-center gap-3">
            <Avatar
              nickname={player.nickname}
              avatar={player.avatar}
              character={player.character}
              size="md"
            />
            <div>
              <p className="text-xs font-semibold text-[#b89f7e]">
                {player.nickname} {isMe ? '(나)' : ''}
              </p>
              <h3 className="font-serif-kr text-xl font-black text-[#e6c278] mt-0.5">
                {charMeta ? charMeta.name : '캐릭터 미배정'}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn-leather inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-semibold cursor-pointer"
          >
            <IconClose className="h-3.5 w-3.5" />
            <span>닫기</span>
          </button>
        </div>

        {charMeta && (
          <div className="surface-leather rounded-lg p-3.5 mb-4">
            <div className="flex items-center justify-between text-xs text-[#dfc082] mb-1.5 font-serif-kr">
              <span className="font-bold">특수 능력</span>
              <span className="inline-flex items-center gap-1">
                <span>기본 탄환</span>
                <BulletIcon filled className="h-3.5 w-2" />
                <span>{charMeta.hp}</span>
              </span>
            </div>
            <p className="text-sm leading-relaxed text-[#f1e4cb]">
              {charMeta.desc}
            </p>
          </div>
        )}

        <div className="grid grid-cols-3 gap-2 text-center mb-4">
          <div className="rounded-lg border border-[#7c5c28]/35 bg-[#150f0b]/80 p-2">
            <div className="text-[11px] text-[#a99071]">현재 체력</div>
            <div className="mt-1 flex items-center justify-center gap-1 text-sm font-bold text-[#e6c278]">
              <BulletIcon filled className="h-3.5 w-2" />
              <span>
                {player.hp}/{player.maxHp}
              </span>
            </div>
          </div>
          <div className="rounded-lg border border-[#7c5c28]/35 bg-[#150f0b]/80 p-2">
            <div className="text-[11px] text-[#a99071]">무기 사거리</div>
            <div className="text-sm font-bold text-[#b8d4e8] mt-1">
              {player.weaponRange}
            </div>
          </div>
          <div className="rounded-lg border border-[#7c5c28]/35 bg-[#150f0b]/80 p-2">
            <div className="text-[11px] text-[#a99071]">직업</div>
            <div className="mt-1 inline-flex items-center justify-center gap-1 text-sm font-bold text-[#e6c278]">
              <RoleEmblem role={player.role} className="h-3.5 w-3.5" />
              <span>{visibleRole ? visibleRole.name : '비공개'}</span>
            </div>
          </div>
        </div>

        <div>
          <p className="font-serif-kr text-xs font-bold text-[#c7ae8b] mb-2">
            장착 중인 카드 ({player.equipped.length}장)
          </p>
          {player.equipped.length === 0 ? (
            <p className="text-xs text-[#917a5e] rounded-lg border border-[#6e563c]/35 bg-[#150f0b]/60 p-3">
              장착한 카드가 없습니다.
            </p>
          ) : (
            <div className="space-y-1.5 max-h-40 overflow-y-auto scrollbar-thin">
              {player.equipped.map((eq) => {
                const meta = CARD_META[eq.type];
                return (
                  <div
                    key={eq.id}
                    className="rounded-lg border border-[#4d7594]/45 bg-[#192732]/70 px-3 py-2 text-xs"
                  >
                    <div className="inline-flex items-center gap-1.5 font-bold text-[#cde0ee]">
                      <CardEmblem type={eq.type} className="h-3.5 w-3.5" />
                      <span>{meta.name}</span>
                    </div>
                    <div className="text-[#bcc9d2] mt-0.5">{meta.desc}</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface GuideModalProps {
  activeCharacters: CharacterId[];
  onClose: () => void;
}

const DECK_GUIDE_CARDS: Array<{
  type: keyof typeof CARD_META;
  count: number;
}> = [
  { type: 'BANG', count: 25 },
  { type: 'MISSED', count: 12 },
  { type: 'BEER', count: 6 },
  { type: 'STAGECOACH', count: 2 },
  { type: 'WEAPON_VOLCANIC', count: 2 },
  { type: 'WEAPON_SCHOFIELD', count: 3 },
  { type: 'WEAPON_REMINGTON', count: 1 },
  { type: 'WEAPON_CARABINE', count: 1 },
  { type: 'WEAPON_WINCHESTER', count: 1 },
  { type: 'BARREL', count: 2 },
  { type: 'MUSTANG', count: 2 },
  { type: 'SCOPE', count: 1 },
  { type: 'JAIL', count: 3 },
  { type: 'DYNAMITE', count: 1 },
];

export function GuideModal({ activeCharacters, onClose }: GuideModalProps) {
  const [tab, setTab] = useState<'CHAR' | 'CARD' | 'RULE'>('CHAR');
  const allChars = Object.keys(CHARACTER_META) as CharacterId[];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 backdrop-blur-xs p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[85vh] flex flex-col surface-wood rounded-xl animate-bang-card-pop"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#7c5c28]/35 px-5 py-3.5">
          <h3 className="font-serif-kr text-lg font-black text-[#e6c278]">
            BANG! 서부 수첩 · 도감
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="btn-leather inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-semibold cursor-pointer"
          >
            <IconClose className="h-3.5 w-3.5" />
            <span>닫기</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5 border-b border-[#7c5c28]/30 px-5 py-2.5">
          {(
            [
              ['CHAR', '캐릭터 16종'],
              ['CARD', '카드 안내 (62장)'],
              ['RULE', '직업 & 규칙'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`rounded px-3 py-1.5 font-serif-kr text-xs font-bold transition cursor-pointer ${
                tab === key ? 'btn-brass' : 'btn-leather'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5 scrollbar-thin">
          {tab === 'CHAR' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {allChars.map((cid) => {
                const meta = CHARACTER_META[cid];
                const inGame = activeCharacters.includes(cid);
                return (
                  <div
                    key={cid}
                    className={`rounded-lg border p-3 ${
                      inGame
                        ? 'surface-leather ring-1 ring-[#c89b4b]/60'
                        : 'border-[#6e563c]/35 bg-[#16100c]/75'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-serif-kr font-bold text-sm text-[#e6c278]">
                        {meta.name}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {inGame && (
                          <span className="rounded-sm border border-[#c89b4b]/50 bg-[#c89b4b]/20 px-1.5 py-px text-[10px] font-bold text-[#f0cf88]">
                            참여 중
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 text-xs text-[#e3be76] font-semibold">
                          <BulletIcon filled className="h-3 w-2" />
                          <span>{meta.hp}</span>
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-[#d6c5a9] leading-relaxed">
                      {meta.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'CARD' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {DECK_GUIDE_CARDS.map(({ type, count }) => {
                const meta = CARD_META[type];
                return (
                  <div
                    key={type}
                    className="rounded-lg border border-[#6e563c]/35 bg-[#16100c]/75 p-3"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-sm px-2 py-0.5 text-xs font-bold font-serif-kr ${meta.badgeColor}`}
                      >
                        <CardEmblem type={type} className="h-3.5 w-3.5" />
                        <span>{meta.name}</span>
                      </span>
                      <span className="text-xs font-mono text-[#a99071]">
                        {count}장
                      </span>
                    </div>
                    <p className="text-xs text-[#d6c5a9] leading-relaxed">
                      {meta.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'RULE' && (
            <div className="space-y-4 text-xs text-[#d6c5a9] leading-relaxed">
              <div>
                <h4 className="font-serif-kr font-bold text-sm text-[#e6c278] mb-2">
                  직업별 승리 조건
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(Object.keys(ROLE_META) as Array<keyof typeof ROLE_META>).map(
                    (role) => {
                      const r = ROLE_META[role];
                      return (
                        <div
                          key={role}
                          className="rounded-lg border border-[#6e563c]/35 bg-[#16100c]/75 p-3"
                        >
                          <span
                            className={`inline-flex items-center gap-1 rounded-sm border px-1.5 py-0.5 text-[11px] font-bold mb-1.5 ${r.badgeClass}`}
                          >
                            <RoleEmblem role={role} className="h-3 w-3" />
                            <span>{r.name}</span>
                          </span>
                          <p>{r.goal}</p>
                        </div>
                      );
                    }
                  )}
                </div>
              </div>

              <div className="rounded-lg border border-[#6e563c]/35 bg-[#16100c]/75 p-3.5 space-y-1.5">
                <h4 className="font-serif-kr font-bold text-sm text-[#e6c278] mb-1">
                  핵심 규칙 요약
                </h4>
                <p>
                  • <strong className="text-[#f0dfc2]">턴 순서</strong>: 다이너마이트/감옥 판정 → 카드 뽑기(2장) → 행동 단계(BANG!은 턴당 1회) → 체력 초과분 버리기.
                </p>
                <p>
                  • <strong className="text-[#f0dfc2]">거리 &amp; 사거리</strong>: 살아 있는 플레이어 기준 양옆 원형 최단 거리 + 야생마(+1) / 조준경(-1). 거리가 무기 사거리 이하일 때만 BANG! 공격 가능.
                </p>
                <p>
                  • <strong className="text-[#f0dfc2]">BANG! 대응</strong>: 피격자는 20초 이내에 빗나감!을 내거나 피해를 입어야 합니다.
                </p>
                <p>
                  • <strong className="text-[#f0dfc2]">사망 보상/페널티</strong>: 무법자 처치 시 카드 3장 보너스, 보안관이 부관을 처치하면 손패와 장비를 모두 잃습니다.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
