"use client";

import type { CSSProperties, ReactNode } from "react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import styles from "./page.module.css";

type VisualKey = "time" | "futuristic" | "awareness" | "tools";

type Segment = {
  id: string;
  label: string;
  text: string;
  visual: VisualKey;
  fallbackDuration: number;
  emphasis?: string[];
};

const segments: Segment[] = [
  {
    id: "saving-hours",
    label: "Saving Hours",
    text: "People are saving HOURS every week",
    visual: "time",
    emphasis: ["saving HOURS every week"],
    fallbackDuration: 3200,
  },
  {
    id: "free-ai-tools",
    label: "New AI Tools",
    text: "using new free AI tools…",
    visual: "futuristic",
    emphasis: ["new free AI tools"],
    fallbackDuration: 2800,
  },
  {
    id: "awareness-gap",
    label: "Awareness Gap",
    text: "but most people still don’t know they exist.",
    visual: "awareness",
    emphasis: ["don’t know they exist"],
    fallbackDuration: 3000,
  },
  {
    id: "tool-showcase",
    label: "The Lineup",
    text: "Today, I’ll show you 5 powerful AI tools that can boost your productivity instantly — and every one of them is completely free.",
    visual: "tools",
    emphasis: ["5 powerful AI tools", "completely free"],
    fallbackDuration: 6000,
  },
];

const clockConfigs = [
  { minute: 48, hour: 230 },
  { minute: 182, hour: 120 },
  { minute: 320, hour: 36 },
];

const toolCards = [
  "Automation Canvas",
  "Idea Reactor",
  "Instant Scribe",
  "Workflow Pilot",
  "Focus Flow Hub",
];

const awarenessPills = ["Signal Lost", "Hidden Gems", "Share the Tools"];

const preferredVoices = [
  "Google UK English Male",
  "Microsoft Guy Online (Natural) - English (United Kingdom)",
  "Google US English",
  "Microsoft Aria Online (Natural) - English (United States)",
];

const variantMap: Record<VisualKey, string> = {
  time: styles.sceneTime,
  futuristic: styles.sceneFuturistic,
  awareness: styles.sceneAwareness,
  tools: styles.sceneTools,
};

const escapeRegExp = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

type CSSCustomProperties = CSSProperties & {
  "--rotation"?: string;
};

const cn = (...values: Array<string | false | null | undefined>) =>
  values.filter(Boolean).join(" ");

const rotationStyle = (value: number): CSSCustomProperties => ({
  "--rotation": `${value}deg`,
});

const renderHighlighted = (
  text: string,
  highlights?: string[],
): ReactNode => {
  if (!highlights?.length) {
    return text;
  }

  const unique = Array.from(
    new Set(
      highlights
        .map((item) => item.trim())
        .filter((item) => item.length > 0),
    ),
  );

  if (!unique.length) {
    return text;
  }

  const sorted = [...unique].sort((a, b) => b.length - a.length);
  const regex = new RegExp(
    `(${sorted.map((phrase) => escapeRegExp(phrase)).join("|")})`,
    "gi",
  );
  const highlightSet = new Set(sorted.map((item) => item.toLowerCase()));

  return text.split(regex).map((part, index) => {
    const isHighlight = highlightSet.has(part.toLowerCase());

    if (isHighlight) {
      return (
        <mark key={`${part}-${index}`} className={styles.emphasis}>
          {part}
        </mark>
      );
    }

    return <span key={`${part}-${index}`}>{part}</span>;
  });
};

const selectVoice = (voices: SpeechSynthesisVoice[]) => {
  for (const preferred of preferredVoices) {
    const match = voices.find((voice) => voice.name.includes(preferred));
    if (match) {
      return match;
    }
  }

  const englishFallback = voices.find((voice) =>
    voice.lang.toLowerCase().startsWith("en"),
  );

  return englishFallback ?? voices[0] ?? null;
};

