import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Film, Volume2, VolumeX } from 'lucide-react';

export type ThemeMode = 'SPURS_SILVER' | 'FIESTA_CLASSIC';

export interface HighlightReel {
  id: string;
  label: string;
  shortLabel: string;
  videoId: string;
  url: string;
}

export const SPURS_HIGHLIGHT_REELS: HighlightReel[] = [
  {
    id: 'legends',
    label: 'SPURS LEGENDS TOP PLAYS',
    shortLabel: 'LEGENDS',
    videoId: 'tkmfPwCQSPQ',
    url: 'https://youtu.be/tkmfPwCQSPQ?is=Hz89fRZWE3ixQrL5',
  },
  {
    id: 'decade',
    label: 'TOP 50 PLAYS OF THE DECADE',
    shortLabel: 'TOP 50 DECADE',
    videoId: 'wG9c0F3gBKE',
    url: 'https://youtu.be/wG9c0F3gBKE?is=9nq0TiwDp_E5siVI',
  },
  {
    id: 'postseason',
    label: 'ELECTRIC POSTSEASON RUN',
    shortLabel: 'POSTSEASON',
    videoId: 'kFA_daZrer8',
    url: 'https://youtu.be/kFA_daZrer8?is=B5uITD7R2Buuwkr8',
  },
  {
    id: 'championships',
    label: 'ALL 5 CHAMPIONSHIPS',
    shortLabel: '5 RINGS',
    videoId: 'HkoYe4oz-yI',
    url: 'https://youtu.be/HkoYe4oz-yI?is=w1kZMjw5TQLmBd4d',
  },
];

function buildHighlightEmbedUrl(videoId: string, startMuted = false, autoPlay = true): string {
  const originParam =
    typeof window !== 'undefined' && window.location?.origin
      ? `&origin=${encodeURIComponent(window.location.origin)}`
      : '';
  return `https://www.youtube.com/embed/${videoId}?autoplay=${autoPlay ? 1 : 0}&mute=${
    startMuted ? 1 : 0
  }&loop=1&playlist=${videoId}&controls=0&modestbranding=1&playsinline=1&rel=0&iv_load_policy=3&fs=0&disablekb=1&enablejsapi=1${originParam}`;
}

function registerFrameListening(iframe: HTMLIFrameElement | null, id: string) {
  const win = iframe?.contentWindow;
  if (!win) return;
  try {
    win.postMessage(JSON.stringify({ event: 'listening', id, channel: 'widget' }), '*');
  } catch {}
}

function sendEmbedCommand(
  iframe: HTMLIFrameElement | null,
  func: 'playVideo' | 'pauseVideo' | 'mute' | 'unMute' | 'setVolume',
  args: unknown[] = []
) {
  const win = iframe?.contentWindow;
  if (!win) return;
  try {
    win.postMessage(JSON.stringify({ event: 'command', func, args }), '*');
  } catch {}
}

function triggerAutoplayOnFrame(
  iframe: HTMLIFrameElement | null,
  shouldMute: boolean,
  volume = 88,
  listenerId = 'spurs-highlight-main',
  shouldPlay = true
) {
  if (!iframe || !shouldPlay) return;
  const run = () => {
    registerFrameListening(iframe, listenerId);
    sendEmbedCommand(iframe, shouldMute ? 'mute' : 'unMute');
    if (!shouldMute) sendEmbedCommand(iframe, 'setVolume', [volume]);
    sendEmbedCommand(iframe, 'playVideo');
  };
  run();
  window.setTimeout(run, 350);
  window.setTimeout(run, 950);
}

const MINI_WINDOW_POSITIONS = [
  'top-20 left-2.5 -rotate-2',
  'top-20 right-2.5 rotate-2',
  'bottom-28 left-2.5 rotate-1',
  'bottom-28 right-2.5 -rotate-1',
];

