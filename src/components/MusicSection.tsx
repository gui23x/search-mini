import React, { DragEvent, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  ChevronDown,
  ChevronUp,
  Check,
  Eye,
  EyeOff,
  ExternalLink,
  Music2,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Scissors,
  Shuffle,
  SkipBack,
  SkipForward,
  Trash2,
  X,
} from "lucide-react";
import { MusicChapter, MusicTrack, MusicTrackSegment, MusicVisualizationMode } from "../types";
import { MusicVisualization } from "./MusicVisualization";

interface MusicSectionProps {
  tc: any;
  tracks: MusicTrack[];
  setTracks: React.Dispatch<React.SetStateAction<MusicTrack[]>>;
  musicInputError: string;
  musicBackgroundEnabled: boolean;
  musicVisualizationMode: MusicVisualizationMode;
  isMusicSessionActive: boolean;
  onOpenMusicSession: () => void;
}

interface YouTubePlayer {
  cueVideoById: (videoId: string, startSeconds?: number) => void;
  destroy: () => void;
  loadVideoById: (videoId: string, startSeconds?: number) => void;
  pauseVideo: () => void;
  playVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  getVideoData: () => { title: string };
  getCurrentTime: () => number;
  getDuration: () => number;
}

interface YouTubeApi {
  Player: new (
    element: HTMLElement,
    options: {
      videoId?: string;
      playerVars: Record<string, number | string>;
      events: {
        onReady: (event: { target: YouTubePlayer }) => void;
        onStateChange: (event: { data: number; target: YouTubePlayer }) => void;
        onError: (event: { data: number }) => void;
      };
    },
  ) => YouTubePlayer;
  PlayerState: { ENDED: number; PLAYING: number; PAUSED: number };
}

declare global {
  interface Window {
    YT?: YouTubeApi;
    onYouTubeIframeAPIReady?: () => void;
  }
}

type RepeatMode = "off" | "all" | "one";

const formatTime = (seconds: number) => {
  const totalSeconds = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const remainingSeconds = totalSeconds % 60;
  const paddedMinutes = hours > 0 ? String(minutes).padStart(2, "0") : String(minutes);
  const time = `${paddedMinutes}:${String(remainingSeconds).padStart(2, "0")}`;
  return hours > 0 ? `${hours}:${time}` : time;
};

const parseChapterDescription = (description: string): MusicChapter[] => {
  const chapters = description.split(/\r?\n/).flatMap((line): MusicChapter[] => {
    const match = line.match(/^\s*(?:[-*•]\s*)?((?:\d{1,2}:)?\d{1,2}:\d{2})\s*(?:[-–—|]\s*)?(.+?)\s*$/);
    if (!match) return [];

    const parts = match[1].split(":").map(Number);
    const [hours, minutes, seconds] =
      parts.length === 3 ? parts : [0, parts[0], parts[1]];
    if (seconds >= 60 || (parts.length === 3 && minutes >= 60)) return [];

    const time = hours * 3600 + minutes * 60 + seconds;
    return [{ title: match[2].trim(), time }];
  });
  const uniqueChapters = new Map<number, MusicChapter>();
  chapters.forEach((chapter) => {
    if (!uniqueChapters.has(chapter.time)) uniqueChapters.set(chapter.time, chapter);
  });
  return [...uniqueChapters.values()].sort((first, second) => first.time - second.time);
};

let youtubeApiPromise: Promise<YouTubeApi> | undefined;

const loadYouTubeApi = () => {
  if (window.YT) return Promise.resolve(window.YT);
  if (youtubeApiPromise) return youtubeApiPromise;

  youtubeApiPromise = new Promise<YouTubeApi>((resolve, reject) => {
    const previousCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previousCallback?.();
      if (window.YT) resolve(window.YT);
      else reject(new Error("A API do player do YouTube não foi inicializada."));
    };

    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    script.onerror = () => {
      youtubeApiPromise = undefined;
      reject(new Error("Não foi possível carregar o player do YouTube."));
    };
    document.head.appendChild(script);
  });

  return youtubeApiPromise;
};

