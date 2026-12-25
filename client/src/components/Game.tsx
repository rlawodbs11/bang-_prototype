import { useEffect, useMemo, useRef, useState } from 'react';
import type {
  Card,
  CharacterId,
  ClientGameView,
  PublicPlayer,
} from '@bang/shared';
import {
  calculateDistance,
  CARD_META,
  CHARACTER_META,
  isTargetCard,
  PHASE_LABELS,
  ROLE_META,
  SUIT_SYMBOL,
} from '../utils/gameHelpers';
import { isSoundEnabled, playSound, setSoundEnabled } from '../utils/sound';
import type { WesternBackground } from '../utils/backgrounds';
import { PlayerSeat, type SeatEffectItem } from './PlayerSeat';
import { Hand } from './Hand';
import { CharacterDetailModal, GuideModal } from './InfoModals';
import { Avatar } from './Avatar';
import { CharacterPortrait } from './CharacterPortrait';
import { WesternCard } from './WesternCard';
import { DrawCheckOverlay } from './DrawCheckOverlay';
import { RevolverTimer } from './RevolverTimer';
import { DeathStampOverlay } from './DeathStampOverlay';
import {
  BulletIcon,
  CardEmblem,
  IconBook,
  IconClose,
  IconDust,
  IconExit,
  IconImage,
  IconInfo,
  IconScroll,
  IconShuffle,
  IconVolumeOff,
  IconVolumeOn,
  RoleEmblem,
} from './WesternIcons';

interface GameProps {
  view: ClientGameView;
  activeBg: WesternBackground;
  ambientOn: boolean;
  onToggleAmbient: () => void;
  onOpenBgModal: () => void;
  onRandomBg: () => void;
  onDraw: () => void;
  onPlayCard: (cardId: string, targetPlayerId?: string) => void;
  onRespond: (cardId: string | null) => void;
  onEndTurn: () => void;
  onDiscardCards: (cardIds: string[]) => void;
  onSpecialDraw: (mode: 'DISCARD' | 'PLAYER', targetPlayerId?: string) => void;
  onPickKitCards: (cardIds: string[]) => void;
  onUseAbility: (type: 'SID_HEAL', cardIds: string[]) => void;
  onLeaveRoom: () => void;
}

type ProjectileKind = 'REVOLVER' | 'VOLCANIC' | 'RIFLE';

interface Projectile {
  id: number;
  fromId: string;
  toId: string;
  kind: ProjectileKind;
}

interface Shockwave {
  id: number;
  targetId: string;
}

const WINNER_LABELS: Record<NonNullable<ClientGameView['winner']>, string> = {
  SHERIFF_TEAM: '보안관 & 부관 팀 승리',
  OUTLAW_TEAM: '무법자 팀 승리',
  RENEGADE: '배신자 단독 승리',
};

const OPPONENT_ARCS: Record<number, Array<{ x: number; y: number }>> = {
  1: [{ x: 50, y: 18 }],
  2: [
    { x: 26, y: 24 },
    { x: 74, y: 24 },
  ],
  3: [
    { x: 14, y: 40 },
    { x: 50, y: 18 },
    { x: 86, y: 40 },
  ],
  4: [
    { x: 13, y: 42 },
    { x: 34, y: 19 },
    { x: 66, y: 19 },
    { x: 87, y: 42 },
  ],
  5: [
    { x: 11, y: 45 },
    { x: 27, y: 20 },
    { x: 50, y: 16 },
    { x: 73, y: 20 },
    { x: 89, y: 45 },
  ],
  6: [
    { x: 10, y: 46 },
    { x: 21, y: 21 },
    { x: 39, y: 16 },
    { x: 61, y: 16 },
    { x: 79, y: 21 },
    { x: 90, y: 46 },
  ],
};

function getWeaponProjectileKind(shooter?: PublicPlayer): ProjectileKind {
  const weapon = shooter?.equipped.find((c) => c.type.startsWith('WEAPON_'));
  if (!weapon) return 'REVOLVER';
  if (weapon.type === 'WEAPON_VOLCANIC') return 'VOLCANIC';
  if (
    weapon.type === 'WEAPON_REMINGTON' ||
    weapon.type === 'WEAPON_CARABINE' ||
    weapon.type === 'WEAPON_WINCHESTER'
  ) {
    return 'RIFLE';
  }
  return 'REVOLVER';
}