function BrollScene({
  segment,
  isActive,
}: {
  segment: Segment;
  isActive: boolean;
}) {
  const baseClassName = cn(
    styles.scene,
    variantMap[segment.visual],
    isActive && styles.sceneActive,
  );

  switch (segment.visual) {
    case "time":
      return (
        <div className={baseClassName}>
          <div className={styles.timeArc} />
          {clockConfigs.map((config, idx) => (
            <div key={`clock-${idx}`} className={styles.clock} data-index={idx}>
              <span
                className={styles.clockHand}
                style={rotationStyle(config.minute)}
              />
              <span
                className={cn(styles.clockHand, styles.clockHandHour)}
                style={rotationStyle(config.hour)}
              />
            </div>
          ))}
        </div>
      );
    case "futuristic":
      return (
        <div className={baseClassName}>
          <div className={styles.gridLayer} />
          {[0, 1, 2].map((idx) => (
            <div key={`holo-${idx}`} className={styles.holoCard} data-index={idx}>
              <div className={styles.holoHeader}>
                <span className={styles.holoDot} />
                <span className={styles.holoGlyph} />
                <span className={styles.holoGlyph} />
              </div>
              <div className={styles.holoRows}>
                {[0, 1, 2, 3].map((row) => (
                  <div key={row} className={styles.holoRow} />
                ))}
              </div>
            </div>
          ))}
          <div className={styles.scanBeam} />
        </div>
      );
    case "awareness":
      return (
        <div className={baseClassName}>
          <div className={styles.awarenessHalo} />
          <div className={styles.awarenessField}>
            {[0, 1, 2].map((figure) => (
              <div
                key={`silhouette-${figure}`}
                className={styles.silhouette}
                style={{ animationDelay: `${figure * -1.3}s` }}
              />
            ))}
          </div>
          <div className={styles.awarenessData}>
            {awarenessPills.map((pill) => (
              <span key={pill} className={styles.dataPill}>
                {pill}
              </span>
            ))}
          </div>
        </div>
      );
    case "tools":
      return (
        <div className={baseClassName}>
          <div className={styles.toolStack}>
            {toolCards.map((label, index) => (
              <div
                key={label}
                className={styles.toolCard}
                style={{ animationDelay: `${index * 0.25}s` }}
              >
                <span className={styles.toolNumber}>{index + 1}</span>
                <p className={styles.toolLabel}>{label}</p>
                <div className={styles.toolAccent} />
              </div>
            ))}
          </div>
        </div>
      );
    default:
      return null;
  }
}

function Avatar({ isSpeaking }: { isSpeaking: boolean }) {
  return (
    <div className={styles.avatarShell}>
      <div className={styles.avatarAura} />
      <div
        className={cn(styles.avatarHead, isSpeaking && styles.avatarActive)}
        aria-hidden
      >
        <div className={styles.avatarFace}>
          <div className={styles.avatarEyes}>
            <span className={styles.avatarEye} />
            <span className={styles.avatarEye} />
          </div>
          <span
            className={cn(styles.avatarMouth, isSpeaking && styles.mouthSpeaking)}
          />
        </div>
      </div>
      <div className={cn(styles.voiceWaves, isSpeaking && styles.waveActive)}>
        <span className={styles.waveBar} />
        <span className={styles.waveBar} />
        <span className={styles.waveBar} />
      </div>
    </div>
  );
}