const MusicTrackCard: React.FC<{
  track: MusicTrack;
  active: boolean;
  tc: any;
  isShuffleOn: boolean;
  selectionMode: boolean;
  isSelected: boolean;
  isDropTarget: boolean;
  onSelect: () => void;
  onToggleSelection: () => void;
  onMove: (direction: -1 | 1) => void;
  onDragStart: (event: DragEvent<HTMLDivElement>) => void;
  onDragEnd: () => void;
  onDragOver: (event: DragEvent<HTMLDivElement>) => void;
  onDrop: (event: DragEvent<HTMLDivElement>) => void;
}> = ({ track, active, tc, isShuffleOn, selectionMode, isSelected, isDropTarget, onSelect, onToggleSelection, onMove, onDragStart, onDragEnd, onDragOver, onDrop }) => (
  <div
    draggable={!isShuffleOn && !selectionMode}
    onDragStart={onDragStart}
    onDragEnd={onDragEnd}
    onDragOver={onDragOver}
    onDrop={onDrop}
    className={`group flex cursor-grab items-center gap-3 rounded-xl border p-2 transition-all active:cursor-grabbing ${active ? `${tc.channelCardSelectedBg} ${tc.channelCardSelectedBorder}` : `${tc.videoCardBg} ${tc.videoCardBorder}`} ${isShuffleOn || selectionMode ? "cursor-default" : ""} ${isDropTarget ? "ring-2 ring-blue-400/70" : ""}`}
  >
    {selectionMode && (
      <input
        type="checkbox"
        checked={isSelected}
        onChange={onToggleSelection}
        onClick={(event) => event.stopPropagation()}
        aria-label={`Selecionar ${track.title} para exclusão`}
        className="h-4 w-4 flex-shrink-0 accent-red-500"
      />
    )}
    <button
      type="button"
      onClick={selectionMode ? onToggleSelection : onSelect}
      disabled={selectionMode}
      className="flex min-w-0 flex-1 items-center gap-3 text-left"
      aria-current={active ? "true" : undefined}
      aria-pressed={selectionMode ? isSelected : undefined}
    >
      <span className="relative h-14 w-20 flex-shrink-0 overflow-hidden rounded-lg">
        <img
          src={`https://i.ytimg.com/vi/${track.videoId}/mqdefault.jpg`}
          alt=""
          className="h-full w-full object-cover"
          referrerPolicy="no-referrer"
        />
        {track.coverHue !== undefined && (
          <span
            aria-hidden="true"
            className="absolute inset-0"
            style={{ backgroundColor: `hsla(${track.coverHue}, 80%, 55%, 0.38)` }}
          />
        )}
      </span>
      <span className="min-w-0">
        <span className={`block truncate text-sm font-semibold ${tc.text}`}>
          {track.title}
        </span>
        <span className={`mt-1 block text-xs ${tc.videoMetaText}`}>
          YouTube
        </span>
      </span>
    </button>
    <div className="flex flex-col">
      <button
        type="button"
        onClick={() => onMove(-1)}
        disabled={isShuffleOn || selectionMode}
        aria-label={`Mover ${track.title} para cima`}
        className={`rounded p-1 disabled:opacity-30 ${tc.buttonText} ${tc.buttonHoverBg}`}
      >
        <ChevronUp className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={() => onMove(1)}
        disabled={isShuffleOn || selectionMode}
        aria-label={`Mover ${track.title} para baixo`}
        className={`rounded p-1 disabled:opacity-30 ${tc.buttonText} ${tc.buttonHoverBg}`}
      >
        <ChevronDown className="h-3.5 w-3.5" />
      </button>
    </div>
  </div>
);