export function Game({
  view,
  activeBg,
  ambientOn,
  onToggleAmbient,
  onOpenBgModal,
  onRandomBg,
  onDraw,
  onPlayCard,
  onRespond,
  onEndTurn,
  onDiscardCards,
  onSpecialDraw,
  onPickKitCards,
  onUseAbility,
  onLeaveRoom,
}: GameProps) {
  const [selectedTargetCard, setSelectedTargetCard] = useState<Card | null>(null);
  const [selectedDiscardIds, setSelectedDiscardIds] = useState<string[]>([]);
  const [selectedKitIds, setSelectedKitIds] = useState<string[]>([]);
  const [isJesseMode, setIsJesseMode] = useState(false);
  const [isSidHealMode, setIsSidHealMode] = useState(false);
  const [selectedAbilityIds, setSelectedAbilityIds] = useState<string[]>([]);
  const [visibleCheckSeq, setVisibleCheckSeq] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const [inspectedPlayerId, setInspectedPlayerId] = useState<string | null>(null);
  const [showGuide, setShowGuide] = useState(false);
  const [showLogsDrawer, setShowLogsDrawer] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled());

  const [seatEffects, setSeatEffects] = useState<Record<string, SeatEffectItem[]>>({});
  const [projectiles, setProjectiles] = useState<Projectile[]>([]);
  const [shockwaves, setShockwaves] = useState<Shockwave[]>([]);
  const [showHitVignette, setShowHitVignette] = useState(false);
  const [showBlastFlash, setShowBlastFlash] = useState(false);
  const [arenaShake, setArenaShake] = useState(false);
  const [showTurnBanner, setShowTurnBanner] = useState(false);
  const [deathStampPlayer, setDeathStampPlayer] = useState<PublicPlayer | null>(null);

  const lastSeenEffectSeqRef = useRef(0);
  const prevTurnIdRef = useRef<string | null>(null);
  const prevAliveCountRef = useRef<number | null>(null);
  const prevStatusRef = useRef<ClientGameView['status']>(view.status);
  const lastTickSecRef = useRef<number | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  // Close top-right menu on outside click or Escape
  useEffect(() => {
    if (!showMenu) return;
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowMenu(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [showMenu]);

  const scheduleTimer = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
  };

  const isMyTurn =
    view.status === 'PLAYING' && view.currentTurnPlayerId === view.myInfo.id;
  const isDrawPhase = isMyTurn && view.turnPhase === 'DRAW';
  const canAct =
    isMyTurn && view.turnPhase === 'ACTION' && view.pendingAction === null;
  const isDiscardMode = isMyTurn && view.turnPhase === 'DISCARD';
  const excessCount = Math.max(0, view.myInfo.hand.length - view.myInfo.hp);
  const myChar = view.myInfo.character;
  const myCharMeta = myChar ? CHARACTER_META[myChar] : null;
  const myWeaponCard = view.myInfo.equipped.find((c) =>
    c.type.startsWith('WEAPON_')
  );
  const myOtherEquips = view.myInfo.equipped.filter(
    (c) => !c.type.startsWith('WEAPON_')
  );
  const kitChoices = view.myInfo.kitChoices ?? null;

  useEffect(() => {
    if (!canAct) {
      setSelectedTargetCard(null);
      setIsSidHealMode(false);
      setSelectedAbilityIds([]);
    }
    if (!isDrawPhase || Boolean(kitChoices)) {
      setIsJesseMode(false);
    }
    if (!isDiscardMode) {
      setSelectedDiscardIds([]);
    }
    if (!kitChoices) {
      setSelectedKitIds([]);
    }
  }, [canAct, isDrawPhase, isDiscardMode, kitChoices]);

  useEffect(() => {
    if (
      selectedTargetCard &&
      !view.myInfo.hand.some((c) => c.id === selectedTargetCard.id)
    ) {
      setSelectedTargetCard(null);
    }
  }, [view.myInfo.hand, selectedTargetCard]);

  // Draw-Check 3D flip overlay + sound
  useEffect(() => {
    const lc = view.lastCheck;
    if (!lc?.seq) return;
    setVisibleCheckSeq(lc.seq);
    playSound('FLIP');
    scheduleTimer(() => {
      playSound(lc.success ? 'CHECK_PASS' : 'CHECK_FAIL');
    }, 340);
    scheduleTimer(() => {
      setVisibleCheckSeq((cur) => (cur === lc.seq ? null : cur));
    }, 3600);
  }, [view.lastCheck?.seq]);

  // Response countdown clock
  useEffect(() => {
    if (!view.pendingAction?.responseDeadline) {
      lastTickSecRef.current = null;
      return;
    }
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(timer);
  }, [view.pendingAction?.responseDeadline]);

  // Turn transition banner + Western whistle
  useEffect(() => {
    if (view.status !== 'PLAYING') {
      prevTurnIdRef.current = null;
      return;
    }
    if (
      prevTurnIdRef.current !== null &&
      prevTurnIdRef.current !== view.currentTurnPlayerId &&
      view.currentTurnPlayerId === view.myInfo.id
    ) {
      setShowTurnBanner(true);
      playSound('TURN');
      scheduleTimer(() => setShowTurnBanner(false), 1800);
    }
    prevTurnIdRef.current = view.currentTurnPlayerId;
  }, [view.currentTurnPlayerId, view.myInfo.id, view.status]);

  // 2-player Showdown stinger & Victory fanfare
  useEffect(() => {
    const aliveCount = view.players.filter((p) => p.isAlive).length;
    if (
      view.status === 'PLAYING' &&
      prevAliveCountRef.current !== null &&
      prevAliveCountRef.current >= 3 &&
      aliveCount === 2
    ) {
      playSound('SHOWDOWN');
    }
    prevAliveCountRef.current = aliveCount;

    if (prevStatusRef.current !== 'FINISHED' && view.status === 'FINISHED') {
      playSound('VICTORY');
    }
    prevStatusRef.current = view.status;
  }, [view.players, view.status]);

  // Process newly emitted visual effects
  useEffect(() => {
    const effects = view.effects;
    if (!effects || effects.length === 0) return;

    const unseen = effects.filter((e) => e.seq > lastSeenEffectSeqRef.current);
    if (unseen.length === 0) return;

    lastSeenEffectSeqRef.current = unseen[unseen.length - 1].seq;

    for (const ef of unseen) {
      if (ef.type === 'BANG') {
        const shooter = view.players.find((p) => p.id === ef.sourcePlayerId);
        const kind = getWeaponProjectileKind(shooter);
        if (kind === 'VOLCANIC') {
          playSound('BANG_VOLCANIC');
        } else if (kind === 'RIFLE') {
          playSound('BANG_RIFLE');
        } else {
          playSound('BANG');
        }

        if (ef.sourcePlayerId && ef.targetPlayerId) {
          const projId = ef.seq;
          setProjectiles((prev) => [
            ...prev,
            {
              id: projId,
              fromId: ef.sourcePlayerId!,
              toId: ef.targetPlayerId!,
              kind,
            },
          ]);
          scheduleTimer(() => {
            setProjectiles((prev) => prev.filter((p) => p.id !== projId));
          }, kind === 'RIFLE' ? 620 : 520);
        }
        continue;
      }

      if (ef.type === 'HIT') {
        playSound('HIT');
        if (ef.targetPlayerId === view.myInfo.id) {
          setShowHitVignette(true);
          scheduleTimer(() => setShowHitVignette(false), 550);
        }
      } else if (ef.type === 'DYNAMITE_BOOM') {
        playSound('BOOM');
        setShowBlastFlash(true);
        setArenaShake(true);
        scheduleTimer(() => setShowBlastFlash(false), 820);
        scheduleTimer(() => setArenaShake(false), 740);
        if (ef.targetPlayerId) {
          const swId = ef.seq;
          const targetId = ef.targetPlayerId;
          setShockwaves((prev) => [...prev, { id: swId, targetId }]);
          scheduleTimer(() => {
            setShockwaves((prev) => prev.filter((s) => s.id !== swId));
          }, 700);
        }
      } else if (ef.type === 'HEAL') {
        playSound('HEAL');
      } else if (ef.type === 'MISSED') {
        playSound('MISSED');
      } else if (ef.type === 'DEATH') {
        playSound('DEATH');
        scheduleTimer(() => playSound('STAMP'), 220);
        const dead = view.players.find((p) => p.id === ef.targetPlayerId);
        if (dead) {
          setDeathStampPlayer(dead);
          scheduleTimer(() => setDeathStampPlayer(null), 2800);
        }
      } else if (ef.type === 'DRAW' && ef.targetPlayerId === view.myInfo.id) {
        playSound('DRAW');
      }

      if (ef.targetPlayerId) {
        const targetId = ef.targetPlayerId;
        const item: SeatEffectItem = {
          id: ef.seq,
          type: ef.type,
          amount: ef.amount,
          label: ef.label,
        };
        setSeatEffects((prev) => ({
          ...prev,
          [targetId]: [...(prev[targetId] ?? []), item],
        }));
        scheduleTimer(() => {
          setSeatEffects((prev) => {
            const list = (prev[targetId] ?? []).filter((x) => x.id !== ef.seq);
            return { ...prev, [targetId]: list };
          });
        }, 1250);
      }
    }
  }, [view.effects, view.myInfo.id, view.players]);

  const sortedPlayers = useMemo(
    () => [...view.players].sort((a, b) => a.seatIndex - b.seatIndex),
    [view.players]
  );

  const mySortedIndex = sortedPlayers.findIndex((p) => p.id === view.myInfo.id);

  // Ordered clockwise starting immediately after me (left -> top -> right)
  const opponents = useMemo(() => {
    const n = sortedPlayers.length;
    const ordered: PublicPlayer[] = [];
    for (let step = 1; step < n; step += 1) {
      const idx = (mySortedIndex + step + n) % n;
      ordered.push(sortedPlayers[idx]);
    }
    return ordered;
  }, [sortedPlayers, mySortedIndex]);

  const seatLayout = useMemo(() => {
    const coords = new Map<string, { x: number; y: number }>();
    const arc = OPPONENT_ARCS[opponents.length] ?? OPPONENT_ARCS[3];
    opponents.forEach((p, idx) => {
      const pt = arc[idx] ?? { x: 50, y: 20 };
      coords.set(p.id, pt);
    });
    // My character board / hand origin for projectile SVG
    coords.set(view.myInfo.id, { x: 50, y: 80 });
    return coords;
  }, [opponents, view.myInfo.id]);

  const activeCharacters = useMemo(
    () =>
      sortedPlayers
        .map((p) => p.character)
        .filter((c): c is CharacterId => Boolean(c)),
    [sortedPlayers]
  );

  const currentTurnPlayer = view.players.find(
    (p) => p.id === view.currentTurnPlayerId
  );

  const myRoleInfo = ROLE_META[view.myInfo.role];

  const pending = view.pendingAction;
  const pendingSource = pending
    ? view.players.find((p) => p.id === pending.sourcePlayerId)
    : undefined;
  const pendingTarget = pending
    ? view.players.find((p) => p.id === pending.targetPlayerId)
    : undefined;
  const remainingSeconds = pending?.responseDeadline
    ? Math.max(0, Math.ceil((pending.responseDeadline - now) / 1000))
    : null;

  useEffect(() => {
    if (
      pending?.targetPlayerId === view.myInfo.id &&
      remainingSeconds !== null &&
      remainingSeconds > 0 &&
      remainingSeconds <= 5 &&
      lastTickSecRef.current !== remainingSeconds
    ) {
      lastTickSecRef.current = remainingSeconds;
      playSound('TICK');
    }
  }, [pending?.targetPlayerId, view.myInfo.id, remainingSeconds]);

  const missedCard = view.myInfo.hand.find((c) => c.type === 'MISSED');
  const calamityBangCard =
    myChar === 'CALAMITY_JANET'
      ? view.myInfo.hand.find((c) => c.type === 'BANG')
      : undefined;

  const hasHandTarget = view.players.some(
    (p) => p.isAlive && p.id !== view.myInfo.id && p.handCount > 0
  );

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
  };

  const handleCardClick = (card: Card) => {
    if (isDiscardMode) {
      setSelectedDiscardIds((prev) =>
        prev.includes(card.id)
          ? prev.filter((id) => id !== card.id)
          : prev.length < excessCount
            ? [...prev, card.id]
            : prev
      );
      return;
    }

    if (isSidHealMode) {
      setSelectedAbilityIds((prev) =>
        prev.includes(card.id)
          ? prev.filter((id) => id !== card.id)
          : prev.length < 2
            ? [...prev, card.id]
            : prev
      );
      return;
    }

    if (!canAct) return;

    const isBangCard =
      card.type === 'BANG' ||
      (card.type === 'MISSED' && myChar === 'CALAMITY_JANET');

    if (isBangCard || isTargetCard(card.type)) {
      setSelectedTargetCard((prev) => (prev?.id === card.id ? null : card));
      return;
    }

    if (card.type === 'MISSED') return;

    setSelectedTargetCard(null);
    onPlayCard(card.id);
  };

  const handleSelectTarget = (targetPlayerId: string) => {
    if (isJesseMode) {
      onSpecialDraw('PLAYER', targetPlayerId);
      setIsJesseMode(false);
      return;
    }
    if (!selectedTargetCard) return;
    onPlayCard(selectedTargetCard.id, targetPlayerId);
    setSelectedTargetCard(null);
  };

  const canTargetPlayer = (player: PublicPlayer, dist: number): boolean => {
    if (!player.isAlive || player.id === view.myInfo.id) {
      return false;
    }
    if (isJesseMode) {
      return player.handCount > 0;
    }
    if (!selectedTargetCard) return false;
    if (
      selectedTargetCard.type === 'BANG' ||
      (selectedTargetCard.type === 'MISSED' && myChar === 'CALAMITY_JANET')
    ) {
      return dist <= view.myInfo.weaponRange;
    }
    if (selectedTargetCard.type === 'JAIL') {
      return (
        player.role !== 'SHERIFF' &&
        !player.equipped.some((c) => c.type === 'JAIL')
      );
    }
    return false;
  };

  const handleConfirmDiscard = () => {
    if (selectedDiscardIds.length !== excessCount) return;
    onDiscardCards(selectedDiscardIds);
    setSelectedDiscardIds([]);
  };

  const handleConfirmSidHeal = () => {
    if (selectedAbilityIds.length !== 2) return;
    onUseAbility('SID_HEAL', selectedAbilityIds);
    setIsSidHealMode(false);
    setSelectedAbilityIds([]);
  };

  const handleToggleKitCard = (cardId: string) => {
    setSelectedKitIds((prev) =>
      prev.includes(cardId)
        ? prev.filter((id) => id !== cardId)
        : prev.length < 2
          ? [...prev, cardId]
          : prev
    );
  };

  const activeCheck =
    view.lastCheck && visibleCheckSeq === view.lastCheck.seq
      ? view.lastCheck
      : null;
  const activeCheckerName = activeCheck
    ? view.players.find((p) => p.id === activeCheck.playerId)?.nickname ??
      '플레이어'
    : '';

  const isLowHp =
    view.status === 'PLAYING' && view.myInfo.isAlive && view.myInfo.hp === 1;

  const recentLogs = view.logs.slice(-3);

  const myEffects = seatEffects[view.myInfo.id] ?? [];
  const latestMyEffect =
    myEffects.length > 0 ? myEffects[myEffects.length - 1] : null;
  const myAnimClass =
    latestMyEffect?.type === 'DYNAMITE_BOOM'
      ? 'animate-bang-boom-shake'
      : latestMyEffect?.type === 'HIT'
        ? 'animate-bang-shake'
        : latestMyEffect?.type === 'HEAL'
          ? 'animate-bang-heal'
          : latestMyEffect?.type === 'MISSED'
            ? 'animate-bang-dodge'
            : '';

  // Contextual helper message above hand
  let hintText: string | null = null;
  if (!view.myInfo.isAlive) {
    hintText = '사망했습니다 · 관전 중';
  } else if (isJesseMode) {
    hintText = '손패에서 1장을 가져올 상대를 클릭하세요';
  } else if (isSidHealMode) {
    hintText = `회복을 위해 버릴 카드 2장 선택 (${selectedAbilityIds.length}/2)`;
  } else if (selectedTargetCard?.type === 'JAIL') {
    hintText = '감옥에 가둘 상대를 클릭하세요 (보안관 제외)';
  } else if (selectedTargetCard) {
    hintText = `사거리(${view.myInfo.weaponRange}) 내 대상을 클릭하세요`;
  } else if (isDiscardMode) {
    hintText = `체력(${view.myInfo.hp}) 초과 카드 ${excessCount}장을 선택하세요 (${selectedDiscardIds.length}/${excessCount})`;
  } else if (isDrawPhase && !kitChoices) {
    hintText = '오른쪽 황동 버튼으로 카드를 뽑으세요';
  }

  // Turn Coin button state
  const renderTurnCoin = () => {
    if (isDrawPhase && !kitChoices) {
      return (
        <button
          type="button"
          onClick={onDraw}
          className="turn-coin-brass flex h-[96px] w-[96px] flex-col items-center justify-center rounded-full text-center cursor-pointer"
        >
          <span className="font-serif-kr text-[13px] font-black leading-tight">
            {myChar === 'KIT_CARLSON' ? '3장 보기' : '카드 뽑기'}
          </span>
          <span className="mt-0.5 text-[10px] font-bold opacity-80">
            {myChar === 'KIT_CARLSON' ? '2장 선택' : '2장 드로우'}
          </span>
        </button>
      );
    }

    if (canAct) {
      return (
        <button
          type="button"
          onClick={onEndTurn}
          className="turn-coin-brass flex h-[96px] w-[96px] flex-col items-center justify-center rounded-full text-center cursor-pointer"
        >
          <span className="font-serif-kr text-[13px] font-black leading-tight">
            차례 종료
          </span>
          <span className="mt-0.5 text-[9.5px] font-bold opacity-80">
            {view.bangPlayedThisTurn ? 'BANG! 완료' : 'BANG! 가능'}
          </span>
        </button>
      );
    }

    if (isDiscardMode) {
      const ready = selectedDiscardIds.length === excessCount;
      return (
        <button
          type="button"
          disabled={!ready}
          onClick={handleConfirmDiscard}
          className={`flex h-[96px] w-[96px] flex-col items-center justify-center rounded-full text-center ${
            ready
              ? 'turn-coin-brass cursor-pointer'
              : 'turn-coin-idle opacity-75 cursor-not-allowed'
          }`}
        >
          <span className="font-serif-kr text-[13px] font-black leading-tight">
            버리기
          </span>
          <span className="mt-0.5 font-mono text-[10px] font-bold">
            {selectedDiscardIds.length}/{excessCount}장
          </span>
        </button>
      );
    }

    return (
      <div className="turn-coin-idle flex h-[96px] w-[96px] flex-col items-center justify-center rounded-full text-center px-2 select-none">
        <span className="truncate max-w-full font-serif-kr text-[11px] font-bold text-[#dfd0b4]">
          {view.turnPhase === 'WAITING_FOR_RESPONSE'
            ? '응답 대기'
            : currentTurnPlayer?.nickname ?? '대기 중'}
        </span>
        <span className="mt-0.5 text-[9.5px] text-[#a58e70]">
          {view.turnPhase === 'WAITING_FOR_RESPONSE' ? '진행 중' : '상대 차례'}
        </span>
      </div>
    );
  };

  // Shared interrupt panel
  const renderPendingBanner = (compactMode = false) => {
    if (!pending || view.status !== 'PLAYING') return null;
    const isMeTarget = pending.targetPlayerId === view.myInfo.id;

    return (
      <div
        className={`rounded-xl p-3 sm:p-3.5 animate-bang-card-pop ${
          isMeTarget
            ? 'border-2 border-[#c84942] bg-[#361210]/95 shadow-[0_14px_38px_rgba(140,28,24,0.65)]'
            : 'surface-leather'
        } ${compactMode ? 'w-full' : 'max-w-lg w-[min(92vw,34rem)]'}`}
      >
        {isMeTarget ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {remainingSeconds !== null && (
                <RevolverTimer
                  remainingSeconds={remainingSeconds}
                  totalSeconds={20}
                />
              )}
              <div className="min-w-0">
                <p className="font-serif-kr font-black text-sm text-[#fce7e0]">
                  {pendingSource?.nickname ?? '상대방'}님이 BANG!을 쏘았습니다!
                </p>
                <p className="text-[11px] text-[#e8b4aa] mt-0.5">
                  {(pending.requiredCount ?? 1) > 1
                    ? `빗나감! ${pending.requiredCount}장이 필요합니다.`
                    : '빗나감! 카드를 내거나 피해를 입으세요.'}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 w-full sm:w-auto">
              <button
                type="button"
                disabled={!missedCard}
                onClick={() => missedCard && onRespond(missedCard.id)}
                className="flex-1 sm:flex-none min-h-[40px] rounded border border-[#7ea8c7] bg-[#2a526e] px-3.5 py-1.5 font-serif-kr text-xs font-bold text-[#eef5fa] hover:bg-[#356384] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                {missedCard ? '빗나감! 내기' : '빗나감 없음'}
              </button>
              {calamityBangCard && (
                <button
                  type="button"
                  onClick={() => onRespond(calamityBangCard.id)}
                  className="btn-brass flex-1 sm:flex-none min-h-[40px] rounded px-3.5 py-1.5 font-serif-kr text-xs font-bold cursor-pointer"
                >
                  BANG! 회피
                </button>
              )}
              <button
                type="button"
                onClick={() => onRespond(null)}
                className="btn-oxblood flex-1 sm:flex-none min-h-[40px] rounded px-3.5 py-1.5 font-serif-kr text-xs font-bold cursor-pointer"
              >
                맞기 (-1)
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-3">
            {remainingSeconds !== null && (
              <RevolverTimer
                remainingSeconds={remainingSeconds}
                totalSeconds={20}
              />
            )}
            <span className="font-serif-kr text-xs sm:text-sm font-semibold text-[#e6d0a4]">
              {pendingTarget?.nickname ?? '대상'}님의 응답 대기 중
              {(pending.requiredCount ?? 1) > 1 &&
                ` (남은 회피 ${pending.requiredCount}장)`}
            </span>
          </div>
        )}
      </div>
    );
  };

  // Shared Kit Carlson panel
  const renderKitPanel = () => {
    if (!kitChoices || kitChoices.length === 0 || !isMyTurn) return null;
    return (
      <div className="surface-leather rounded-xl p-3.5 ring-1 ring-[#e3be76]/70 animate-bang-card-pop max-w-lg">
        <div className="flex flex-wrap items-center justify-between gap-2.5 mb-2.5">
          <div>
            <p className="font-serif-kr font-black text-sm text-[#e6c278]">
              킷 칼슨 · 3장 중 2장 선택
            </p>
            <p className="text-[11px] text-[#cbb593]">
              남은 1장은 덱 위로 되돌아갑니다 ({selectedKitIds.length}/2)
            </p>
          </div>
          <button
            type="button"
            disabled={selectedKitIds.length !== 2}
            onClick={() => onPickKitCards(selectedKitIds)}
            className="btn-brass min-h-[38px] rounded px-3.5 py-1.5 font-serif-kr text-xs font-black disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            선택 완료
          </button>
        </div>
        <div className="flex flex-wrap gap-2.5 justify-center">
          {kitChoices.map((card) => {
            const selected = selectedKitIds.includes(card.id);
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => handleToggleKitCard(card.id)}
                className={`transition cursor-pointer ${
                  selected
                    ? '-translate-y-2 scale-[1.04]'
                    : 'hover:-translate-y-1'
                }`}
              >
                <WesternCard
                  card={card}
                  size="md"
                  statusTag={
                    selected ? { text: '선택', tone: 'discard' } : null
                  }
                  className={selected ? 'ring-2 ring-[#e6c278]' : ''}
                />
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="relative z-10 min-h-screen md:h-screen md:w-screen md:overflow-hidden text-[#ede0c8]">
      {/* 1 HP Critical Edge Vignette */}
      {isLowHp && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-30 animate-bang-low-hp shadow-[inset_0_0_95px_28px_rgba(155,38,34,0.62)]"
        />
      )}

      {/* Hit Crimson Vignette */}
      {showHitVignette && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-40 animate-bang-vignette shadow-[inset_0_0_110px_38px_rgba(175,38,32,0.72)]"
        />
      )}

      {/* Dynamite Warm Blast Flash */}
      {showBlastFlash && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-40 animate-bang-blast-flash bg-radial from-[#ffce6e]/65 via-[#d85c24]/35 to-transparent"
        />
      )}

      {/* Turn Banner */}
      {showTurnBanner && (
        <div className="pointer-events-none fixed top-16 left-1/2 z-50 surface-leather rounded px-5 py-2 border-[#e3be76] shadow-2xl animate-bang-turn-banner flex items-center gap-2">
          <RoleEmblem role={view.myInfo.role} className="h-4 w-4 text-[#e6c278]" />
          <span className="font-serif-kr text-sm font-black tracking-wide text-[#f4dfb0]">
            당신의 차례입니다
          </span>
        </div>
      )}

      {/* 3D Draw-Check Flip Overlay */}
      {activeCheck && (
        <DrawCheckOverlay check={activeCheck} checkerName={activeCheckerName} />
      )}

      {/* Death WANTED/DEAD Stamp Overlay */}
      {deathStampPlayer && <DeathStampOverlay player={deathStampPlayer} />}

      {/* ==================== DESKTOP: Full-Screen 100vh Tabletop ==================== */}
      <div
        className={`hidden md:block relative h-full w-full ${
          arenaShake ? 'animate-bang-boom-shake' : ''
        }`}
      >
        {/* Subtle inlaid elliptical saloon table glow (NO rectangular border!) */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-[6%] top-[6%] bottom-[14%] rounded-[999px] bg-radial from-[#2b1c12]/18 via-[#1b120c]/32 to-transparent border border-[#d6ab60]/20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-[8%] top-[8.5%] bottom-[16.5%] rounded-[999px] border border-dashed border-[#d6ab60]/12"
        />

        {/* Floating Top-Left: Logo + Room + Scene Label */}
        <div className="absolute top-3.5 left-4 z-30 flex items-center gap-2.5">
          <span className="font-western text-2xl tracking-wider text-[#ecc97e] drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
            BANG!
          </span>
          <span className="rounded-sm border border-[#c89b4b]/45 bg-[#17110d]/78 px-2 py-0.5 font-mono text-[11px] font-bold text-[#e2cfa8] shadow">
            {view.roomId}
          </span>
          <button
            type="button"
            onClick={onOpenBgModal}
            className="hidden lg:inline-flex items-center gap-1 rounded-sm border border-[#c89b4b]/30 bg-[#17110d]/65 px-2 py-0.5 font-serif-kr text-[11px] text-[#d6be93] hover:border-[#e3be76]/70 hover:text-[#f5dfa8] transition cursor-pointer"
          >
            <span>#{activeBg.num} {activeBg.name}</span>
          </button>
        </div>

        {/* Floating Top-Right: Minimal 4-Button Cluster */}
        <div className="absolute top-3.5 right-4 z-40 flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenBgModal}
            title={`배경 변경 (${activeBg.name})`}
            className="btn-leather inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-semibold cursor-pointer"
          >
            <IconImage className="h-3.5 w-3.5 text-[#e3be76]" />
            <span>배경</span>
          </button>
          <button
            type="button"
            onClick={() => setShowGuide(true)}
            className="btn-leather inline-flex items-center gap-1 rounded px-2.5 py-1.5 font-serif-kr text-xs font-semibold cursor-pointer"
          >
            <IconBook className="h-3.5 w-3.5 text-[#e3be76]" />
            <span>수첩</span>
          </button>
          <button
            type="button"
            onClick={onToggleAmbient}
            title={ambientOn ? '먼지 효과 끄기' : '먼지 효과 켜기'}
            className={`btn-leather inline-flex items-center gap-1 rounded px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
              ambientOn ? 'text-[#e3be76]' : 'text-[#8e7a63]'
            }`}
          >
            <IconDust className="h-3.5 w-3.5" />
            <span>{ambientOn ? '먼지 끄기' : '먼지 켜기'}</span>
          </button>

          {/* Compact Dropdown Menu */}
          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setShowMenu((v) => !v)}
              aria-expanded={showMenu}
              className="btn-leather inline-flex items-center gap-1 rounded px-2.5 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <span>메뉴</span>
            </button>

            {showMenu && (
              <div className="absolute right-0 mt-1.5 w-44 surface-wood rounded-lg p-1.5 flex flex-col gap-1 shadow-2xl animate-bang-card-pop">
                <button
                  type="button"
                  onClick={() => {
                    onRandomBg();
                    setShowMenu(false);
                  }}
                  className="flex items-center gap-2 rounded px-2.5 py-2 text-left text-xs font-medium text-[#ede0c8] hover:bg-[#3a2a1e] cursor-pointer"
                >
                  <IconShuffle className="h-3.5 w-3.5 text-[#e3be76]" />
                  <span>무작위 배경</span>
                </button>
                <button
                  type="button"
                  onClick={toggleSound}
                  className="flex items-center gap-2 rounded px-2.5 py-2 text-left text-xs font-medium text-[#ede0c8] hover:bg-[#3a2a1e] cursor-pointer"
                >
                  {soundOn ? (
                    <IconVolumeOn className="h-3.5 w-3.5 text-[#e3be76]" />
                  ) : (
                    <IconVolumeOff className="h-3.5 w-3.5 text-[#9e8669]" />
                  )}
                  <span>{soundOn ? '효과음 끄기' : '효과음 켜기'}</span>
                </button>
                <div className="my-0.5 border-t border-[#7c5c28]/30" />
                <button
                  type="button"
                  onClick={() => {
                    setShowMenu(false);
                    onLeaveRoom();
                  }}
                  className="flex items-center gap-2 rounded px-2.5 py-2 text-left text-xs font-semibold text-[#f09d93] hover:bg-[#471c19] cursor-pointer"
                >
                  <IconExit className="h-3.5 w-3.5" />
                  <span>테이블 나가기</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Projectiles, Rifle Crosshairs & Dynamite Shockwaves */}
        {(projectiles.length > 0 || shockwaves.length > 0) && (
          <svg
            className="pointer-events-none fixed inset-0 h-full w-full z-30"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            {projectiles.map((proj) => {
              const from = seatLayout.get(proj.fromId);
              const to = seatLayout.get(proj.toId);
              if (!from || !to) return null;
              const strokeColor =
                proj.kind === 'RIFLE'
                  ? '#ffd984'
                  : proj.kind === 'VOLCANIC'
                    ? '#ffae54'
                    : '#f3c268';
              const strokeW = proj.kind === 'RIFLE' ? '1.2' : '0.8';

              return (
                <g key={proj.id}>
                  {proj.kind === 'VOLCANIC' ? (
                    <>
                      <line
                        x1={from.x}
                        y1={from.y - 1.1}
                        x2={to.x}
                        y2={to.y - 1.1}
                        stroke={strokeColor}
                        strokeWidth="0.65"
                        strokeLinecap="round"
                        pathLength={100}
                        className="animate-bang-projectile"
                      />
                      <line
                        x1={from.x}
                        y1={from.y + 1.1}
                        x2={to.x}
                        y2={to.y + 1.1}
                        stroke="#f27a42"
                        strokeWidth="0.65"
                        strokeLinecap="round"
                        pathLength={100}
                        style={{ animationDelay: '0.08s' }}
                        className="animate-bang-projectile"
                      />
                    </>
                  ) : (
                    <line
                      x1={from.x}
                      y1={from.y}
                      x2={to.x}
                      y2={to.y}
                      stroke={strokeColor}
                      strokeWidth={strokeW}
                      strokeLinecap="round"
                      pathLength={100}
                      className="animate-bang-projectile"
                    />
                  )}

                  {proj.kind === 'RIFLE' && (
                    <g
                      transform={`translate(${to.x} ${to.y})`}
                      className="animate-bang-crosshair"
                    >
                      <circle r="3" fill="none" stroke="#e56352" strokeWidth="0.4" />
                      <path
                        d="M-4.4 0H4.4M0 -4.4V4.4"
                        stroke="#e56352"
                        strokeWidth="0.35"
                      />
                    </g>
                  )}

                  <circle cx={to.x} cy={to.y} r="1.6" fill="#e5634b" opacity="0.88">
                    <animate
                      attributeName="r"
                      from="0.35"
                      to={proj.kind === 'RIFLE' ? '3.8' : '2.8'}
                      dur="0.4s"
                      fill="freeze"
                    />
                    <animate
                      attributeName="opacity"
                      from="0.92"
                      to="0"
                      dur="0.4s"
                      fill="freeze"
                    />
                  </circle>
                </g>
              );
            })}

            {shockwaves.map((sw) => {
              const pt = seatLayout.get(sw.targetId);
              if (!pt) return null;
              return (
                <g key={sw.id} transform={`translate(${pt.x} ${pt.y})`}>
                  <circle
                    r="5.5"
                    fill="none"
                    stroke="#ffb35c"
                    strokeWidth="1"
                    className="animate-bang-shockwave"
                  />
                  <circle
                    r="3.2"
                    fill="rgba(235, 102, 36, 0.45)"
                    className="animate-bang-shockwave"
                  />
                </g>
              );
            })}
          </svg>
        )}

        {/* Opponent Medallion Seats around Upper-Side Horseshoe Arc */}
        {opponents.map((player) => {
          const pos = seatLayout.get(player.id) ?? { x: 50, y: 20 };
          const dist = calculateDistance(view.players, view.myInfo.id, player.id);
          const isTargetable = canTargetPlayer(player, dist);

          return (
            <div
              key={player.id}
              style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-20"
            >
              <PlayerSeat
                player={player}
                isMe={false}
                myRole={view.myInfo.role}
                isCurrentTurn={player.id === view.currentTurnPlayerId}
                isPendingTarget={pending?.targetPlayerId === player.id}
                distanceFromMe={dist}
                targetingActive={Boolean(selectedTargetCard) || isJesseMode}
                isTargetable={isTargetable}
                activeEffects={seatEffects[player.id] ?? []}
                onSelectTarget={handleSelectTarget}
                onInspectPlayer={(p) => setInspectedPlayerId(p.id)}
              />
            </div>
          );
        })}

        {/* Center Tabletop Deck, Discard & Turn Plaque */}
        <div className="absolute left-1/2 top-[43%] -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center gap-3">
          <div className="flex items-center gap-5">
            {/* Stacked Oxblood/Brass Deck */}
            <div className="relative w-[84px] h-[122px]">
              <div
                aria-hidden="true"
                className="absolute inset-0 translate-x-[4px] translate-y-[4px] rounded-[7px] bg-[#2a0e0c] border border-[#7c5c28]/60 shadow-[0_10px_24px_rgba(0,0,0,0.65)]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 translate-x-[2px] translate-y-[2px] rounded-[7px] bg-[#3f1411] border border-[#9e7738]/70"
              />
              <div className="relative w-full h-full card-back-western rounded-[7px] flex flex-col items-center justify-center">
                <span className="font-western text-[13px] text-[#e8c67c] tracking-wider">
                  BANG!
                </span>
                <span className="mt-2 rounded-sm bg-[#1c0c0a]/85 border border-[#c89b4b]/55 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#f3dfb6]">
                  {view.deckCount}장
                </span>
              </div>
            </div>

            {/* Printed Discard Slot */}
            {view.discardTop ? (
              <div
                key={view.discardTop.id}
                className="rotate-[3deg] animate-bang-card-pop drop-shadow-[0_12px_22px_rgba(0,0,0,0.65)]"
              >
                <WesternCard card={view.discardTop} size="sm" />
              </div>
            ) : (
              <div className="w-[84px] h-[122px] rounded-[7px] border border-dashed border-[#d4ab62]/35 bg-[#120c08]/35 flex items-center justify-center text-center px-2 font-serif-kr text-[10px] leading-snug text-[#c0a682]/80">
                버린 더미
                <br />
                없음
              </div>
            )}
          </div>

          {/* Crisp Floating Turn Status Tag */}
          <div className="rounded-full border border-[#c89b4b]/45 bg-[#16100c]/82 backdrop-blur-xs px-3.5 py-1 font-serif-kr text-xs font-semibold text-[#ede0c8] shadow-lg">
            {isMyTurn ? (
              <span className="text-[#ecc97e] font-bold">
                내 차례 · {PHASE_LABELS[view.turnPhase]}
              </span>
            ) : (
              <span>
                {currentTurnPlayer?.nickname} · {PHASE_LABELS[view.turnPhase]}
              </span>
            )}
          </div>
        </div>

        {/* Center Floating Interrupt / Kit Carlson Overlay */}
        {((pending && view.status === 'PLAYING') ||
          (kitChoices && kitChoices.length > 0 && isMyTurn)) && (
          <div className="absolute left-1/2 top-[60%] -translate-x-1/2 -translate-y-1/2 z-40 flex flex-col items-center gap-2.5">
            {renderKitPanel()}
            {renderPendingBanner(false)}
          </div>
        )}

        {/* Bottom-Left: 3-Line Log Feed + My Character Mat */}
        <div className="absolute bottom-3 left-4 z-30 flex flex-col gap-2 w-[264px] lg:w-[292px]">
          {/* Subtle 3-line floating log feed */}
          <div className="flex flex-col gap-1 px-1">
            {recentLogs.map((log, idx) => (
              <p
                key={`${idx}-${log}`}
                className="text-[11px] leading-snug text-[#eadbc0]/85 drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)] truncate"
              >
                {log}
              </p>
            ))}
            <button
              type="button"
              onClick={() => setShowLogsDrawer(true)}
              className="self-start mt-0.5 inline-flex items-center gap-1 rounded-sm border border-[#c89b4b]/35 bg-[#17110d]/72 px-2 py-0.5 text-[10px] font-semibold text-[#e3be76] hover:border-[#e3be76] cursor-pointer"
            >
              <IconScroll className="h-3 w-3" />
              <span>전체 일지 ({view.logs.length})</span>
            </button>
          </div>

          {/* My Equipped Blue Cards docked above mat */}
          {myOtherEquips.length > 0 && (
            <div className="flex flex-wrap gap-1 px-0.5">
              {myOtherEquips.map((eq) => (
                <span
                  key={eq.id}
                  className={`inline-flex items-center gap-1 rounded-sm border px-1.5 py-0.5 text-[10px] font-semibold shadow-md ${
                    eq.type === 'JAIL'
                      ? 'border-[#a84f47]/80 bg-[#2f1816]/95 text-[#f2cbc5]'
                      : eq.type === 'DYNAMITE'
                        ? 'border-[#dc723a]/85 bg-[#401b10]/95 text-[#ffe0cc]'
                        : 'border-[#5480a1]/80 bg-[#1a2e3d]/95 text-[#d4e7f4]'
                  }`}
                >
                  <CardEmblem type={eq.type} className="h-3 w-3" />
                  <span>{CARD_META[eq.type].name}</span>
                </span>
              ))}
            </div>
          )}

          {/* My Character Board */}
          <div
            className={`relative surface-leather rounded-xl p-2.5 ${myAnimClass} ${
              isMyTurn ? 'ring-1 ring-[#e6c278]/85' : ''
            }`}
          >
            {/* My floating combat effects */}
            {myEffects.filter((ef) => ef.type !== 'BANG' && ef.type !== 'DRAW')
              .length > 0 && (
              <div className="pointer-events-none absolute -top-5 left-1/2 z-40 flex flex-col items-center gap-0.5">
                {myEffects
                  .filter((ef) => ef.type !== 'BANG' && ef.type !== 'DRAW')
                  .map((ef) => (
                    <span
                      key={ef.id}
                      className="whitespace-nowrap rounded border border-[#e3be76] bg-[#5e1d19] px-2 py-0.5 text-[11px] font-black text-[#fff1eb] shadow-lg animate-bang-float-up"
                    >
                      {ef.type === 'HIT'
                        ? `-${ef.amount ?? 1} 탄환`
                        : ef.type === 'HEAL'
                          ? `+${ef.amount ?? 1} 회복`
                          : ef.type === 'DYNAMITE_BOOM'
                            ? `폭발 -${ef.amount ?? 3}`
                            : ef.type === 'MISSED'
                              ? ef.label ?? '빗나감!'
                              : '상태'}
                    </span>
                  ))}
              </div>
            )}

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setInspectedPlayerId(view.myInfo.id)}
                className="relative shrink-0 rounded-full medallion-frame cursor-pointer"
                title="내 캐릭터 능력 자세히 보기"
              >
                <CharacterPortrait
                  nickname={view.myInfo.nickname}
                  avatar={view.myInfo.avatar}
                  character={myChar}
                  size="lg"
                />
              </button>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="truncate font-serif-kr text-sm font-black text-[#f5e9d2]">
                    {view.myInfo.nickname}
                  </span>
                  <span
                    className={`shrink-0 inline-flex items-center gap-0.5 rounded-sm border px-1.5 py-px text-[9.5px] font-bold ${myRoleInfo.badgeClass}`}
                  >
                    <RoleEmblem role={view.myInfo.role} className="h-2.5 w-2.5" />
                    <span>{myRoleInfo.name}</span>
                  </span>
                </div>

                {myCharMeta && (
                  <button
                    type="button"
                    onClick={() => setInspectedPlayerId(view.myInfo.id)}
                    className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-serif-kr font-bold text-[#e6c278] hover:text-[#f8e2b2] cursor-pointer max-w-full"
                  >
                    <span className="truncate">{myCharMeta.name}</span>
                    <IconInfo className="h-3 w-3 shrink-0 opacity-80" />
                  </button>
                )}

                <div className="mt-1 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-[3px]">
                    {Array.from({ length: view.myInfo.maxHp }).map((_, i) => (
                      <BulletIcon
                        key={i}
                        filled={i < view.myInfo.hp}
                        className="h-[17px] w-[10px]"
                      />
                    ))}
                  </div>
                  <span className="text-[10px] font-semibold text-[#ccb592] shrink-0">
                    {myWeaponCard
                      ? `${CARD_META[myWeaponCard.type].name} (${view.myInfo.weaponRange})`
                      : `콜트 (${view.myInfo.weaponRange})`}
                  </span>
                </div>
              </div>
            </div>

            {myCharMeta && (
              <p className="mt-1.5 border-t border-[#7c5c28]/30 pt-1 text-[10px] leading-snug text-[#c9b494] line-clamp-2">
                {myCharMeta.desc}
              </p>
            )}
          </div>
        </div>

        {/* Bottom-Center: Free-Floating Fanned Hand (NO Box!) */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center pointer-events-none">
          {hintText && (
            <div className="mb-1 rounded-full border border-[#c89b4b]/50 bg-[#17110d]/85 px-3 py-0.5 font-serif-kr text-[11px] font-semibold text-[#f0d59b] shadow-lg">
              {hintText}
            </div>
          )}
          <div className="pointer-events-auto">
            <Hand
              hand={view.myInfo.hand}
              canAct={canAct}
              isDiscardMode={isDiscardMode}
              myCharacter={myChar}
              isSidHealMode={isSidHealMode}
              selectedAbilityIds={selectedAbilityIds}
              selectedTargetCardId={selectedTargetCard?.id ?? null}
              selectedDiscardIds={selectedDiscardIds}
              onCardClick={handleCardClick}
            />
          </div>
        </div>

        {/* Bottom-Right: Contextual Chips + Heavy Circular Brass Turn Coin */}
        <div className="absolute bottom-4 right-5 z-30 flex flex-col items-end gap-2">
          {isDrawPhase && !kitChoices && myChar === 'PEDRO_RAMIREZ' && view.discardTop !== null && (
            <button
              type="button"
              onClick={() => onSpecialDraw('DISCARD')}
              className="btn-leather rounded px-3 py-1.5 text-[11px] font-bold text-[#f0cf88] shadow-lg cursor-pointer"
            >
              버린 더미 + 1장
            </button>
          )}

          {isDrawPhase && !kitChoices && myChar === 'JESSE_JONES' && hasHandTarget && (
            <button
              type="button"
              onClick={() => setIsJesseMode((v) => !v)}
              className={`rounded px-3 py-1.5 text-[11px] font-bold shadow-lg cursor-pointer ${
                isJesseMode ? 'btn-brass' : 'btn-leather'
              }`}
            >
              {isJesseMode ? '상대 선택 취소' : '상대 손패 1장'}
            </button>
          )}

          {selectedTargetCard && (
            <button
              type="button"
              onClick={() => setSelectedTargetCard(null)}
              className="btn-leather rounded px-3 py-1.5 text-[11px] font-semibold shadow-lg cursor-pointer"
            >
              조준 취소
            </button>
          )}

          {canAct &&
            myChar === 'SID_KETCHUM' &&
            view.myInfo.hp < view.myInfo.maxHp &&
            view.myInfo.hand.length >= 2 &&
            (!isSidHealMode ? (
              <button
                type="button"
                onClick={() => {
                  setSelectedTargetCard(null);
                  setSelectedAbilityIds([]);
                  setIsSidHealMode(true);
                }}
                className="rounded border border-[#72a67d]/80 bg-[#23452c]/95 px-3 py-1.5 text-[11px] font-bold text-[#e1f2e4] shadow-lg hover:bg-[#2c5737] cursor-pointer"
              >
                2장 버리고 회복
              </button>
            ) : (
              <div className="flex flex-col items-end gap-1.5">
                <button
                  type="button"
                  disabled={selectedAbilityIds.length !== 2}
                  onClick={handleConfirmSidHeal}
                  className="rounded border border-[#96cfa2] bg-[#366a42] px-3 py-1.5 text-[11px] font-bold text-white shadow-lg disabled:opacity-40 cursor-pointer"
                >
                  탄환 +1 회복
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsSidHealMode(false);
                    setSelectedAbilityIds([]);
                  }}
                  className="btn-leather rounded px-3 py-1 text-[11px] font-semibold cursor-pointer"
                >
                  회복 취소
                </button>
              </div>
            ))}

          {view.status === 'PLAYING' && renderTurnCoin()}
        </div>
      </div>

      {/* ==================== MOBILE: Clean Responsive Flow ==================== */}
      <div className="md:hidden flex flex-col gap-2.5 p-2.5 pb-6">
        <div className="surface-wood rounded-lg px-2.5 py-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-western text-lg text-[#ecc97e]">BANG!</span>
            <span className="rounded-sm border border-[#7c5c28]/50 bg-[#140e0a] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#d4bc94]">
              {view.roomId}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onOpenBgModal}
              className="btn-leather rounded px-2 py-1 text-[11px] cursor-pointer"
              aria-label="배경 변경"
            >
              <IconImage className="h-3.5 w-3.5 text-[#e3be76]" />
            </button>
            <button
              type="button"
              onClick={() => setShowGuide(true)}
              className="btn-leather rounded px-2 py-1 text-[11px] cursor-pointer"
              aria-label="수첩"
            >
              <IconBook className="h-3.5 w-3.5 text-[#e3be76]" />
            </button>
            <button
              type="button"
              onClick={onToggleAmbient}
              className="btn-leather rounded px-2 py-1 text-[11px] cursor-pointer"
              aria-label={ambientOn ? '먼지 효과 끄기' : '먼지 효과 켜기'}
            >
              <IconDust className="h-3.5 w-3.5 text-[#e3be76]" />
            </button>
            <button
              type="button"
              onClick={() => setShowLogsDrawer(true)}
              className="btn-leather rounded px-2 py-1 text-[11px] cursor-pointer"
              aria-label="전체 일지"
            >
              <IconScroll className="h-3.5 w-3.5 text-[#e3be76]" />
            </button>
            <button
              type="button"
              onClick={onLeaveRoom}
              className="btn-leather rounded px-2 py-1 text-[11px] cursor-pointer"
              aria-label="나가기"
            >
              <IconExit className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {opponents.map((player) => {
            const dist = calculateDistance(view.players, view.myInfo.id, player.id);
            const isTargetable = canTargetPlayer(player, dist);
            return (
              <PlayerSeat
                key={player.id}
                player={player}
                isMe={false}
                myRole={view.myInfo.role}
                isCurrentTurn={player.id === view.currentTurnPlayerId}
                isPendingTarget={pending?.targetPlayerId === player.id}
                distanceFromMe={dist}
                targetingActive={Boolean(selectedTargetCard) || isJesseMode}
                isTargetable={isTargetable}
                compact
                activeEffects={seatEffects[player.id] ?? []}
                onSelectTarget={handleSelectTarget}
                onInspectPlayer={(p) => setInspectedPlayerId(p.id)}
              />
            );
          })}
        </div>

        <div className="surface-wood rounded-lg p-2.5 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="rounded-sm border border-[#c89b4b]/50 bg-[#5e1d19] px-2 py-0.5 font-mono text-[11px] font-bold text-[#f3dfb6]">
              덱 {view.deckCount}장
            </span>
            {view.discardTop && (
              <span
                className={`rounded-sm border border-[#724926] bg-[#f0e3c7] px-2 py-0.5 text-[11px] font-black ${
                  SUIT_SYMBOL[view.discardTop.suit].isRed
                    ? 'text-[#9b2622]'
                    : 'text-[#1f1612]'
                }`}
              >
                {SUIT_SYMBOL[view.discardTop.suit].symbol}
                {view.discardTop.rank} {CARD_META[view.discardTop.type].name}
              </span>
            )}
          </div>
          <span className="font-serif-kr font-bold text-[#e6c278] text-[11px]">
            {isMyTurn
              ? `내 차례 · ${PHASE_LABELS[view.turnPhase]}`
              : `${currentTurnPlayer?.nickname} · ${PHASE_LABELS[view.turnPhase]}`}
          </span>
        </div>

        <PlayerSeat
          player={view.myInfo}
          isMe
          myRole={view.myInfo.role}
          isCurrentTurn={view.myInfo.id === view.currentTurnPlayerId}
          isPendingTarget={pending?.targetPlayerId === view.myInfo.id}
          distanceFromMe={0}
          targetingActive={false}
          isTargetable={false}
          compact
          activeEffects={seatEffects[view.myInfo.id] ?? []}
          onInspectPlayer={(p) => setInspectedPlayerId(p.id)}
        />

        {renderKitPanel()}
        {renderPendingBanner(true)}

        {view.status === 'PLAYING' && (
          <div className="flex flex-wrap items-center gap-2">
            {isDrawPhase && !kitChoices && (
              <button
                type="button"
                onClick={onDraw}
                className="btn-brass flex-1 min-h-[44px] rounded font-serif-kr text-sm font-black cursor-pointer"
              >
                {myChar === 'KIT_CARLSON' ? '카드 3장 보기' : '카드 2장 뽑기'}
              </button>
            )}
            {canAct && (
              <button
                type="button"
                onClick={onEndTurn}
                className="btn-brass flex-1 min-h-[44px] rounded font-serif-kr text-sm font-black cursor-pointer"
              >
                차례 종료
              </button>
            )}
            {isDiscardMode && (
              <button
                type="button"
                disabled={selectedDiscardIds.length !== excessCount}
                onClick={handleConfirmDiscard}
                className="btn-brass flex-1 min-h-[44px] rounded font-serif-kr text-sm font-black disabled:opacity-40 cursor-pointer"
              >
                {excessCount}장 버리기 ({selectedDiscardIds.length}/{excessCount})
              </button>
            )}
          </div>
        )}

        <div>
          {hintText && (
            <p className="text-center text-xs font-serif-kr text-[#e8c67c] mb-1">
              {hintText}
            </p>
          )}
          <Hand
            hand={view.myInfo.hand}
            canAct={canAct}
            isDiscardMode={isDiscardMode}
            myCharacter={myChar}
            isSidHealMode={isSidHealMode}
            selectedAbilityIds={selectedAbilityIds}
            selectedTargetCardId={selectedTargetCard?.id ?? null}
            selectedDiscardIds={selectedDiscardIds}
            onCardClick={handleCardClick}
          />
        </div>
      </div>

      {/* Shared Slide-Over Game Ledger Drawer (Desktop + Mobile) */}
      {showLogsDrawer && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center md:justify-start bg-black/72 p-0 md:p-6"
          onClick={() => setShowLogsDrawer(false)}
        >
          <div
            className="w-full md:w-96 h-[70vh] md:h-[78vh] rounded-t-xl md:rounded-xl surface-wood p-4 flex flex-col animate-bang-card-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#7c5c28]/35 pb-2.5 mb-3">
              <h2 className="font-serif-kr text-sm font-black text-[#e6c278]">
                총격 일지 ({view.logs.length})
              </h2>
              <button
                type="button"
                onClick={() => setShowLogsDrawer(false)}
                className="btn-leather inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs cursor-pointer"
              >
                <IconClose className="h-3.5 w-3.5" />
                <span>닫기</span>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 text-xs scrollbar-thin">
              {[...view.logs].reverse().map((log, i) => (
                <div
                  key={`${i}-${log}`}
                  className="rounded border border-[#6e563c]/30 bg-[#140e0a]/75 px-2.5 py-2 text-[#d8c8ab] leading-relaxed"
                >
                  {log}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Character Detail & Guide Modals */}
      {(() => {
        const target = inspectedPlayerId
          ? view.players.find((p) => p.id === inspectedPlayerId) ?? null
          : null;
        if (!target) return null;
        const resolved =
          target.id === view.myInfo.id
            ? { ...target, role: view.myInfo.role }
            : target;
        return (
          <CharacterDetailModal
            player={resolved}
            isMe={target.id === view.myInfo.id}
            onClose={() => setInspectedPlayerId(null)}
          />
        );
      })()}

      {showGuide && (
        <GuideModal
          activeCharacters={activeCharacters}
          onClose={() => setShowGuide(false)}
        />
      )}

      {/* Victory Overlay */}
      {view.status === 'FINISHED' && view.winner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4">
          <div className="w-full max-w-md surface-wood rounded-xl p-6 text-center animate-bang-card-pop">
            <p className="font-western text-[11px] tracking-[0.25em] text-[#c89b4b] mb-1">
              SHOWDOWN OVER
            </p>
            <h2 className="font-serif-kr text-2xl font-black text-[#f0d394] mb-5">
              {WINNER_LABELS[view.winner]}
            </h2>

            <div className="space-y-2 text-left mb-6">
              {sortedPlayers.map((p) => {
                const role = p.id === view.myInfo.id ? view.myInfo.role : p.role;
                const roleMeta = role ? ROLE_META[role] : null;
                const charMeta = p.character ? CHARACTER_META[p.character] : null;
                return (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-[#6e563c]/40 bg-[#140e0a]/80 px-3 py-2 text-sm"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Avatar
                        nickname={p.nickname}
                        avatar={p.avatar}
                        character={p.character}
                        size="sm"
                      />
                      <span className="truncate font-serif-kr font-bold text-[#f2e5cb]">
                        {p.nickname} {p.id === view.myInfo.id ? '(나)' : ''}
                      </span>
                      {charMeta && (
                        <span className="shrink-0 text-[11px] text-[#cbb082]">
                          ({charMeta.name})
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {!p.isAlive && (
                        <span className="text-[11px] font-bold text-[#d4574f]">
                          사망
                        </span>
                      )}
                      {roleMeta && (
                        <span
                          className={`inline-flex items-center gap-1 rounded-sm border px-1.5 py-0.5 text-[11px] font-bold ${roleMeta.badgeClass}`}
                        >
                          <RoleEmblem role={role} className="h-3 w-3" />
                          <span>{roleMeta.name}</span>
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onLeaveRoom}
              className="btn-brass w-full min-h-[44px] rounded px-4 py-3 font-serif-kr text-sm font-black cursor-pointer"
            >
              살룬으로 돌아가기
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