export default function Home() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [isNarrating, setIsNarrating] = useState(false);
  const [hasLaunched, setHasLaunched] = useState(false);
  const [hasCompleted, setHasCompleted] = useState(false);
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const timersRef = useRef<number[]>([]);
  const shouldContinueRef = useRef(false);
  const speakSegmentRef = useRef<(index: number) => void>(() => {});

  const isClient = typeof window !== "undefined";
  const speechSupported = isClient && "speechSynthesis" in window;
  const isSpeechReady = speechSupported;
  const showSupportWarning = isClient && !speechSupported;

  useEffect(() => {
    if (!isSpeechReady) {
      return;
    }

    const synth = window.speechSynthesis;

    const updateVoices = () => {
      const voices = synth.getVoices();
      if (!voices.length) {
        return;
      }

      const chosen = selectVoice(voices);
      if (chosen) {
        voiceRef.current = chosen;
      }
    };

    updateVoices();
    synth.addEventListener("voiceschanged", updateVoices);

    return () => {
      synth.removeEventListener("voiceschanged", updateVoices);
    };
  }, [isSpeechReady]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }

      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const handleComplete = useCallback(() => {
    shouldContinueRef.current = false;
    setIsNarrating(false);
    setActiveIndex(null);
    setHasCompleted(true);
    utteranceRef.current = null;
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const speakSegment = useCallback(
    (index: number) => {
      if (!shouldContinueRef.current) {
        return;
      }

      if (index >= segments.length) {
        handleComplete();
        return;
      }

      if (isSpeechReady) {
        const synth = window.speechSynthesis;
        const utterance = new SpeechSynthesisUtterance(segments[index].text);

        utterance.rate = index === segments.length - 1 ? 0.96 : 0.92;
        utterance.pitch = 1.08;
        utterance.volume = 1;

        const selectedVoice = voiceRef.current;
        if (selectedVoice) {
          utterance.voice = selectedVoice;
        }

        setActiveIndex(index);

        utterance.onend = () => {
          if (!shouldContinueRef.current) {
            return;
          }
          speakSegmentRef.current(index + 1);
        };

        utterance.onerror = () => {
          if (!shouldContinueRef.current) {
            return;
          }
          speakSegmentRef.current(index + 1);
        };

        utteranceRef.current = utterance;
        synth.speak(utterance);
        return;
      }

      setActiveIndex(index);
      const timeoutId = window.setTimeout(() => {
        if (!shouldContinueRef.current) {
          return;
        }
        speakSegmentRef.current(index + 1);
      }, segments[index].fallbackDuration);

      timersRef.current.push(timeoutId);
    },
    [handleComplete, isSpeechReady],
  );

  useEffect(() => {
    speakSegmentRef.current = speakSegment;
  }, [speakSegment]);

  const startNarration = useCallback(() => {
    if (isNarrating) {
      return;
    }

    shouldContinueRef.current = true;
    setHasLaunched(true);
    setHasCompleted(false);
    setIsNarrating(true);
    setActiveIndex(null);

    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];

    if (isSpeechReady) {
      window.speechSynthesis.cancel();
    }

    speakSegmentRef.current(0);
  }, [isNarrating, isSpeechReady]);

  const stopNarration = useCallback(() => {
    shouldContinueRef.current = false;

    if (isSpeechReady) {
      window.speechSynthesis.cancel();
    }

    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    utteranceRef.current = null;

    setIsNarrating(false);
    setActiveIndex(null);
    setHasCompleted(false);
  }, [isSpeechReady]);

  const statusMessage = useMemo(() => {
    if (isNarrating) {
      const readableIndex =
        activeIndex !== null ? Math.min(activeIndex + 1, segments.length) : 1;
      return `Narrating • Segment ${readableIndex}/${segments.length}`;
    }

    if (hasCompleted) {
      return "Playback complete. Replay anytime.";
    }

    if (hasLaunched) {
      return "Playback stopped. Press Start to relaunch.";
    }

    return "Press Start to activate the AI avatar.";
  }, [activeIndex, hasCompleted, hasLaunched, isNarrating]);

  const currentLine = useMemo(() => {
    if (activeIndex !== null) {
      return segments[activeIndex].text;
    }

    if (hasCompleted) {
      return segments[segments.length - 1].text;
    }

    return segments[0].text;
  }, [activeIndex, hasCompleted]);

  const startLabel =
    hasLaunched && !isNarrating ? "Replay Experience" : "Start Experience";

  return (
    <div className={styles.page}>
      <div className={styles.grid}>
        <section className={styles.stage}>
          <header className={styles.stageHeader}>
            <h1 className={styles.stageTitle}>AI Productivity Spotlight</h1>
            <p className={styles.stageSubtitle}>
              Cinematic AI avatar narration synced with dynamic B-roll – press start
              and watch the story unfold.
            </p>
          </header>

          <div className={styles.viewport}>
            {segments.map((segment, index) => (
              <BrollScene
                key={`${segment.id}-${index}`}
                segment={segment}
                isActive={activeIndex === index}
              />
            ))}

            <div className={styles.avatarDock}>
              <Avatar isSpeaking={isNarrating} />
              <div className={styles.caption} aria-live="polite">
                {currentLine}
              </div>
            </div>
          </div>

          <div className={styles.controls}>
            <button
              type="button"
              className={styles.buttonPrimary}
              onClick={startNarration}
              disabled={isNarrating}
            >
              {isNarrating ? "Playing…" : startLabel}
            </button>
            <button
              type="button"
              className={styles.buttonGhost}
              onClick={stopNarration}
              disabled={!isNarrating}
            >
              Stop
            </button>
            <span className={styles.status} aria-live="polite">
              {statusMessage}
            </span>
          </div>

          {showSupportWarning && (
            <p className={styles.supportNote}>
              Speech synthesis is not available on this device. The experience will
              animate silently.
            </p>
          )}
        </section>

        <aside className={styles.scriptPanel}>
          <h2 className={styles.scriptTitle}>Narration Script</h2>
          <p className={styles.scriptIntro}>
            Follow along as the avatar delivers the story. Each segment highlights the
            matching cinematic B-roll cue.
          </p>
          <ol className={styles.timeline}>
            {segments.map((segment, index) => {
              const isActiveSegment = activeIndex === index;
              return (
                <li
                  key={segment.id}
                  className={cn(
                    styles.timelineItem,
                    isActiveSegment && styles.timelineItemActive,
                  )}
                >
                  <span className={styles.timelineBadge}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <p className={styles.timelineText}>
                    {renderHighlighted(segment.text, segment.emphasis)}
                  </p>
                </li>
              );
            })}
          </ol>
        </aside>
      </div>
    </div>
  );
}