export function SpursHighlightBackdrop({
  theme,
  activeReelId,
  onSelectReel,
  switcherPositionClass = 'bottom-4 z-30',
  playing = true,
  onTogglePlay,
  muted,
  onToggleMute,
  targetVolume = 88,
  audioOnly = false,
}: {
  theme: ThemeMode;
  activeReelId: string;
  onSelectReel: (id: string) => void;
  switcherPositionClass?: string;
  playing?: boolean;
  onTogglePlay?: () => void;
  muted?: boolean;
  onToggleMute?: () => void;
  targetVolume?: number;
  audioOnly?: boolean;
}) {
  const [internalMuted, setInternalMuted] = useState(false);
  const isMuted = muted ?? internalMuted;
  const handleToggleMute = onToggleMute ?? (() => setInternalMuted(prev => !prev));

  const [mainPlaying, setMainPlaying] = useState(false);
  const [miniPlaying, setMiniPlaying] = useState<Record<string, boolean>>({});

  const mainIframeRef = useRef<HTMLIFrameElement | null>(null);
  const miniIframeRefs = useRef<Record<string, HTMLIFrameElement | null>>({});
  const playingRef = useRef(playing);
  playingRef.current = playing;
  const isMutedRef = useRef(isMuted);
  isMutedRef.current = isMuted;
  const targetVolumeRef = useRef(targetVolume);
  targetVolumeRef.current = targetVolume;
  const mainPlayingConfirmedRef = useRef(false);
  const miniPlayingRef = useRef<Record<string, boolean>>({});

  const foundIndex = SPURS_HIGHLIGHT_REELS.findIndex(r => r.id === activeReelId);
  const reelIndex = foundIndex >= 0 ? foundIndex : 2;
  const reel = SPURS_HIGHLIGHT_REELS[reelIndex];

  // Keep iframe src tied strictly to reel.videoId so mute toggles never reload the player
  const mainEmbedSrc = useMemo(
    () => buildHighlightEmbedUrl(reel.videoId, isMutedRef.current, playingRef.current),
    [reel.videoId, playing]
  );

  // Auto-cycle the overall background highlight reel smoothly every 45 seconds only while playing
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      const nextReel = SPURS_HIGHLIGHT_REELS[(reelIndex + 1) % SPURS_HIGHLIGHT_REELS.length];
      onSelectReel(nextReel.id);
    }, 45000);
    return () => window.clearTimeout(timer);
  }, [reelIndex, onSelectReel, playing]);

  // Listen for YouTube main + mini highlight playback state & cold-launch nudge while playing
  useEffect(() => {
    mainPlayingConfirmedRef.current = false;
    setMainPlaying(false);
    if (!playing) {
      miniPlayingRef.current = {};
      setMiniPlaying({});
      return;
    }

    const onMessage = (e: MessageEvent) => {
      if (!e.origin.includes('youtube.com')) return;
      let payload: { info?: { playerState?: number }; data?: number } | null = null;
      try {
        payload = typeof e.data === 'string' ? JSON.parse(e.data) : e.data;
      } catch {
        return;
      }
      const playerState = payload?.info?.playerState ?? payload?.data;

      if (mainIframeRef.current?.contentWindow && e.source === mainIframeRef.current.contentWindow) {
        if (playerState === 1) {
          mainPlayingConfirmedRef.current = true;
          setMainPlaying(true);
        } else if (playerState === 2 || playerState === -1 || playerState === 5) {
          mainPlayingConfirmedRef.current = false;
          setMainPlaying(false);
        }
        return;
      }

      if (audioOnly) return;

      for (const miniReel of SPURS_HIGHLIGHT_REELS) {
        const miniWin = miniIframeRefs.current[miniReel.id]?.contentWindow;
        if (miniWin && e.source === miniWin) {
          if (playerState === 1) {
            miniPlayingRef.current[miniReel.id] = true;
            setMiniPlaying(prev => (prev[miniReel.id] ? prev : { ...prev, [miniReel.id]: true }));
          } else if (playerState === 2 || playerState === -1 || playerState === 5) {
            miniPlayingRef.current[miniReel.id] = false;
            setMiniPlaying(prev => (prev[miniReel.id] ? { ...prev, [miniReel.id]: false } : prev));
          }
          break;
        }
      }
    };

    window.addEventListener('message', onMessage);

    let attempts = 0;
    const coldNudge = window.setInterval(() => {
      if (!playingRef.current) {
        window.clearInterval(coldNudge);
        return;
      }
      attempts += 1;
      const frame = mainIframeRef.current;
      if (frame) {
        registerFrameListening(frame, 'spurs-highlight-main');
        if (!isMutedRef.current) {
          sendEmbedCommand(frame, 'unMute');
          sendEmbedCommand(frame, 'setVolume', [targetVolumeRef.current]);
        } else {
          sendEmbedCommand(frame, 'mute');
        }
        sendEmbedCommand(frame, 'playVideo');

        // If strict browser policy blocks cold unmuted playback, ensure visual video plays muted until first touch
        if (!audioOnly && attempts === 2 && !mainPlayingConfirmedRef.current && !isMutedRef.current) {
          sendEmbedCommand(frame, 'mute');
          sendEmbedCommand(frame, 'playVideo');
        }
      }

      let allMinisPlaying = true;
      if (!audioOnly) {
        for (const miniReel of SPURS_HIGHLIGHT_REELS) {
          if (miniPlayingRef.current[miniReel.id]) continue;
          allMinisPlaying = false;
          const miniFrame = miniIframeRefs.current[miniReel.id];
          if (miniFrame) {
            registerFrameListening(miniFrame, `spurs-mini-${miniReel.id}`);
            sendEmbedCommand(miniFrame, 'mute');
            sendEmbedCommand(miniFrame, 'playVideo');
          }
        }
      }

      if ((mainPlayingConfirmedRef.current && allMinisPlaying) || attempts >= 10) {
        window.clearInterval(coldNudge);
      }
    }, 650);

    return () => {
      window.removeEventListener('message', onMessage);
      window.clearInterval(coldNudge);
    };
  }, [reel.videoId, playing, audioOnly]);

  // Unlock highlight commentary audio once on first user gesture ONLY if highlights are actively playing
  useEffect(() => {
    if (!playing) return;
    let unlocked = false;
    const removeListeners = () => {
      window.removeEventListener('pointerdown', unlockCommentary, { capture: true });
      window.removeEventListener('touchstart', unlockCommentary, { capture: true });
      window.removeEventListener('click', unlockCommentary, { capture: true });
      window.removeEventListener('keydown', unlockCommentary, { capture: true });
    };
    const unlockCommentary = () => {
      if (unlocked) return;
      unlocked = true;
      removeListeners();
      if (!playingRef.current) return;

      const frame = mainIframeRef.current;
      if (frame && !isMutedRef.current) {
        sendEmbedCommand(frame, 'unMute');
        sendEmbedCommand(frame, 'setVolume', [targetVolumeRef.current]);
        if (!mainPlayingConfirmedRef.current) {
          sendEmbedCommand(frame, 'playVideo');
        }
      }
      if (!audioOnly) {
        for (const miniReel of SPURS_HIGHLIGHT_REELS) {
          if (!miniPlayingRef.current[miniReel.id]) {
            const miniFrame = miniIframeRefs.current[miniReel.id];
            if (miniFrame) {
              registerFrameListening(miniFrame, `spurs-mini-${miniReel.id}`);
              sendEmbedCommand(miniFrame, 'mute');
              sendEmbedCommand(miniFrame, 'playVideo');
            }
          }
        }
      }
    };
    window.addEventListener('pointerdown', unlockCommentary, { capture: true });
    window.addEventListener('touchstart', unlockCommentary, { capture: true, passive: true });
    window.addEventListener('click', unlockCommentary, { capture: true });
    window.addEventListener('keydown', unlockCommentary, { capture: true });
    return removeListeners;
  }, [playing, audioOnly]);

  // Sync mute & commentary volume cleanly via postMessage without reloading the video iframe
  useEffect(() => {
    const frame = mainIframeRef.current;
    if (!frame || !playing) return;
    if (isMuted) {
      sendEmbedCommand(frame, 'mute');
    } else {
      sendEmbedCommand(frame, 'unMute');
      sendEmbedCommand(frame, 'setVolume', [targetVolume]);
      sendEmbedCommand(frame, 'playVideo');
    }
  }, [isMuted, targetVolume, playing]);

  if (audioOnly) {
    if (!playing) return null;
    return (
      <div className="fixed bottom-1 left-1 w-[180px] h-[100px] opacity-[0.008] pointer-events-none overflow-hidden z-[1]">
        <iframe
          ref={mainIframeRef}
          src={mainEmbedSrc}
          title={reel.label}
          referrerPolicy="strict-origin-when-cross-origin"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          onLoad={() =>
            triggerAutoplayOnFrame(
              mainIframeRef.current,
              isMutedRef.current,
              targetVolumeRef.current,
              'spurs-highlight-main',
              playingRef.current
            )
          }
          className="w-full h-full border-0 pointer-events-none"
        />
      </div>
    );
  }

  return (
    <>
      {/* 1 OVERALL FULL-SCREEN TRANSPARENT BACKGROUND PLAYER + 4 SMALL FLOATING TRANSPARENT VIDEO WINDOWS */}
      <div className="fixed inset-0 z-[2] pointer-events-none overflow-hidden">
        {/* Overall Full-Bleed Transparent Highlight Player (hidden until playing + overscanned so zero YouTube logo appears) */}
        {playing && (
          <div className="absolute inset-0 overflow-hidden">
            <iframe
              ref={mainIframeRef}
              src={mainEmbedSrc}
              title={reel.label}
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              onLoad={() =>
                triggerAutoplayOnFrame(
                  mainIframeRef.current,
                  isMutedRef.current,
                  targetVolumeRef.current,
                  'spurs-highlight-main',
                  playingRef.current
                )
              }
              style={{
                width: 'max(118vw, 210vh)',
                height: 'max(118vh, 66.4vw)',
              }}
              className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 border-0 saturate-110 pointer-events-none transition-opacity duration-500 ${
                mainPlaying ? 'opacity-45' : 'opacity-0'
              }`}
            />
          </div>
        )}

        {/* Light Translucent Scrim + Fiesta Teal/Pink/Gold Accents (preserves transparency while keeping UI crisp) */}
        <div
          className={`absolute inset-0 ${
            theme === 'FIESTA_CLASSIC'
              ? 'bg-gradient-to-b from-[#041316]/35 via-[#071B1E]/20 to-[#04070A]/65'
              : 'bg-gradient-to-b from-[#05070A]/35 via-[#090C11]/20 to-[#040508]/65'
          }`}
        />
        {theme === 'FIESTA_CLASSIC' && (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(circle_at_18%_22%,rgba(0,178,169,0.24),transparent_44%),radial-gradient(circle_at_84%_26%,rgba(239,66,111,0.22),transparent_44%),radial-gradient(circle_at_50%_78%,rgba(255,205,0,0.18),transparent_48%)] mix-blend-screen"
          />
        )}

        {/* 4 Small Window Transparent Video Players (Clean Thumbnails Without Red YouTube Logo; Video Only Plays When Highlights Playing) */}
        <div className="absolute inset-0">
          {SPURS_HIGHLIGHT_REELS.map((miniReel, idx) => {
            const isActiveOverall = miniReel.id === reel.id;
            const isMiniLive = playing && Boolean(miniPlaying[miniReel.id]);
            return (
              <div
                key={miniReel.id}
                className={`absolute ${MINI_WINDOW_POSITIONS[idx % MINI_WINDOW_POSITIONS.length]} w-36 sm:w-44 aspect-video rounded-xl overflow-hidden border backdrop-blur-[2px] transition duration-500 ${
                  !playing
                    ? 'border-white/15 bg-black/20 opacity-35 shadow-[0_6px_18px_rgba(0,0,0,0.35)]'
                    : isActiveOverall
                    ? 'border-[#FFCD00]/75 bg-black/25 opacity-75 shadow-[0_0_20px_rgba(255,205,0,0.25)] scale-[1.03]'
                    : theme === 'FIESTA_CLASSIC'
                    ? 'border-[#00B2A9]/45 bg-[#041316]/25 opacity-55 shadow-[0_6px_18px_rgba(0,0,0,0.45)]'
                    : 'border-white/25 bg-black/25 opacity-55 shadow-[0_6px_18px_rgba(0,0,0,0.45)]'
                }`}
              >
                {/* Clean Poster Thumbnail (No YouTube Logo) Shown Smoothly Until Active Video Playback Starts */}
                <img
                  src={`https://i.ytimg.com/vi/${miniReel.videoId}/hqdefault.jpg`}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className={`absolute inset-0 w-full h-full object-cover scale-[1.18] pointer-events-none transition-opacity duration-500 ${
                    isMiniLive ? 'opacity-0' : playing ? 'opacity-80' : 'opacity-65'
                  }`}
                />
                {playing && (
                  <iframe
                    ref={el => {
                      miniIframeRefs.current[miniReel.id] = el;
                    }}
                    src={buildHighlightEmbedUrl(miniReel.videoId, true, true)}
                    title={miniReel.label}
                    referrerPolicy="strict-origin-when-cross-origin"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    onLoad={() =>
                      triggerAutoplayOnFrame(
                        miniIframeRefs.current[miniReel.id] ?? null,
                        true,
                        0,
                        `spurs-mini-${miniReel.id}`,
                        playingRef.current
                      )
                    }
                    className={`w-full h-full scale-[1.38] border-0 pointer-events-none transition-opacity duration-500 ${
                      isMiniLive ? 'opacity-80' : 'opacity-0'
                    }`}
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20 pointer-events-none" />
                <div className="absolute bottom-1 left-1.5 right-1.5 flex items-center justify-between gap-1 pointer-events-none">
                  <span className="text-[8px] font-black uppercase tracking-wider text-white/95 truncate drop-shadow">
                    {miniReel.shortLabel}
                  </span>
                  {playing && isActiveOverall && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FFCD00] animate-pulse flex-shrink-0" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive Bottom Reel Switcher, Play/Pause & Commentary Mute Toggle */}
      <div
        onClick={e => e.stopPropagation()}
        className={`pointer-events-auto fixed inset-x-4 max-w-lg mx-auto flex items-center justify-between gap-1.5 rounded-2xl bg-black/75 border ${
          theme === 'FIESTA_CLASSIC' ? 'border-[#00B2A9]/45' : 'border-white/15'
        } px-2.5 py-1.5 backdrop-blur-md shadow-[0_8px_28px_rgba(0,0,0,0.65)] ${switcherPositionClass}`}
      >
        <div className="flex gap-1 overflow-x-auto no-scrollbar">
          {SPURS_HIGHLIGHT_REELS.map(r => (
            <button
              key={r.id}
              type="button"
              onClick={() => onSelectReel(r.id)}
              className={`px-2.5 py-1 rounded-full text-[8px] font-black uppercase whitespace-nowrap border transition ${
                r.id === reel.id
                  ? 'bg-[#FFCD00] text-black border-[#FFCD00]'
                  : 'bg-white/5 text-white/75 border-white/10 hover:bg-white/10'
              }`}
            >
              {r.shortLabel}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 flex-shrink-0">
          {onTogglePlay && (
            <button
              type="button"
              onClick={onTogglePlay}
              className={`w-7 h-7 rounded-full border transition inline-flex items-center justify-center ${
                playing
                  ? 'bg-[#00B2A9]/30 border-[#00B2A9] text-[#5EEAD4] shadow-[0_0_10px_rgba(0,178,169,0.45)] hover:bg-[#00B2A9] hover:text-black'
                  : 'bg-white/10 border-white/20 text-[#A1A1AA] hover:bg-[#FFCD00] hover:text-black hover:border-[#FFCD00]'
              }`}
              title={playing ? 'Video Player Active • Click Icon to Pause' : 'Video Player Paused • Click Icon to Play'}
              aria-label={playing ? 'Pause Video Highlights' : 'Play Video Highlights'}
            >
              <Film size={13} />
            </button>
          )}

          <button
            type="button"
            onClick={handleToggleMute}
            className={`px-2 py-1 rounded-lg transition inline-flex items-center gap-1 text-[8px] font-black uppercase ${
              isMuted || !playing
                ? 'bg-white/10 text-[#A1A1AA] hover:bg-white/20 hover:text-white'
                : 'bg-[#FFCD00]/20 border border-[#FFCD00]/60 text-[#FFCD00] hover:bg-[#FFCD00] hover:text-black'
            }`}
            title={isMuted || !playing ? 'Play & Unmute Video Highlights' : 'Mute Highlights Commentary'}
            aria-label={isMuted || !playing ? 'Play & Unmute Video Highlights' : 'Mute Highlights Commentary'}
          >
            {isMuted || !playing ? <VolumeX size={12} /> : <Volume2 size={12} />}
            <span>{isMuted || !playing ? 'Muted' : 'Mix'}</span>
          </button>
        </div>
      </div>
    </>
  );
}