export const MusicSection: React.FC<MusicSectionProps> = ({
  tc,
  tracks,
  setTracks,
  musicInputError,
  musicBackgroundEnabled,
  musicVisualizationMode,
  isMusicSessionActive,
  onOpenMusicSession,
}) => {
  const [currentTrackId, setCurrentTrackId] = useState<string | null>(
    () => {
      const savedTrackId = localStorage.getItem("currentMusicTrackId");
      return tracks.some((track) => track.id === savedTrackId)
        ? savedTrackId
        : tracks[0]?.id ?? null;
    },
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>("off");
  const [isShuffleOn, setIsShuffleOn] = useState(false);
  const [isPlaylistVisible, setIsPlaylistVisible] = useState(
    () => localStorage.getItem("musicPlaylistVisible") !== "false",
  );
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedTrackIds, setSelectedTrackIds] = useState<string[]>([]);
  const [isDeleteConfirmationOpen, setIsDeleteConfirmationOpen] = useState(false);
  const [playerMessage, setPlayerMessage] = useState("");
  const [playerReady, setPlayerReady] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentSegmentIndex, setCurrentSegmentIndex] = useState(0);
  const [isChapterEditorOpen, setIsChapterEditorOpen] = useState(false);
  const [chapterDescription, setChapterDescription] = useState("");
  const [chapterError, setChapterError] = useState("");
  const [selectedChapterTimes, setSelectedChapterTimes] = useState<number[]>([]);
  const playerHostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YouTubePlayer | null>(null);
  const chaptersScrollRef = useRef<HTMLDivElement>(null);
  const activeChapterRef = useRef<HTMLButtonElement>(null);
  const activeSegmentIndexRef = useRef(0);
  const draggedTrackIdRef = useRef<string | null>(null);
  const [dropTargetTrackId, setDropTargetTrackId] = useState<string | null>(null);
  const latestStateRef = useRef({
    tracks,
    currentTrackId,
    repeatMode,
    isShuffleOn,
    isPlaying,
  });

  const currentTrack = useMemo(
    () => tracks.find((track) => track.id === currentTrackId) ?? null,
    [tracks, currentTrackId],
  );
  const cutSegments = currentTrack?.cutSegments;

  latestStateRef.current = {
    tracks,
    currentTrackId,
    repeatMode,
    isShuffleOn,
    isPlaying,
  };

  const advanceAfterTrackEnd = (target: YouTubePlayer, endedTrackId: string) => {
    const { tracks: savedTracks, currentTrackId: selectedId, repeatMode: mode, isShuffleOn: shuffle } =
      latestStateRef.current;
    if (selectedId !== endedTrackId) return;

    const selectedIndex = savedTracks.findIndex((track) => track.id === selectedId);
    const endedTrack = savedTracks[selectedIndex];
    if (mode === "one" && endedTrack) {
      activeSegmentIndexRef.current = 0;
      setCurrentSegmentIndex(0);
      target.seekTo(endedTrack.cutSegments?.[0]?.time ?? 0, true);
      target.playVideo();
      return;
    }
    if (selectedIndex < 0 || savedTracks.length < 2) {
      target.pauseVideo();
      setIsPlaying(false);
      return;
    }

    let nextIndex = selectedIndex + 1;
    if (shuffle) {
      const choices = savedTracks
        .map((_, index) => index)
        .filter((index) => index !== selectedIndex);
      nextIndex = choices[Math.floor(Math.random() * choices.length)];
    } else if (nextIndex >= savedTracks.length) {
      if (mode !== "all") {
        target.pauseVideo();
        setIsPlaying(false);
        return;
      }
      nextIndex = 0;
    }

    activeSegmentIndexRef.current = 0;
    setCurrentSegmentIndex(0);
    setCurrentTrackId(savedTracks[nextIndex].id);
    setIsPlaying(true);
  };

  useEffect(() => {
    let cancelled = false;
    let createdPlayer: YouTubePlayer | null = null;

    loadYouTubeApi()
      .then((youtube) => {
        if (cancelled || !playerHostRef.current) return;
        createdPlayer = new youtube.Player(playerHostRef.current, {
          playerVars: {
            autoplay: 0,
            controls: 0,
            enablejsapi: 1,
            origin: window.location.origin,
            playsinline: 1,
            rel: 0,
          },
          events: {
            onReady: ({ target }) => {
              playerRef.current = target;
              setPlayerReady(true);
              const { tracks: savedTracks, currentTrackId: selectedId, isPlaying: shouldPlay } =
                latestStateRef.current;
              const selectedTrack = savedTracks.find((track) => track.id === selectedId);
              if (!selectedTrack) return;
              const startTime = selectedTrack.cutSegments?.[0]?.time ?? 0;
              if (shouldPlay) target.loadVideoById(selectedTrack.videoId, startTime);
              else target.cueVideoById(selectedTrack.videoId, startTime);
            },
            onStateChange: ({ data, target }) => {
              if (!window.YT) return;
              if (data === window.YT.PlayerState.PLAYING) {
                setIsPlaying(true);
                setPlayerMessage("");
                const title = target.getVideoData().title;
                const playingId = latestStateRef.current.currentTrackId;
                const playingTrack = latestStateRef.current.tracks.find((track) => track.id === playingId);
                if (title && playingId && !playingTrack?.cutSegments) {
                  setTracks((previousTracks) => {
                    if (previousTracks.find((track) => track.id === playingId)?.title === title) {
                      return previousTracks;
                    }
                    return previousTracks.map((track) =>
                      track.id === playingId ? { ...track, title } : track,
                    );
                  });
                }
              } else if (data === window.YT.PlayerState.PAUSED) {
                setIsPlaying(false);
              } else if (data === window.YT.PlayerState.ENDED) {
                const selectedId = latestStateRef.current.currentTrackId;
                if (selectedId) advanceAfterTrackEnd(target, selectedId);
              }
            },
            onError: ({ data }) => {
              const message =
                data === 101 || data === 150
                  ? "Este vídeo não permite reprodução incorporada."
                  : "O YouTube não conseguiu reproduzir esta faixa.";
              setPlayerMessage(message);
              setIsPlaying(false);
            },
          },
        });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        console.error("Falha ao iniciar o player de música.", error);
        setPlayerMessage(
          error instanceof Error ? error.message : "Não foi possível iniciar o player do YouTube.",
        );
      });

    return () => {
      cancelled = true;
      setPlayerReady(false);
      playerRef.current = null;
      createdPlayer?.destroy();
    };
  }, [setTracks]);

  useEffect(() => {
    if (!playerReady || !playerRef.current) return;
    const updateProgress = () => {
      const player = playerRef.current;
      if (!player) return;
      const videoDuration = player.getDuration();
      const videoTime = player.getCurrentTime();
      if (Number.isFinite(videoDuration)) setDuration(videoDuration);
      if (Number.isFinite(videoTime)) setCurrentTime(videoTime);

      const activeTrack = latestStateRef.current.tracks.find(
        (track) => track.id === latestStateRef.current.currentTrackId,
      );
      const segments = activeTrack?.cutSegments;
      const segmentIndex = activeSegmentIndexRef.current;
      const segment = segments?.[segmentIndex];
      if (!segment || !Number.isFinite(videoTime)) return;
      const segmentEnd = segment.end ?? segments?.[segmentIndex + 1]?.time ?? videoDuration;
      if (segmentEnd <= segment.time || videoTime < segmentEnd - 0.15) return;

      const nextSegment = segments?.[segmentIndex + 1];
      if (nextSegment) {
        activeSegmentIndexRef.current = segmentIndex + 1;
        setCurrentSegmentIndex(segmentIndex + 1);
        player.seekTo(nextSegment.time, true);
      } else if (segmentEnd < videoDuration - 0.3 && activeTrack) {
        advanceAfterTrackEnd(player, activeTrack.id);
      }
    };
    updateProgress();
    const intervalId = window.setInterval(updateProgress, isPlaying ? 500 : 1500);
    return () => window.clearInterval(intervalId);
  }, [playerReady, isPlaying, currentTrack?.id]);

  useEffect(() => {
    if (!tracks.some((track) => track.id === currentTrackId)) {
      setCurrentTrackId(tracks[0]?.id ?? null);
      setIsPlaying(false);
    }
    setSelectedTrackIds((selectedIds) =>
      selectedIds.filter((id) => tracks.some((track) => track.id === id)),
    );
  }, [currentTrackId, tracks]);

  useEffect(() => {
    setSelectedChapterTimes([]);
  }, [currentTrackId]);

  useEffect(() => {
    if (currentTrackId) localStorage.setItem("currentMusicTrackId", currentTrackId);
    else localStorage.removeItem("currentMusicTrackId");
  }, [currentTrackId]);

  useEffect(() => {
    localStorage.setItem("musicPlaylistVisible", String(isPlaylistVisible));
  }, [isPlaylistVisible]);

  useEffect(() => {
    if (!playerRef.current || !currentTrack) return;
    setCurrentTime(0);
    setDuration(0);
    activeSegmentIndexRef.current = 0;
    setCurrentSegmentIndex(0);
    const startTime = currentTrack.cutSegments?.[0]?.time ?? 0;
    if (isPlaying) playerRef.current.loadVideoById(currentTrack.videoId, startTime);
    else playerRef.current.cueVideoById(currentTrack.videoId, startTime);
  }, [currentTrack?.id]);

  const selectTrack = (track: MusicTrack) => {
    activeSegmentIndexRef.current = 0;
    setCurrentSegmentIndex(0);
    if (track.id === currentTrackId) {
      playerRef.current?.loadVideoById(track.videoId, track.cutSegments?.[0]?.time ?? 0);
    }
    setCurrentTrackId(track.id);
    setIsPlaying(true);
    setPlayerMessage("");
  };

  const handleTogglePlay = () => {
    if (!currentTrack && tracks[0]) {
      selectTrack(tracks[0]);
      return;
    }
    if (isPlaying) playerRef.current?.pauseVideo();
    else if (currentTrack) playerRef.current?.playVideo();
    setIsPlaying((playing) => !playing);
  };

  const saveChapters = () => {
    if (!currentTrack) return;
    const chapters = parseChapterDescription(chapterDescription);
    if (chapters.length === 0) {
      setChapterError("Não encontrei capítulos. Cole linhas com horário e nome, como 0:00 Introdução.");
      return;
    }
    setTracks((previousTracks) =>
      previousTracks.map((track) =>
        track.id === currentTrack.id ? { ...track, chapters } : track,
      ),
    );
    setChapterError("");
    setIsChapterEditorOpen(false);
  };

  const seekTo = (seconds: number) => {
    playerRef.current?.seekTo(seconds, true);
    setCurrentTime(seconds);
  };

  const activeChapter = currentTrack?.chapters?.reduce<MusicChapter | null>(
    (active, chapter) => chapter.time <= currentTime ? chapter : active,
    null,
  );
  const chapters = currentTrack?.chapters ?? [];
  const selectedChapters = chapters.filter((chapter) =>
    selectedChapterTimes.includes(chapter.time),
  );
  const cutDuration = cutSegments?.reduce((total, segment, index) => {
    const end = segment.end ?? cutSegments[index + 1]?.time ?? duration;
    return total + Math.max(0, end - segment.time);
  }, 0);
  const playbackDuration = cutSegments ? cutDuration ?? 0 : duration;
  const playbackPosition = cutSegments
    ? cutSegments.slice(0, currentSegmentIndex).reduce((total, segment, index) => {
      const end = segment.end ?? cutSegments[index + 1]?.time ?? duration;
      return total + Math.max(0, end - segment.time);
    }, 0) + Math.max(0, currentTime - (cutSegments[currentSegmentIndex]?.time ?? 0))
    : currentTime;
  const seekToPlaybackPosition = (seconds: number) => {
    if (!cutSegments) {
      seekTo(seconds);
      return;
    }
    let remaining = seconds;
    for (let index = 0; index < cutSegments.length; index += 1) {
      const segment = cutSegments[index];
      const end = segment.end ?? cutSegments[index + 1]?.time ?? duration;
      const segmentDuration = Math.max(0, end - segment.time);
      if (remaining <= segmentDuration || index === cutSegments.length - 1) {
        activeSegmentIndexRef.current = index;
        setCurrentSegmentIndex(index);
        seekTo(segment.time + Math.min(remaining, segmentDuration));
        return;
      }
      remaining -= segmentDuration;
    }
  };

  const createMusicCut = () => {
    if (!currentTrack || selectedChapters.length === 0) return;
    const cutTrackSegments: MusicTrackSegment[] = selectedChapters.map((chapter) => {
      const chapterIndex = chapters.findIndex((item) => item.time === chapter.time);
      const end = chapters[chapterIndex + 1]?.time ?? (duration > chapter.time ? duration : undefined);
      return { title: chapter.title, time: chapter.time, end };
    });
    const cutTrack: MusicTrack = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      videoId: currentTrack.videoId,
      title: selectedChapters.length === 1
        ? `Corte: ${selectedChapters[0].title}`
        : `Corte: ${selectedChapters.map((chapter) => chapter.title).join(" + ")}`,
      url: currentTrack.url,
      cutSegments: cutTrackSegments,
      coverHue: Math.floor(Math.random() * 360),
    };
    setTracks((previousTracks) => [...previousTracks, cutTrack]);
    setSelectedChapterTimes([]);
    setIsPlaylistVisible(true);
  };

  useEffect(() => {
    const scrollContainer = chaptersScrollRef.current;
    const activeChapterElement = activeChapterRef.current;
    if (!scrollContainer || !activeChapterElement) return;

    const containerBounds = scrollContainer.getBoundingClientRect();
    const chapterBounds = activeChapterElement.getBoundingClientRect();
    if (chapterBounds.left < containerBounds.left || chapterBounds.right > containerBounds.right) {
      scrollContainer.scrollTo({
        left:
          scrollContainer.scrollLeft +
          chapterBounds.left -
          containerBounds.left -
          (scrollContainer.clientWidth - chapterBounds.width) / 2,
        behavior: "smooth",
      });
    }
  }, [activeChapter?.time, currentTrack?.id]);

  const chapterTimelineStyle: React.CSSProperties = {
    gridTemplateColumns: chapters.map((chapter, index) => {
      const nextChapter = chapters[index + 1];
      const segmentLength = Math.max(
        1,
        (nextChapter?.time ?? Math.max(duration, chapter.time + 60)) - chapter.time,
      );
      return `minmax(12rem, ${segmentLength}fr)`;
    }).join(" "),
    minWidth: `max(100%, ${chapters.length * 12}rem)`,
  };

  const moveTrack = (direction: -1 | 1) => {
    if (tracks.length === 0) return;
    const currentIndex = tracks.findIndex((track) => track.id === currentTrackId);
    if (isShuffleOn && tracks.length > 1) {
      const choices = tracks.filter((track) => track.id !== currentTrackId);
      selectTrack(choices[Math.floor(Math.random() * choices.length)]);
      return;
    }
    const nextIndex =
      currentIndex < 0
        ? 0
        : (currentIndex + direction + tracks.length) % tracks.length;
    selectTrack(tracks[nextIndex]);
  };

  const reorderTrack = (sourceId: string, targetId: string) => {
    if (isShuffleOn || sourceId === targetId) return;
    setTracks((previousTracks) => {
      const sourceIndex = previousTracks.findIndex((track) => track.id === sourceId);
      const targetIndex = previousTracks.findIndex((track) => track.id === targetId);
      if (sourceIndex < 0 || targetIndex < 0) return previousTracks;
      const reordered = [...previousTracks];
      const [movedTrack] = reordered.splice(sourceIndex, 1);
      reordered.splice(targetIndex, 0, movedTrack);
      return reordered;
    });
  };

  const confirmDeleteSelected = () => {
    const deletedCurrentTrack = selectedTrackIds.includes(currentTrackId ?? "");
    setTracks((previousTracks) =>
      previousTracks.filter((track) => !selectedTrackIds.includes(track.id)),
    );
    if (deletedCurrentTrack) {
      const nextTrack = tracks.find((track) => !selectedTrackIds.includes(track.id));
      setCurrentTrackId(nextTrack?.id ?? null);
      setIsPlaying(false);
      playerRef.current?.pauseVideo();
    }
    setSelectedTrackIds([]);
    setIsDeleteConfirmationOpen(false);
    setIsSelectionMode(false);
  };

  const repeatLabel =
    repeatMode === "off"
      ? "Repetição desativada"
      : repeatMode === "all"
        ? "Repetir playlist"
        : "Repetir faixa";

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`mt-4 w-full max-w-4xl ${isMusicSessionActive && musicBackgroundEnabled ? "pb-24" : ""} ${isMusicSessionActive ? "" : "hidden"}`}
    >
      <div
        className={`relative isolate mx-auto w-full max-w-4xl overflow-hidden rounded-3xl border p-4 sm:p-7 ${tc.settingsPanelBg} ${tc.settingsPanelBorder}`}
      >
        <div className="grid gap-6 md:grid-cols-[0.85fr_1.15fr] md:items-center md:gap-8">
          <div className="flex flex-col items-center text-center md:items-start md:text-left">
            <p className={`mb-3 text-[10px] font-bold uppercase tracking-[0.22em] ${tc.settingsLabelText}`}>
              Tocando agora
            </p>
            <h2 className={`break-words text-2xl font-bold sm:text-3xl ${tc.text}`}>
              {currentTrack?.title ?? "Sua próxima trilha"}
            </h2>
            <p className={`mt-2 text-sm ${tc.videoMetaText}`}>
              {currentTrack ? "YouTube" : "Adicione uma URL do YouTube à playlist"}
            </p>

            <div className="mt-6 flex w-full flex-wrap items-center justify-center gap-1.5 sm:gap-3 md:mt-8 md:justify-start">
              <button
                type="button"
                onClick={() => moveTrack(-1)}
                disabled={tracks.length === 0}
                aria-label="Faixa anterior"
                className={`rounded-full p-2.5 transition-colors disabled:cursor-not-allowed disabled:opacity-30 ${tc.buttonText} ${tc.buttonHoverBg}`}
              >
                <SkipBack className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={handleTogglePlay}
                disabled={tracks.length === 0}
                aria-label={isPlaying ? "Pausar música" : "Reproduzir música"}
                className={`flex h-12 w-12 items-center justify-center rounded-full transition-transform hover:scale-105 disabled:cursor-not-allowed disabled:opacity-40 ${tc.text} ${tc.settingsButtonBg} ${tc.settingsButtonHoverBg}`}
              >
                {isPlaying ? <Pause className="h-5 w-5 fill-current" /> : <Play className="h-5 w-5 fill-current" />}
              </button>
              <button
                type="button"
                onClick={() => moveTrack(1)}
                disabled={tracks.length === 0}
                aria-label="Próxima faixa"
                className={`rounded-full p-2.5 transition-colors disabled:cursor-not-allowed disabled:opacity-30 ${tc.buttonText} ${tc.buttonHoverBg}`}
              >
                <SkipForward className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setRepeatMode((mode) =>
                    mode === "off" ? "all" : mode === "all" ? "one" : "off",
                  )
                }
                title={repeatLabel}
                aria-label={repeatLabel}
                aria-pressed={repeatMode !== "off"}
                className={`rounded-full p-2.5 transition-colors ${repeatMode !== "off" ? tc.text : tc.buttonText} ${tc.buttonHoverBg}`}
              >
                {repeatMode === "one" ? (
                  <Repeat1 className="h-4 w-4" />
                ) : (
                  <Repeat className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setIsShuffleOn((shuffle) => !shuffle)}
                title={isShuffleOn ? "Desativar aleatório" : "Ativar aleatório"}
                aria-label={isShuffleOn ? "Desativar aleatório" : "Ativar aleatório"}
                aria-pressed={isShuffleOn}
                className={`rounded-full p-2.5 transition-colors ${isShuffleOn ? tc.text : tc.buttonText} ${tc.buttonHoverBg}`}
              >
                <Shuffle className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className={`relative mx-auto aspect-video w-full max-w-xl overflow-hidden rounded-2xl ${tc.videoCardBg} md:max-w-none`}>
            {currentTrack ? (
              <>
                <img
                  src={`https://i.ytimg.com/vi/${currentTrack.videoId}/hqdefault.jpg`}
                  alt={`Capa de ${currentTrack.title}`}
                  className="absolute inset-0 h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                />
                {currentTrack.coverHue !== undefined && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{ backgroundColor: `hsla(${currentTrack.coverHue}, 80%, 55%, 0.38)` }}
                  />
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                <a
                  href={`https://www.youtube.com/watch?v=${currentTrack.videoId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Abrir ${currentTrack.title} no YouTube`}
                  title="Abrir no YouTube"
                  className="absolute right-3 top-3 z-10 rounded-full bg-black/55 p-2 text-white transition-colors hover:bg-black/75 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white sm:right-4 sm:top-4"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
                <div className="absolute bottom-3 left-3 flex max-w-[calc(100%-1.5rem)] items-center gap-2 text-left text-white sm:bottom-4 sm:left-4">
                  <Music2 className="h-4 w-4" />
                  <span className="max-w-[30ch] truncate text-sm font-medium">{currentTrack.title}</span>
                </div>
              </>
            ) : (
              <div className={`flex h-full flex-col items-center justify-center gap-3 ${tc.videoMetaText}`}>
                <Music2 className="h-10 w-10 opacity-50" />
                <span className="text-sm">Sua playlist começa aqui</span>
              </div>
            )}
            <div
              ref={playerHostRef}
              aria-hidden="true"
              className="pointer-events-none invisible absolute left-0 top-0 h-[200px] w-[200px] max-w-none opacity-0"
            />
          </div>
        </div>
        {currentTrack && (
          <div className="mt-6 border-t border-current/10 pt-5">
            <div className="flex items-center gap-3">
              <span className={`w-11 text-right text-xs tabular-nums ${tc.videoMetaText}`}>
                {formatTime(playbackPosition)}
              </span>
              <input
                type="range"
                min={0}
                max={playbackDuration}
                step={1}
                value={Math.min(playbackPosition, playbackDuration || playbackPosition)}
                onChange={(event) => seekToPlaybackPosition(Number(event.target.value))}
                disabled={!playerReady || playbackDuration <= 0}
                aria-label="Progresso da música"
                aria-valuetext={`${formatTime(playbackPosition)} de ${formatTime(playbackDuration)}`}
                className={`h-1.5 min-w-0 flex-1 cursor-pointer accent-current disabled:cursor-not-allowed disabled:opacity-40 ${tc.text}`}
              />
              <span className={`w-11 text-xs tabular-nums ${tc.videoMetaText}`}>
                {formatTime(playbackDuration)}
              </span>
            </div>
            {chapters.length > 0 && (
              <div className="mt-4">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <p className={`text-xs font-semibold ${tc.videoMetaText}`}>
                    {activeChapter?.title ?? "Capítulos"}
                  </p>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setChapterDescription(chapters.map(
                          (chapter) => `${formatTime(chapter.time)} ${chapter.title}`,
                        ).join("\n"));
                        setChapterError("");
                        setIsChapterEditorOpen(true);
                      }}
                      className={`rounded-md px-2 py-1 text-xs ${tc.buttonText} ${tc.buttonHoverBg}`}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTracks((previousTracks) =>
                          previousTracks.map((track) =>
                            track.id === currentTrack.id ? { ...track, chapters: [] } : track,
                          ),
                        );
                        setIsChapterEditorOpen(false);
                        setChapterDescription("");
                        setChapterError("");
                      }}
                      aria-label="Limpar todos os capítulos"
                      title="Limpar todos os capítulos"
                      className={`rounded-md p-1.5 text-red-500 transition-colors hover:bg-red-500/10`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <div
                  ref={chaptersScrollRef}
                  className="music-chapters-scroll-area overflow-x-auto overflow-y-hidden pb-2"
                  role="group"
                  aria-label="Capítulos do áudio. Role horizontalmente para ver todos."
                >
                  <div className="grid h-20 gap-2" style={chapterTimelineStyle}>
                    {chapters.map((chapter) => (
                    <div key={`${chapter.time}-${chapter.title}`} className="relative min-w-0">
                    <button
                      ref={activeChapter?.time === chapter.time ? activeChapterRef : undefined}
                      type="button"
                      onClick={() => seekTo(chapter.time)}
                      aria-current={activeChapter?.time === chapter.time ? "true" : undefined}
                      title={`${formatTime(chapter.time)} — ${chapter.title}`}
                      aria-label={`Pular para ${chapter.title}, em ${formatTime(chapter.time)}`}
                      className={`flex h-full w-full min-w-0 flex-col justify-center overflow-hidden rounded-xl border px-4 pr-10 text-left text-sm transition-colors ${selectedChapterTimes.includes(chapter.time) ? `bg-black/10 ${tc.channelCardSelectedBorder} ${tc.text}` : activeChapter?.time === chapter.time ? `bg-black/10 ${tc.channelCardSelectedBorder} ${tc.text}` : `${tc.videoCardBg} ${tc.videoCardBorder} ${tc.buttonText} ${tc.buttonHoverBg}`}`}
                    >
                      <span className="truncate text-xs opacity-60">{formatTime(chapter.time)}</span>
                      <span className="line-clamp-2 font-medium">{chapter.title}</span>
                    </button>
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={selectedChapterTimes.includes(chapter.time)}
                      onClick={() => setSelectedChapterTimes((selectedTimes) =>
                        selectedTimes.includes(chapter.time)
                          ? selectedTimes.filter((time) => time !== chapter.time)
                          : [...selectedTimes, chapter.time],
                      )}
                      aria-label={`Incluir ${chapter.title} no corte`}
                      title="Selecionar para o corte"
                      className={`absolute right-2 top-2 z-10 flex h-5 w-5 items-center justify-center rounded-md border shadow-sm transition-colors hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current/40 focus-visible:ring-offset-2 ${selectedChapterTimes.includes(chapter.time) ? `${tc.checkboxCheckedBg} ${tc.checkboxCheckedBorder} ${tc.checkboxCheckText}` : `${tc.checkboxBg} ${tc.checkboxBorder}`}`}
                    >
                      {selectedChapterTimes.includes(chapter.time) && <Check aria-hidden="true" className="h-3.5 w-3.5" />}
                    </button>
                    </div>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={createMusicCut}
                  disabled={selectedChapters.length === 0}
                  className={`mt-2 inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${tc.text} ${tc.settingsButtonBg} ${tc.settingsButtonHoverBg}`}
                >
                  <Scissors className="h-3.5 w-3.5" />
                  Criar corte{selectedChapters.length > 0 ? ` (${selectedChapters.length})` : ""}
                </button>
              </div>
            )}
            {(!currentTrack.chapters || currentTrack.chapters.length === 0) && (
              <button
                type="button"
                onClick={() => {
                  setChapterDescription("");
                  setChapterError("");
                  setIsChapterEditorOpen(true);
                }}
                className={`mt-3 rounded-lg px-2 py-1 text-xs ${tc.buttonText} ${tc.buttonHoverBg}`}
              >
                Adicionar capítulos da descrição
              </button>
            )}
            {isChapterEditorOpen && (
              <div className="mt-3 space-y-2">
                <label htmlFor="music-chapter-description" className={`block text-xs ${tc.videoMetaText}`}>
                  Cole aqui a descrição do YouTube ou as linhas dos capítulos:
                </label>
                <textarea
                  id="music-chapter-description"
                  value={chapterDescription}
                  onChange={(event) => setChapterDescription(event.target.value)}
                  rows={5}
                  placeholder={"0:00 Introdução\n1:24 Primeira música\n4:10 Segunda música"}
                  className={`w-full resize-y rounded-xl border bg-transparent p-3 text-sm outline-none focus:ring-2 focus:ring-current/30 ${tc.videoCardBorder} ${tc.text}`}
                />
                {chapterError && <p role="alert" className="text-xs text-red-500">{chapterError}</p>}
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsChapterEditorOpen(false);
                      setChapterError("");
                    }}
                    className={`rounded-lg px-3 py-2 text-xs ${tc.buttonText} ${tc.buttonHoverBg}`}
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={saveChapters}
                    className={`rounded-lg px-3 py-2 text-xs font-medium ${tc.text} ${tc.settingsButtonBg} ${tc.settingsButtonHoverBg}`}
                  >
                    Salvar capítulos
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {musicBackgroundEnabled && !isMusicSessionActive && createPortal(
        <div
          className={`music-mini-player fixed bottom-3 left-1/2 z-[80] flex w-[min(88vw,21rem)] -translate-x-1/2 flex-col gap-1 overflow-hidden rounded-[18px] border px-3 py-2 backdrop-blur-xl ${tc.settingsPanelBg} ${tc.settingsPanelBorder} ${tc.text}`}
          role="group"
          aria-label="Mini player de música"
        >
          <div className="flex items-center gap-1.5">
            <div className="min-w-0 flex-1">
              <p className="max-w-[15ch] truncate text-[11px] font-semibold leading-4">
                {currentTrack?.title ?? "Nenhuma faixa selecionada"}
              </p>
              <p className={`text-[10px] leading-3 ${tc.buttonText}`}>
                {currentTrack ? formatTime(currentTime) : "Adicione uma música"}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-0.5">
              <button
                type="button"
                onClick={() => moveTrack(-1)}
                disabled={tracks.length === 0}
                aria-label="Faixa anterior"
                className={`rounded-md p-1.5 transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${tc.buttonText} ${tc.buttonHoverBg}`}
              >
                <SkipBack className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleTogglePlay}
                disabled={tracks.length === 0}
                aria-label={isPlaying ? "Pausar música" : "Reproduzir música"}
                className={`rounded-md p-1.5 transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${tc.text} ${tc.buttonHoverBg}`}
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => moveTrack(1)}
                disabled={tracks.length === 0}
                aria-label="Próxima faixa"
                className={`rounded-md p-1.5 transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${tc.buttonText} ${tc.buttonHoverBg}`}
              >
                <SkipForward className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onOpenMusicSession}
                aria-label="Abrir sessão de música"
                title="Abrir sessão de música"
                className={`rounded-md p-1.5 transition-colors ${tc.buttonText} ${tc.buttonHoverBg}`}
              >
                <Music2 className="h-4 w-4" />
              </button>
            </div>
          </div>
          <MusicVisualization
            mode={musicVisualizationMode}
            isPlaying={isPlaying}
          />
        </div>,
        document.body,
      )}

      {musicInputError && (
        <p role="alert" className="mt-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500">
          {musicInputError}
        </p>
      )}
      {playerMessage && (
        <p role="status" className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-200">
          {playerMessage}
        </p>
      )}

      <div className="mb-4 mt-8 flex items-center justify-between gap-3 px-1">
        <h3 className={`text-lg font-bold ${tc.text}`}>Minha playlist</h3>
        <div className="flex items-center gap-3">
          <span className={`text-xs ${tc.videoMetaText}`}>
            {tracks.length} {tracks.length === 1 ? "faixa" : "faixas"}
          </span>
          <button
            type="button"
            onClick={() => setIsPlaylistVisible((visible) => !visible)}
            aria-expanded={isPlaylistVisible}
            className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs transition-colors ${tc.buttonText} ${tc.buttonHoverBg}`}
          >
            {isPlaylistVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            {isPlaylistVisible ? "Ocultar" : "Mostrar"}
          </button>
          <button
            type="button"
            onClick={() => {
              if (!isSelectionMode) {
                setIsSelectionMode(true);
                setIsPlaylistVisible(true);
                return;
              }
              if (selectedTrackIds.length > 0) {
                setIsDeleteConfirmationOpen(true);
                return;
              }
              setIsSelectionMode(false);
              setSelectedTrackIds([]);
            }}
            disabled={tracks.length === 0}
            aria-label={
              isSelectionMode
                ? `Excluir ${selectedTrackIds.length} músicas selecionadas`
                : "Selecionar músicas para excluir"
            }
            className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${isSelectionMode ? "text-red-500" : tc.buttonText} ${tc.buttonHoverBg}`}
          >
            <Trash2 className="h-4 w-4" />
            {isSelectionMode
              ? selectedTrackIds.length > 0
                ? `Excluir (${selectedTrackIds.length})`
                : "Cancelar seleção"
              : "Excluir"}
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {isPlaylistVisible && (
          <motion.div
            key="music-playlist"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{
              height: { duration: 0.32, ease: [0.22, 1, 0.36, 1] },
              opacity: { duration: 0.2 },
            }}
            className="overflow-hidden"
          >
            {isSelectionMode && tracks.length > 0 && (
              <div className={`mb-3 flex items-center justify-between rounded-xl border px-3 py-2 text-xs ${tc.videoCardBorder} ${tc.videoMetaText}`}>
                <span>Selecione os cards que deseja remover.</span>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedTrackIds((selectedIds) =>
                      selectedIds.length === tracks.length ? [] : tracks.map((track) => track.id),
                    )
                  }
                  className={`rounded-md px-2 py-1 ${tc.text} ${tc.buttonHoverBg}`}
                >
                  {selectedTrackIds.length === tracks.length ? "Desmarcar todas" : "Selecionar todas"}
                </button>
              </div>
            )}

            {tracks.length === 0 ? (
              <div className={`rounded-2xl border border-dashed p-8 text-center text-sm ${tc.videoCardBorder} ${tc.videoMetaText}`}>
                Adicione links de vídeos ou músicas do YouTube para montar sua playlist.
              </div>
            ) : (
              <div
                className="mx-auto max-h-[320px] w-full max-w-4xl overflow-y-auto overscroll-contain rounded-2xl pr-2 sm:max-h-[360px]"
                role="region"
                aria-label="Playlist. Arraste os cartões para mudar a ordem."
              >
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {tracks.map((track) => (
                    <MusicTrackCard
                      key={track.id}
                      track={track}
                      active={track.id === currentTrackId}
                      tc={tc}
                      isShuffleOn={isShuffleOn}
                      selectionMode={isSelectionMode}
                      isSelected={selectedTrackIds.includes(track.id)}
                      isDropTarget={dropTargetTrackId === track.id}
                      onSelect={() => selectTrack(track)}
                      onToggleSelection={() =>
                        setSelectedTrackIds((selectedIds) =>
                          selectedIds.includes(track.id)
                            ? selectedIds.filter((id) => id !== track.id)
                            : [...selectedIds, track.id],
                        )
                      }
                      onMove={(direction) => {
                        const index = tracks.findIndex((item) => item.id === track.id);
                        const targetIndex = index + direction;
                        if (targetIndex < 0 || targetIndex >= tracks.length || isShuffleOn || isSelectionMode) return;
                        reorderTrack(track.id, tracks[targetIndex].id);
                      }}
                      onDragStart={(event) => {
                        draggedTrackIdRef.current = track.id;
                        event.dataTransfer.effectAllowed = "move";
                        event.dataTransfer.setData("text/plain", track.id);
                      }}
                      onDragEnd={() => {
                        draggedTrackIdRef.current = null;
                        setDropTargetTrackId(null);
                      }}
                      onDragOver={(event) => {
                        if (isShuffleOn || isSelectionMode) return;
                        event.preventDefault();
                        event.dataTransfer.dropEffect = "move";
                        setDropTargetTrackId(track.id);
                      }}
                      onDrop={(event) => {
                        event.preventDefault();
                        const sourceId = draggedTrackIdRef.current ?? event.dataTransfer.getData("text/plain");
                        reorderTrack(sourceId, track.id);
                        draggedTrackIdRef.current = null;
                        setDropTargetTrackId(null);
                      }}
                    />
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      {isDeleteConfirmationOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsDeleteConfirmationOpen(false);
          }}
        >
          <motion.div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-playlist-title"
            aria-describedby="delete-playlist-description"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className={`w-full max-w-md rounded-2xl border p-5 shadow-2xl ${tc.settingsPanelBg} ${tc.settingsPanelBorder}`}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h4 id="delete-playlist-title" className={`text-lg font-bold ${tc.text}`}>
                  Excluir músicas selecionadas?
                </h4>
                <p id="delete-playlist-description" className={`mt-2 text-sm ${tc.videoMetaText}`}>
                  {selectedTrackIds.length} {selectedTrackIds.length === 1 ? "música será removida" : "músicas serão removidas"} da playlist salva neste dispositivo.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsDeleteConfirmationOpen(false)}
                aria-label="Fechar confirmação"
                className={`rounded-lg p-2 ${tc.buttonText} ${tc.buttonHoverBg}`}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsDeleteConfirmationOpen(false)}
                className={`rounded-xl px-4 py-2 text-sm ${tc.buttonText} ${tc.buttonHoverBg}`}
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmDeleteSelected}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700"
              >
                <Trash2 className="h-4 w-4" />
                Excluir
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.section>
  );
};
