import { useState, useRef, useEffect } from "react";
import {
  X, Pause, Play, Maximize2, Minimize2, ExternalLink, ArrowLeft
} from "lucide-react";
import Hls from "hls.js";
import { analytics } from "@/firebase";
import { logEvent } from "firebase/analytics";
import { getFreeProviders } from "@/services/freeProviders";
import {
  getVideoSources,
  VideoSource
} from "@/services/videoSources";

interface VideoPlayerProps {
  src: string;
  title?: string;
  isOpen: boolean;
  onClose: () => void;
  tmdbId?: number;
  mediaType?: "movie" | "tv" | "anime";
}

const VideoPlayer = ({
  src,
  title,
  isOpen,
  onClose,
  tmdbId,
  mediaType
}: VideoPlayerProps) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hlsRef = useRef<Hls | null>(null);

  const [sources, setSources] = useState<VideoSource[]>([]);
  const [selectedSource, setSelectedSource] = useState<VideoSource | null>(null);
  const [isLoadingSources, setIsLoadingSources] = useState(Boolean(tmdbId));
  const [showSources, setShowSources] = useState(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);

  const effectiveSrc = selectedSource?.url || (
    tmdbId ? "" : src
  );

  const isProviderChooser =
    src === "kasvora://free-providers" &&
    !selectedSource &&
    !isLoadingSources &&
    sources.length === 0;

  const isSourceChooser =
    Boolean(tmdbId) &&
    !selectedSource &&
    !isLoadingSources &&
    sources.length > 0;

  const isIframeSrc =
    Boolean(effectiveSrc) &&
    /youtube\.com|youtu\.be/.test(effectiveSrc);

  // Recherche des sources dans Firebase
  useEffect(() => {
    let cancelled = false;

    const loadSources = async () => {
      if (!isOpen || !tmdbId || !mediaType) {
        setIsLoadingSources(false);
        return;
      }

      setIsLoadingSources(true);
      setSources([]);
      setSelectedSource(null);
      setShowSources(false);

      try {
        const result = await getVideoSources(
          Number(tmdbId),
          mediaType
        );

        if (!cancelled) {
          const validSources = result.filter((source) => {
            try {
              const url = new URL(source.url);

              return (
                url.protocol === "https:" &&
                ["mp4", "m3u8"].includes(source.format) &&
                source.active === true
              );
            } catch {
              return false;
            }
          });

          setSources(validSources);
        }
      } catch (error) {
        console.error("Erreur de chargement des sources :", error);
        if (!cancelled) setSources([]);
      } finally {
        if (!cancelled) setIsLoadingSources(false);
      }
    };

    loadSources();

    return () => {
      cancelled = true;
    };
  }, [isOpen, tmdbId, mediaType]);

  // Lecture vidéo
  useEffect(() => {
    if (!isOpen || !effectiveSrc || isProviderChooser || isSourceChooser) {
      return;
    }

    setHasError(false);
    setIsPlaying(false);
    setIsLoading(true);

    if (analytics) {
      logEvent(analytics, "select_content", {
        content_type: "video",
        content_id: effectiveSrc,
        item_name: title || "Unknown Content"
      });
    }

    if (isIframeSrc) {
      setIsLoading(false);
      return;
    }

    const video = videoRef.current;
    if (!video) return;

    hlsRef.current?.destroy();
    hlsRef.current = null;

    video.pause();
    video.removeAttribute("src");
    video.load();

    const isHls = /\.m3u8(?:$|\?)/i.test(effectiveSrc);

    const playVideo = () => {
      setIsLoading(false);
      video.play().catch(() => {
        // Un clic peut être nécessaire sur certains navigateurs.
      });
    };

    video.oncanplay = playVideo;
    video.onerror = () => {
      setIsLoading(false);
      setHasError(true);
    };

    if (isHls && Hls.isSupported()) {
      const hls = new Hls();
      hlsRef.current = hls;

      hls.loadSource(effectiveSrc);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, playVideo);
      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (data.fatal) {
          setIsLoading(false);
          setHasError(true);
        }
      });
    } else if (
      !isHls ||
      video.canPlayType("application/vnd.apple.mpegurl")
    ) {
      video.src = effectiveSrc;
      video.load();
    } else {
      setIsLoading(false);
      setHasError(true);
    }

    return () => {
      hlsRef.current?.destroy();
      hlsRef.current = null;
      video.pause();
      video.removeAttribute("src");
      video.load();
    };
  }, [effectiveSrc, isOpen, isIframeSrc, isProviderChooser, isSourceChooser, title]);

  const handlePlayPause = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      video.play().catch(() => setHasError(true));
    } else {
      video.pause();
    }
  };

  if (!isOpen) return null;

  return (
    <div className={`fixed inset-0 z-50 bg-black/80 flex items-center justify-center ${isMaximized ? "p-0" : "p-4"}`}>
      <div className={`relative bg-black overflow-hidden ${
        isMaximized
          ? "w-full h-full"
          : "w-full max-w-4xl aspect-video rounded-lg"
      }`}>

        {isLoadingSources && (
          <div className="absolute inset-0 z-20 flex items-center justify-center text-white">
            Recherche des vidéos disponibles dans Firebase...
          </div>
        )}

        {isSourceChooser && (
          <div className="h-full w-full overflow-y-auto bg-background text-foreground p-5 sm:p-8">
            <h2 className="text-xl sm:text-2xl font-bold mb-2">
              {title || "Choisir une vidéo"}
            </h2>

            <p className="text-sm text-muted-foreground mb-5">
              Sources vidéo disponibles
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              {sources.map((source, index) => (
                <button
                  key={`${source.url}-${index}`}
                  onClick={() => {
                    setHasError(false);
                    setSelectedSource(source);
                  }}
                  className="text-left rounded-lg border border-border p-4 hover:border-primary"
                >
                  <div className="font-semibold">
                    {source.type === "tv" || source.type === "anime"
                      ? `Saison ${source.season ?? "?"} · Épisode ${source.episode ?? "?"}`
                      : source.title}
                  </div>

                  <p className="text-sm text-primary mt-2">
                    Audio : {source.language || "Non précisé"}
                  </p>

                  <p className="text-xs text-muted-foreground mt-1">
                    Format : {source.format.toUpperCase()}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

        {isProviderChooser && (
          <div className="h-full w-full overflow-y-auto bg-background text-foreground p-5 sm:p-8">
            <h2 className="text-xl sm:text-2xl font-bold mb-2">
              Regarder « {title || "ce contenu"} »
            </h2>

            <p className="text-sm text-muted-foreground mb-5">
              Aucune source vidéo enregistrée. Voici des fournisseurs gratuits officiels.
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              {getFreeProviders(title || "").map((provider) => (
                <a
                  key={provider.name}
                  href={provider.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-border p-4 hover:border-primary"
                >
                  <div className="flex justify-between items-center gap-2">
                    <span className="font-semibold">{provider.name}</span>
                    <ExternalLink size={17} />
                  </div>

                  <p className="text-sm text-muted-foreground mt-2">
                    {provider.description}
                  </p>

                  <p className="text-xs text-primary mt-3">
                    Audio : {provider.languages}
                  </p>
                </a>
              ))}
            </div>
          </div>
        )}

        {effectiveSrc && !isIframeSrc && (
          <video
            ref={videoRef}
            controls
            playsInline
            className="w-full h-full object-contain"
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
          />
        )}

        {effectiveSrc && isIframeSrc && (
          <iframe
            src={effectiveSrc}
            title={title || "Video"}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            className="w-full h-full border-none"
          />
        )}

        {isLoading && effectiveSrc && (
          <div className="absolute inset-0 z-20 flex items-center justify-center text-white pointer-events-none">
            Chargement de la vidéo...
          </div>
        )}

        {hasError && (
          <div className="absolute inset-0 flex items-center justify-center text-white text-center p-5">
            Impossible de lire cette vidéo. Vérifie le flux et les autorisations CORS.
          </div>
        )}

        {effectiveSrc && !isIframeSrc && !hasError && (
          <button
            onClick={handlePlayPause}
            className="absolute bottom-16 left-4 bg-black/60 text-white p-2 rounded-full"
          >
            {isPlaying ? <Pause size={24} /> : <Play size={24} />}
          </button>
        )}

        {selectedSource && (
          <button
            onClick={() => {
              setSelectedSource(null);
              setShowSources(true);
            }}
            className="absolute top-4 left-4 bg-black/60 text-white p-2 rounded-full"
            title="Changer de source ou d'épisode"
          >
            <ArrowLeft size={24} />
          </button>
        )}

        <button
          onClick={() => setIsMaximized(!isMaximized)}
          className="absolute top-4 right-16 bg-black/60 text-white p-2 rounded-full"
        >
          {isMaximized ? <Minimize2 size={24} /> : <Maximize2 size={24} />}
        </button>

        <button
          onClick={onClose}
          className="absolute top-4 right-4 bg-black/60 text-white p-2 rounded-full"
        >
          <X size={24} />
        </button>
      </div>
    </div>
  );
};

export default VideoPlayer;
