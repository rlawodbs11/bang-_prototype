import { useCallback, useEffect, useRef, useState } from 'react';
import type { AckResponse, ClientGameView, LobbyView } from '@bang/shared';
import {
  clearSessionRoom,
  getPlayerId,
  getSavedAvatar,
  getSavedSession,
  saveAvatar,
  saveSession,
  socket,
} from './socket';
import { Home } from './components/Home';
import { Lobby } from './components/Lobby';
import { Game } from './components/Game';
import { WesternBackdrop } from './components/WesternBackdrop';
import {
  isAmbientEnabled,
  setAmbientEnabled,
  WesternAtmosphere,
} from './components/WesternAtmosphere';
import { BackgroundModal } from './components/BackgroundModal';
import {
  IconClose,
  IconDust,
  IconImage,
  IconShuffle,
} from './components/WesternIcons';
import {
  getSavedBgPref,
  pickRandomBackground,
  resolveBackground,
  saveBgPref,
  type BgPreference,
} from './utils/backgrounds';

export default function App() {
  const [connected, setConnected] = useState(socket.connected);
  const [lobby, setLobby] = useState<LobbyView | null>(null);
  const [gameView, setGameView] = useState<ClientGameView | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [avatar, setAvatar] = useState<string | null>(() => getSavedAvatar());
  const avatarRef = useRef<string | null>(avatar);
  avatarRef.current = avatar;

  const [bgPref, setBgPref] = useState<BgPreference>(() => getSavedBgPref());
  const [showBgModal, setShowBgModal] = useState(false);
  const [ambientOn, setAmbientOn] = useState<boolean>(() => isAmbientEnabled());

  const handleToggleAmbient = useCallback(() => {
    setAmbientOn((prev) => {
      const next = !prev;
      setAmbientEnabled(next);
      return next;
    });
  }, []);

  const playerId = useRef(getPlayerId()).current;
  const initialSession = useRef(getSavedSession()).current;

  const activeRoomId = gameView?.roomId ?? lobby?.roomId;
  const activeBg = resolveBackground(bgPref, activeRoomId);

  const handleSelectBgPref = useCallback((nextPref: BgPreference) => {
    setBgPref(nextPref);
    saveBgPref(nextPref);
  }, []);

  const handleRandomBg = useCallback(() => {
    const next = pickRandomBackground(activeBg.id);
    setBgPref(next.id);
    saveBgPref(next.id);
  }, [activeBg.id]);

  const showError = useCallback((msg: string) => {
    setErrorMsg(msg);
  }, []);

  useEffect(() => {
    if (!errorMsg) return;
    const t = setTimeout(() => setErrorMsg(null), 4000);
    return () => clearTimeout(t);
  }, [errorMsg]);

  useEffect(() => {
    const attemptReconnect = () => {
      const saved = getSavedSession();
      if (saved.roomId && saved.nickname) {
        socket.emit(
          'join_room',
          {
            roomId: saved.roomId,
            nickname: saved.nickname,
            playerId,
            avatar: avatarRef.current,
          },
          (res: AckResponse) => {
            if (!res.ok) {
              clearSessionRoom();
              setLobby(null);
              setGameView(null);
            }
          }
        );
      }
    };

    const onConnect = () => {
      setConnected(true);
      attemptReconnect();
    };

    const onDisconnect = () => {
      setConnected(false);
    };

    const onLobbyUpdate = (view: LobbyView) => {
      setLobby(view);
      setGameView(null);
    };

    const onGameUpdate = (view: ClientGameView) => {
      setGameView(view);
      setLobby(null);
    };

    const onErrorMessage = (msg: string) => {
      showError(msg);
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('lobby_update', onLobbyUpdate);
    socket.on('game_state_update', onGameUpdate);
    socket.on('error_message', onErrorMessage);

    if (socket.connected) {
      onConnect();
    }

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('lobby_update', onLobbyUpdate);
      socket.off('game_state_update', onGameUpdate);
      socket.off('error_message', onErrorMessage);
    };
  }, [playerId, showError]);

  const handleAck = (res: AckResponse) => {
    if (!res.ok) {
      showError(res.error);
    }
  };

  const handleLocalAvatarChange = (nextAvatar: string | null) => {
    setAvatar(nextAvatar);
    saveAvatar(nextAvatar);
  };

  const handleUpdateLobbyAvatar = (nextAvatar: string | null) => {
    handleLocalAvatarChange(nextAvatar);
    socket.emit('update_profile', { avatar: nextAvatar }, handleAck);
  };

  const handleCreateRoom = (nickname: string) => {
    socket.emit('create_room', { nickname, playerId, avatar }, (res) => {
      if (!res.ok) {
        showError(res.error);
        return;
      }
      if (res.roomId) {
        saveSession(res.roomId, nickname.trim());
      }
    });
  };

  const handleJoinRoom = (roomId: string, nickname: string) => {
    socket.emit('join_room', { roomId, nickname, playerId, avatar }, (res) => {
      if (!res.ok) {
        showError(res.error);
        return;
      }
      saveSession(res.roomId ?? roomId, nickname.trim());
    });
  };

  const handleLeaveRoom = () => {
    socket.emit('leave_room');
    clearSessionRoom();
    setLobby(null);
    setGameView(null);
  };

  return (
    <>
      <WesternBackdrop
        background={activeBg}
        variant={gameView ? 'game' : 'menu'}
      />
      <WesternAtmosphere enabled={ambientOn} />

      {!gameView && (
        <div className="fixed top-4 left-4 z-30 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowBgModal(true)}
            className="btn-leather inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold shadow-lg cursor-pointer"
          >
            <IconImage className="h-3.5 w-3.5 text-[#e3be76]" />
            <span>
              #{activeBg.num} {activeBg.name}
            </span>
            <span className="hidden sm:inline text-[#a99071]">· 21종</span>
          </button>
          <button
            type="button"
            onClick={handleRandomBg}
            title="무작위 서부 배경 전환"
            className="btn-leather inline-flex items-center justify-center rounded px-2.5 py-1.5 text-xs shadow-lg cursor-pointer"
          >
            <IconShuffle className="h-3.5 w-3.5 text-[#e3be76]" />
          </button>
          <button
            type="button"
            onClick={handleToggleAmbient}
            title={ambientOn ? '먼지 효과 끄기' : '먼지 효과 켜기'}
            className={`btn-leather inline-flex items-center gap-1 rounded px-2.5 py-1.5 text-xs shadow-lg cursor-pointer ${
              ambientOn ? 'text-[#e3be76]' : 'text-[#8c7860]'
            }`}
          >
            <IconDust className="h-3.5 w-3.5" />
            <span className="hidden md:inline">
              {ambientOn ? '먼지 끄기' : '먼지 켜기'}
            </span>
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-3 rounded-lg border border-[#c85b52] bg-[#541815]/95 px-4 py-2.5 text-sm font-medium text-[#fbe4df] shadow-xl">
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="text-[#e8a49c] hover:text-white cursor-pointer"
            aria-label="오류 닫기"
          >
            <IconClose className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {gameView ? (
        <Game
          view={gameView}
          activeBg={activeBg}
          ambientOn={ambientOn}
          onToggleAmbient={handleToggleAmbient}
          onOpenBgModal={() => setShowBgModal(true)}
          onRandomBg={handleRandomBg}
          onDraw={() => socket.emit('draw_cards', handleAck)}
          onPlayCard={(cardId, targetPlayerId) =>
            socket.emit('play_card', { cardId, targetPlayerId }, handleAck)
          }
          onRespond={(cardId) => socket.emit('respond', { cardId }, handleAck)}
          onEndTurn={() => socket.emit('end_turn', handleAck)}
          onDiscardCards={(cardIds) =>
            socket.emit('discard_cards', { cardIds }, handleAck)
          }
          onSpecialDraw={(mode, targetPlayerId) =>
            socket.emit('special_draw', { mode, targetPlayerId }, handleAck)
          }
          onPickKitCards={(cardIds) =>
            socket.emit('pick_kit_cards', { cardIds }, handleAck)
          }
          onUseAbility={(type, cardIds) =>
            socket.emit('use_ability', { type, cardIds }, handleAck)
          }
          onLeaveRoom={handleLeaveRoom}
        />
      ) : lobby ? (
        <Lobby
          lobby={lobby}
          myPlayerId={playerId}
          onUpdateAvatar={handleUpdateLobbyAvatar}
          onError={showError}
          onStartGame={() => socket.emit('start_game', handleAck)}
          onLeaveRoom={handleLeaveRoom}
        />
      ) : (
        <Home
          connected={connected}
          defaultNickname={initialSession.nickname}
          avatar={avatar}
          onAvatarChange={handleLocalAvatarChange}
          onError={showError}
          onCreateRoom={handleCreateRoom}
          onJoinRoom={handleJoinRoom}
        />
      )}

      {showBgModal && (
        <BackgroundModal
          activeBg={activeBg}
          bgPref={bgPref}
          hasRoom={Boolean(activeRoomId)}
          onSelectPref={handleSelectBgPref}
          onRandom={handleRandomBg}
          onClose={() => setShowBgModal(false)}
        />
      )}
    </>
  );
}
