import { useEffect, useState } from 'react';
import { EMOTE_FILES, ITEM_BY_KEY } from '@rabbit-blitz/shared';
import { CardStage } from './components/CardStage';
import { ChatDrawer } from './components/ChatDrawer';
import { KenneyParticleCanvas } from './components/KenneyParticleCanvas';
import { LobbyView } from './components/LobbyView';
import { PedestalStage3D } from './components/PedestalStage3D';
import { RulesModal } from './components/RulesModal';
import { TopHud } from './components/TopHud';
import { VictoryModal } from './components/VictoryModal';
import { getRoomIdFromUrl, useGameStore } from './store/gameStore';

export default function App() {
  const {
    connected,
    room,
    playerId,
    error,
    loading,
    muted,
    lowPowerMode,
    roundDeadline,
    cardShakeNonce,
    emotes,
    burstEvent,
    pedestalPulse,
    showRules,
    showChat,
    unreadChat,
    initListeners,
    createRoom,
    joinRoom,
    updateLevel,
    updateColor,
    toggleReady,
    startMatch,
    pickItem,
    requestRematch,
    returnToLobby,
    leaveRoom,
    sendEmote,
    sendChat,
    toggleMute,
    toggleLowPower,
    setShowRules,
    setShowChat,
    clearError,
  } = useGameStore();

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [urlRoomId, setUrlRoomId] = useState<string | null>(() => getRoomIdFromUrl());

  useEffect(() => {
    return initListeners();
  }, [initListeners]);

  useEffect(() => {
    const onPop = () => setUrlRoomId(getRoomIdFromUrl());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  // Global keyboard shortcuts: 1..5 (Lv1) or 1..6 (Lv2) pick item (no repeat), F fullscreen, Esc close modal
  useEffect(() => {
    const maxKey = room?.level === 2 ? 6 : 5;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowRules(false);
        setShowChat(false);
        return;
      }

      const target = e.target as HTMLElement | null;
      const isTyping =
        target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      if (isTyping) return;

      if (e.key === 'f' || e.key === 'F') {
        if (!e.repeat) toggleFullscreen();
        return;
      }

      if (e.repeat) return;
      const keyNum = Number(e.key);
      if (keyNum >= 1 && keyNum <= maxKey) {
        const item = ITEM_BY_KEY[keyNum];
        if (item) {
          pickItem(item.id);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pickItem, room?.level, setShowChat, setShowRules]);

  const inMatch = room && (room.phase === 'playing' || room.phase === 'finished');
  const myLocked = Boolean(room && playerId && room.lockedPlayerIds.includes(playerId));
  const highlightedAnswer =
    room?.roundStatus === 'resolving' && room.lastResolution ? room.lastResolution.answer : null;

  return (
    <div className="relative flex h-[100dvh] w-full flex-col overflow-hidden">
      {/* Pure Kenney 2D Particle Layer */}
      <KenneyParticleCanvas burstEvent={burstEvent} lowPowerMode={lowPowerMode} level={room?.level ?? 1} />

      {/* Floating Emotes */}
      {emotes.length > 0 && (
        <div className="pointer-events-none fixed inset-x-0 top-16 z-40 flex flex-col items-center gap-1">
          {emotes.map((e, i) => (
            <div
              key={e.id}
              className="animate-emote-float absolute flex items-center gap-1.5 rounded-full border border-slate-600 bg-slate-900/95 px-2.5 py-1 shadow-xl"
              style={{ left: `${50 + ((i % 3) - 1) * 14}%` }}
            >
              <img src={EMOTE_FILES[e.emote]} alt={e.emote} className="h-7 w-7 object-contain" />
              <span className="text-xs font-extrabold" style={{ color: e.playerColor }}>
                {e.playerName}
              </span>
            </div>
          ))}
        </div>
      )}

      {!inMatch ? (
        <LobbyView
          connected={connected}
          room={room}
          myId={playerId}
          urlRoomId={urlRoomId}
          loading={loading}
          error={error}
          onCreateRoom={createRoom}
          onJoinRoom={joinRoom}
          onUpdateLevel={updateLevel}
          onUpdateColor={updateColor}
          onToggleReady={toggleReady}
          onStartMatch={startMatch}
          onLeave={leaveRoom}
          onOpenRules={() => setShowRules(true)}
          onClearError={clearError}
        />
      ) : (
        <>
          <TopHud
            players={room.players}
            myId={playerId}
            level={room.level}
            roundIndex={room.roundIndex}
            totalRounds={room.totalRounds}
            muted={muted}
            lowPowerMode={lowPowerMode}
            isFullscreen={isFullscreen}
            unreadChat={unreadChat}
            onToggleMute={toggleMute}
            onToggleLowPower={toggleLowPower}
            onToggleFullscreen={toggleFullscreen}
            onOpenRules={() => setShowRules(true)}
            onToggleChat={() => setShowChat(!showChat)}
            onSendEmote={sendEmote}
            onLeave={leaveRoom}
          />

          <CardStage
            room={room}
            myId={playerId}
            roundDeadline={roundDeadline}
            cardShakeNonce={cardShakeNonce}
          />

          <PedestalStage3D
            level={room.level}
            disabled={room.phase !== 'playing' || room.roundStatus !== 'open'}
            locked={myLocked}
            paused={room.phase !== 'playing'}
            lowPowerMode={lowPowerMode}
            highlightedAnswer={highlightedAnswer}
            lastPulse={pedestalPulse}
            onPick={pickItem}
          />
        </>
      )}

      {/* Modals & Drawers */}
      {showRules && <RulesModal onClose={() => setShowRules(false)} />}

      {showChat && room && (
        <ChatDrawer
          messages={room.chat}
          onSend={sendChat}
          onClose={() => setShowChat(false)}
        />
      )}

      {room?.phase === 'finished' && room.matchSummary && (
        <VictoryModal
          summary={room.matchSummary}
          myId={playerId}
          onRematch={requestRematch}
          onReturnLobby={returnToLobby}
        />
      )}
    </div>
  );
}
