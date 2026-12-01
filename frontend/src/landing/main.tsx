/* eslint-disable react-refresh/only-export-components */

import { StrictMode, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import type { CSSProperties } from "react";
import { ArrowUp, Music4 } from "lucide-react";
import PageContent from "../components/pageview/PageContent";
import Desk from "../components/lemma_expansions/Desk";
import type { Annotation, LemmaData, TextBlock } from "../components/pageTypes";
import type { SidePanelState } from "../components/pageview/PageView";
import "../index.css";
import LandingApp from "./LandingApp";
import AccountDeletionPage from "./AccountDeletionPage";
import LandingFooter from "./LandingFooter";
import LandingHeader from "./LandingHeader";
import { applyTheme } from "../components/useTheme";
import { I18nProvider, resolveInitialLocale } from "../i18n";
import { installAlphaColorCompatibility } from "../alphaColorCompat";
import lemaAppIcon from "../../assets/icon-512.png";

applyTheme("lema-light");
installAlphaColorCompatibility();
const initialLocale = resolveInitialLocale();
const DEV_LANDING_HOME_PATH = "/landing/index.html";
const DEV_CHROME_PRIVACY_PATH = "/landing/chrome-extension-privacy/index.html";
const DEV_ANDROID_PRIVACY_PATH = "/landing/android-app-privacy/index.html";
const DEV_ANDROID_ACCOUNT_DELETION_PATH = "/landing/android-app-account-deletion/index.html";
const DEV_EXHIBITION_PATH = "/landing/exhibition/index.html";
const PROD_HOME_PATH = "/";
const PROD_CHROME_PRIVACY_PATH = "/chrome-extension-privacy";
const PROD_ANDROID_PRIVACY_PATH = "/android-app-privacy";
const PROD_ANDROID_ACCOUNT_DELETION_PATH = "/android-app-account-deletion";
const PROD_EXHIBITION_PATH = "/exhibition";

function isDevLandingPath(pathname: string) {
  return pathname.startsWith("/landing/");
}

function buildPrivacyHref(pathname: string, devPath: string, prodPath: string) {
  return isDevLandingPath(pathname) ? devPath : prodPath;
}

const currentPathname = window.location.pathname;
const chromePrivacyHref = buildPrivacyHref(
  currentPathname,
  DEV_CHROME_PRIVACY_PATH,
  PROD_CHROME_PRIVACY_PATH,
);
const androidPrivacyHref = buildPrivacyHref(
  currentPathname,
  DEV_ANDROID_PRIVACY_PATH,
  PROD_ANDROID_PRIVACY_PATH,
);
const androidAccountDeletionHref = buildPrivacyHref(
  currentPathname,
  DEV_ANDROID_ACCOUNT_DELETION_PATH,
  PROD_ANDROID_ACCOUNT_DELETION_PATH,
);
const homeHref = buildPrivacyHref(
  currentPathname,
  DEV_LANDING_HOME_PATH,
  PROD_HOME_PATH,
);

const EXHIBITION_STEPS = [
  "스포티파이 열어 원하는 곡을 재생하세요",
  "알림을 클릭하거나, Lema 앱을 켜서 음악 아이콘을 누르세요",
  "가사가 뜨면 언어 선택하고 Save!",
  "Go to page가 나오면 터치하세요",
  "페이지에서 진한 글자를 터치하세요",
] as const;

// Adjust these independently as the on-site demo is timed. Progress is always
// calculated against the current step's own total duration.
const EXHIBITION_STEP_DURATIONS_MS = [5_000, 7_200, 5_400, 5_000, 10_000] as const;
const EXHIBITION_CYCLE_DURATION_MS = EXHIBITION_STEP_DURATIONS_MS.reduce(
  (total, duration) => total + duration,
  0,
);

function exhibitionWordStyle(index: number): CSSProperties {
  // Spread the phases deterministically so approximately 40% of the words are
  // emphasized at a time, while every word gets its own gentle delay.
  const phase = (index * 0.61803398875) % 1;
  const duration = 5.8 + ((index * 1.73) % 2.6);
  return {
    animationName: "exhibition-word-focus",
    animationDuration: `${duration}s`,
    animationDelay: `${-phase * duration}s`,
    animationIterationCount: "infinite",
    animationTimingFunction: "ease-in-out",
  };
}

function ExhibitionProgress({
  step,
  progress,
  onStepStart,
}: {
  step: number;
  progress: number;
  onStepStart: (step: number) => void;
}) {
  return (
    <div className="fixed inset-x-0 top-0 z-10 px-7 pt-8 sm:px-12 sm:pt-10" aria-label={`${step + 1} / ${EXHIBITION_STEPS.length}`}>
      <div className="absolute left-7 top-8 flex gap-7 items-center">
        <p className="whitespace-pre-line text-2xl font-semibold leading-[1.35] text-[var(--app-text)] sm:left-12 sm:top-10">
          {"전시된 태블릿에서\nLema를 체험해 보세요"}
        </p>
        <div className="flex size-[100px] items-center justify-center rounded-full bg-[var(--app-text-strong)] text-[2.5rem] font-semibold leading-none text-neutral-50 sm:left-[14rem] sm:top-10" aria-label={`현재 ${step + 1}단계`}>
          {step + 1}
        </div>
      </div>
      <div className="mx-auto flex w-full max-w-5xl gap-4">
        {EXHIBITION_STEPS.map((_, index) => (
          <button
            key={index}
            type="button"
            className="relative h-3 flex-1 cursor-pointer overflow-hidden rounded-full bg-[var(--app-neutral-300)]"
            onClick={() => onStepStart(index)}
            aria-label={`${index + 1}단계 처음부터 시작`}
          >
            <span
              className="absolute inset-y-0 left-0 rounded-full bg-[var(--app-text-strong)] transition-[width] duration-100 ease-linear"
              style={{ width: `${index < step ? 100 : index === step ? progress * 100 : 0}%` }}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

function ExhibitionMusicPrompt() {
  return (
    <div className="pointer-events-none h-full w-full bg-neutral-100">
      <div className="relative flex h-full min-w-0 justify-center p-[2.5cqw] pb-[5cqw]">
        <div className="absolute bottom-[2.5cqw] flex w-[calc(100%-5cqw)] flex-col rounded-[3.75cqw] bg-neutral-50 p-[2.5cqw] shadow-none">
          <textarea
            rows={1}
            readOnly
            tabIndex={-1}
            aria-label="Paste text"
            placeholder="Paste text"
            className="min-h-[1lh] max-h-[10lh] w-full resize-none bg-transparent px-[0.625cqw] text-[2.5cqw] leading-[3.75cqw] outline-none placeholder:text-neutral-400"
          />
          <div className="mt-[1.875cqw] flex items-end gap-[1.875cqw]">
            <span className="h-[6.25cqw] w-[17.5cqw] rounded-[0.625cqw] border border-neutral-300 bg-transparent" aria-hidden="true" />
            <span className="relative isolate ml-auto flex h-[6.25cqw] w-[6.25cqw] shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent">
              <span
                aria-hidden="true"
                className="absolute -inset-2 z-0 rounded-full bg-accent/10 animate-ping motion-reduce:animate-none"
                style={{ animationDuration: "2.4s" }}
              />
              <Music4 className="relative z-10 h-[2.8125cqw] w-[2.8125cqw]" />
            </span>
            <span className="flex h-[6.25cqw] w-[6.25cqw] shrink-0 items-center justify-center rounded-full bg-neutral-200 text-neutral-400">
              <ArrowUp className="h-[2.8125cqw] w-[2.8125cqw]" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

const EXHIBITION_LYRICS = [
  "Years, days, makes no difference to me babe",
  "You look exactly the same to me",
  "Ain't no time, crossing your legs inside the diner",
  "Raising your coffee to your lips, the steam",
  "You saw the masterpiece, she looks a lot like you",
  "Wrapping her left arm around your right",
  "Ready to walk you through the night",
];
const EXHIBITION_LANGUAGES = ["de", "en", "ja", "ko", "ru"];
const EXHIBITION_LANGUAGE_HOVER_INTERVAL_MS = 200;
const EXHIBITION_LANGUAGE_HOVER_DURATION_MS = EXHIBITION_LANGUAGE_HOVER_INTERVAL_MS * 2;
const EXHIBITION_PAGE_LINES = [
  "Years, days, makes no difference to me babe",
  "You look exactly the same to me",
  "Ain't no time, crossing your legs inside the diner",
  "Raising your coffee to your lips, the steam",
  "You saw the masterpiece, she looks a lot like you",
  "Wrapping her left arm around your right",
  "Ready to walk you through the night",
];
const EXHIBITION_PAGE_STRONG_WORDS = new Set([
  "years", "days", "makes", "difference", "babe", "look", "exactly", "same", "time",
  "crossing", "legs", "diner", "raising", "coffee", "lips", "steam", "saw", "masterpiece",
  "looks", "lot", "left", "arm", "around", "right",
]);

function exhibitionWordKey(surface: string) {
  return surface.replaceAll(/[^a-z]/gi, "").toLowerCase();
}
type LyricsPromptPhase =
  | "scan"
  | "unselected"
  | "save-ready"
  | "save-hover"
  | "save-press"
  | "save-disabled"
  | "go-hover"
  | "go-press"
  | "go-wait";

function ExhibitionLyricsPrompt({
  highlightedLanguageIndexes,
  phase,
}: {
  highlightedLanguageIndexes: number[];
  phase: LyricsPromptPhase;
}) {
  const languageSelected = !["scan", "unselected"].includes(phase);
  const showGoToPage = ["go-hover", "go-press", "go-wait"].includes(phase);
  const saveClassName = phase === "save-hover"
    ? "bg-neutral-900 text-neutral-100"
    : phase === "save-press"
      ? "bg-neutral-900 text-neutral-100 scale-80"
      : phase === "save-disabled"
        ? "bg-neutral-700 text-neutral-200 opacity-30"
      : "bg-neutral-700 text-neutral-200";
  const goClassName = phase === "go-hover"
    ? "bg-neutral-900 text-neutral-100"
    : phase === "go-press"
      ? "bg-neutral-900 text-neutral-100 scale-80"
      : "bg-neutral-700 text-neutral-200";

  return (
    <div className="pointer-events-none flex h-full w-full flex-col items-start gap-[1.25cqw] bg-neutral-100 px-[3.75cqw] pb-[2.5cqw] pt-[7.5cqw]">
      <div className="flex flex-1 min-h-0 w-full max-w-3xl flex-col gap-[2.5cqw] items-start opacity-[0.45]">
        <div className="flex min-h-0 w-full flex-1 flex-col">
          <div className="flex w-full items-start gap-[2.5cqw] rounded-[0.625cqw] bg-neutral-50 p-[2.5cqw]">
            <div className="flex w-full flex-col gap-[0.625cqw]">
              <p className="text-[3.75cqw] font-semibold">Masterpiece</p>
              <p className="truncate text-[1.75cqw]">
                <span>Big Thief</span>
                <span className="text-neutral-400"> | Masterpiece</span>
              </p>
            </div>
            <div className="flex h-[2.5cqw] items-end gap-[0.46875cqw]" aria-hidden="true">
              {[40, 100, 65, 85].map((height, index) => (
                <span
                  key={height}
                  className="animate-waveform w-[0.46875cqw] rounded-full bg-neutral-900"
                  style={{ height: `${height}%`, animationDelay: `${index * 0.12}s` }}
                />
              ))}
            </div>
          </div>
          <div className="relative min-h-0 flex-1 overflow-hidden rounded-[0.625cqw] py-[2.5cqw] text-[2.5cqw]">
            <span className="absolute right-[1.875cqw] top-[1.875cqw] text-[1.75cqw] text-neutral-500">plain</span>
            <div className="whitespace-pre-wrap leading-[2em] text-neutral-700">
              {EXHIBITION_LYRICS.join("\n")}
            </div>
          </div>
        </div>
      </div>
      <div className="h-[9.375cqw] origin-top-left scale-150">
        <div className="flex h-[6.25cqw] w-auto min-w-[7.5cqw] items-center gap-[0.625cqw] rounded-[0.625cqw] bg-neutral-200/80 p-[0.625cqw]">
          {EXHIBITION_LANGUAGES.map((language, index) => {
            const isSelected = languageSelected && language === "en";
            const isHighlighted = !languageSelected && highlightedLanguageIndexes.includes(index);
            return (
              <span
                key={language}
                className={`flex h-full items-center rounded-[0.625cqw] px-[1.25cqw] text-[1.75cqw] transition-colors duration-500 ${
                  isSelected
                    ? "bg-neutral-900 text-neutral-50"
                    : isHighlighted
                      ? "bg-neutral-300 text-neutral-700"
                      : "text-[var(--app-text)]"
                }`}
              >
                {language}
              </span>
            );
          })}
        </div>
      </div>
      <div className="w-full">
        <span className={`inline-flex h-[9.375cqw] w-full items-center justify-center rounded-full px-[2.5cqw] text-[3.28125cqw] font-semibold transition-all duration-500 ease-in-out ${
          showGoToPage
            ? goClassName
            : languageSelected
              ? saveClassName
              : "bg-neutral-700 text-neutral-200 opacity-30"
        }`}>
          {showGoToPage ? "Go to page" : phase === "save-disabled" ? "Analyzing Selected Texts..." : "Save"}
        </span>
      </div>
    </div>
  );
}

function ExhibitionPagePreview({ clickingDifference, panelOpen }: { clickingDifference: boolean; panelOpen: boolean }) {
  const differenceData: LemmaData = {
    key: "difference_NOUN",
    global_key: "difference/NOUN/en",
    found: true,
    is_interested: false,
    kwic: [
      { line_id: 274650, tokens: [{ surface: "They", lemma: null, pos: "PRON" }, { surface: "have", lemma: null, pos: "VERB" }, { surface: "many", lemma: "many", pos: "ADJ" }, { surface: "differences", lemma: "difference", pos: "NOUN" }, { surface: ".", lemma: null, pos: "PUNCT" }], match_indices: [3] },
      { line_id: 276852, tokens: [{ surface: "They", lemma: null, pos: "PRON" }, { surface: "see", lemma: "see", pos: "VERB" }, { surface: "it", lemma: null, pos: "PRON" }, { surface: "as", lemma: null, pos: "ADP" }, { surface: "making", lemma: "make", pos: "VERB" }, { surface: "a", lemma: null, pos: "DET" }, { surface: "difference", lemma: "difference", pos: "NOUN" }, { surface: "to", lemma: null, pos: "ADP" }, { surface: "people", lemma: "people", pos: "NOUN" }, { surface: "'s", lemma: null, pos: "PART" }, { surface: "lives", lemma: "life", pos: "NOUN" }, { surface: ".", lemma: null, pos: "PUNCT" }], match_indices: [6] },
      { line_id: 311904, tokens: [{ surface: "The", lemma: null, pos: "DET" }, { surface: "difference", lemma: "difference", pos: "NOUN" }, { surface: "is", lemma: null, pos: "VERB" }, { surface: "easy", lemma: "easy", pos: "ADJ" }, { surface: "to", lemma: null, pos: "PART" }, { surface: "see", lemma: "see", pos: "VERB" }, { surface: ".", lemma: null, pos: "PUNCT" }], match_indices: [1] },
      { line_id: 347221, tokens: [{ surface: "I", lemma: null, pos: "PRON" }, { surface: "can", lemma: null, pos: "AUX" }, { surface: "tell", lemma: "tell", pos: "VERB" }, { surface: "the", lemma: null, pos: "DET" }, { surface: "difference", lemma: "difference", pos: "NOUN" }, { surface: "now", lemma: "now", pos: "ADV" }, { surface: ".", lemma: null, pos: "PUNCT" }], match_indices: [4] },
      { line_id: 389475, tokens: [{ surface: "Small", lemma: "small", pos: "ADJ" }, { surface: "differences", lemma: "difference", pos: "NOUN" }, { surface: "can", lemma: null, pos: "AUX" }, { surface: "change", lemma: "change", pos: "VERB" }, { surface: "everything", lemma: "everything", pos: "PRON" }, { surface: ".", lemma: null, pos: "PUNCT" }], match_indices: [1] },
    ],
  };
  const blocks: TextBlock[] = EXHIBITION_PAGE_LINES.map((text, index) => ({
    text,
    tokens: text.split(" ").map((surface) => ({
      surface,
      lemma: index === 0 && surface === "difference" ? "difference" : null,
      pos: index === 0 && surface === "difference" ? "NOUN" : "X",
    })),
  }));
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const panelData: SidePanelState = panelOpen ? { type: "lemma", data: differenceData } : null;

  return (
    <div className="pointer-events-none flex h-full w-full overflow-hidden bg-neutral-100">
      <div className="min-w-0 flex-1">
        <PageContent
          blocks={blocks}
          lemmaInfo={{ difference_NOUN: differenceData }}
          panelData={panelData}
          setPanelData={() => undefined}
          language="en"
          annotations={annotations}
          setAnnotations={setAnnotations}
          pageId="exhibition-big-thief"
          pageName="Big Thief - Masterpiece"
          pageSource="lrclib"
          pageMetadata={[]}
          horizontalAlign="left"
          textAlign="left"
          getTokenClassName={({ token }) => {
            const word = exhibitionWordKey(token.surface);
            if (word === "difference" && clickingDifference) {
              return "scale-80 transition-all duration-500 ease-in-out exhibition-difference-pulse !font-bold !text-[var(--app-text)]";
            }
            return EXHIBITION_PAGE_STRONG_WORDS.has(word)
              ? "!font-bold !text-[var(--app-text)]"
              : undefined;
          }}
        />
      </div>
      <aside className={`exhibition-page-sidebar shrink-0 overflow-hidden border-l border-[var(--app-border)] !bg-[var(--app-surface-raised)] transition-[width,opacity] duration-500 ease-in-out ${panelOpen ? "w-[42%] opacity-100" : "w-0 opacity-0"}`} style={{ "--breadcrumb-background-fill": "var(--app-page-bg)" } as CSSProperties}>
        <div className="h-full min-w-[15rem] bg-[var(--app-surface-raised)]">
          <Desk initialLemma={differenceData} language="en" onToggleInterest={async () => undefined} saveUserExample={false} />
        </div>
      </aside>
    </div>
  );
}

function ExhibitionPage() {
  const [elapsed, setElapsed] = useState(0);
  const elapsedOriginRef = useRef<number | null>(null);
  const cycleElapsed = elapsed % EXHIBITION_CYCLE_DURATION_MS;
  let completedDuration = 0;
  let step = 0;
  while (
    step < EXHIBITION_STEPS.length - 1 &&
    cycleElapsed >= completedDuration + EXHIBITION_STEP_DURATIONS_MS[step]
  ) {
    completedDuration += EXHIBITION_STEP_DURATIONS_MS[step];
    step += 1;
  }
  const stepElapsedMs = cycleElapsed - completedDuration;
  const progress = stepElapsedMs / EXHIBITION_STEP_DURATIONS_MS[step];
  const wordOffset = EXHIBITION_STEPS.slice(0, step).reduce(
    (total, text) => total + text.split(" ").length,
    0,
  );

  useEffect(() => {
    elapsedOriginRef.current = performance.now();
    const timer = window.setInterval(
      () => setElapsed(performance.now() - (elapsedOriginRef.current ?? performance.now())),
      100,
    );
    return () => window.clearInterval(timer);
  }, []);

  function startStep(nextStep: number) {
    const nextOffset = EXHIBITION_STEP_DURATIONS_MS
      .slice(0, nextStep)
      .reduce((total, duration) => total + duration, 0);
    elapsedOriginRef.current = performance.now() - nextOffset;
    setElapsed(nextOffset);
  }

  const displayWords = step === 0
    ? ["스포티파이", "앱을", ...EXHIBITION_STEPS[step].split(" ").slice(1)]
    : EXHIBITION_STEPS[step].split(" ");
  const hasVisual = step === 1 || step === 2 || step === 3 || step === 4;
  const lyricsPhase: LyricsPromptPhase = step === 2
    ? stepElapsedMs < 1_000
      ? "scan"
      : stepElapsedMs < 1_400
        ? "unselected"
        : stepElapsedMs < 2_400
          ? "save-ready"
          : stepElapsedMs < 2_900
            ? "save-press"
            : stepElapsedMs < 3_400
              ? "save-hover"
              : stepElapsedMs < 5_400
                ? "save-disabled"
                : "go-wait"
    : step === 3
      ? stepElapsedMs < 2_000
          ? "go-wait"
          : stepElapsedMs < 2_500
            ? "go-hover"
            : stepElapsedMs < 3_000
              ? "go-press"
              : "go-wait"
      : "scan";
  const highlightedLanguageIndexes = step === 2
    ? EXHIBITION_LANGUAGES.flatMap((_, index) => {
        const hoverStart = index * EXHIBITION_LANGUAGE_HOVER_INTERVAL_MS;
        const hoverEnd = hoverStart + EXHIBITION_LANGUAGE_HOVER_DURATION_MS;
        return stepElapsedMs >= hoverStart && stepElapsedMs < hoverEnd ? [index] : [];
      })
    : [];
  const clickingDifference = step === 4 && progress >= 0.15 && progress < 0.2;
  const differencePanelOpen = step === 4 && progress >= 0.2;

  return (
    <main aria-label="Lema Exhibition guide" className="exhibition-font fixed inset-0 overflow-hidden bg-[var(--app-page-bg)] text-[var(--app-text)]">
      <style>{`@keyframes exhibition-word-focus { 0%, 35%, 85%, 100% { color: var(--app-neutral-400); } 45%, 75% { color: var(--app-text-strong); } } @keyframes exhibition-difference-pulse { from { transform: scale(.8); opacity: .7; } to { transform: scale(1.8); opacity: 0; } } .exhibition-difference-pulse { position: relative; isolation: isolate; } .exhibition-difference-pulse::before { position: absolute; z-index: -1; inset: -.18em -.35em; border-radius: 9999px; background: color-mix(in srgb, var(--app-accent) 22%, transparent); content: ""; animation: exhibition-difference-pulse 500ms ease-out forwards; } .exhibition-page-sidebar .font-medium { font-weight: 600; } .exhibition-page-sidebar, .exhibition-page-sidebar > div, .exhibition-page-sidebar > div > div, .exhibition-page-sidebar svg { background-color: var(--app-surface-raised) !important; } @media (prefers-reduced-motion: reduce) { .exhibition-word { animation: none !important; color: var(--app-text) !important; } .exhibition-difference-pulse::before { animation: none; } }`}</style>
      <ExhibitionProgress step={step} progress={progress} onStepStart={startStep} />
      <section className={`flex h-full flex-col items-center justify-center px-8 pt-8 pb-8  ${hasVisual ? "gap-[clamp(1.25rem,4vh,4rem)]" : ""}`} aria-live="polite">
        {hasVisual ? (
          <div
            className="relative aspect-[4/3] max-w-[76vw] shrink-0 overflow-hidden rounded-3xl bg-neutral-100 [container-type:size]"
            style={{ height: step === 1 ? "calc(clamp(18rem, 60svh, 50rem) - clamp(5.5rem, 7.6vw, 10rem))" : "clamp(18rem, 60svh, 50rem)" }}
          >
            {step === 1 ? (
              <div className="absolute inset-0 origin-bottom-right scale-150">
                <ExhibitionMusicPrompt />
              </div>
            ) : step === 4 ? (
              <ExhibitionPagePreview clickingDifference={clickingDifference} panelOpen={differencePanelOpen} />
            ) : (
              <ExhibitionLyricsPrompt highlightedLanguageIndexes={highlightedLanguageIndexes} phase={lyricsPhase} />
            )}
            {step >= 1 ? <div className="pointer-events-none absolute inset-0 z-10 rounded-3xl shadow-[inset_0_0_24px_rgba(0,0,0,0.045)]" /> : null}
          </div>
        ) : null}
        <p className="max-w-[25ch] text-center text-[clamp(2.75rem,3.8vw,5rem)] font-semibold leading-[2em] tracking-[-0.03em]">
          {displayWords.map((word, index) => {
            const hasSpotifyIcon = step === 0 && index === 0;
            const hasLemaIcon = step === 1 && word === "Lema";
            const hasInlineIcon = hasSpotifyIcon || hasLemaIcon;
            const breakAfterWord = step === 0 && word === "열어";

            return (
            <span key={`${step}-${word}-${index}`} className={hasInlineIcon ? "inline-flex items-center" : undefined}>
              <span className="exhibition-word inline-block" style={exhibitionWordStyle(wordOffset + index)}>
                {word}
              </span>{hasSpotifyIcon ? (
                <img
                  src="/spotify-primary-logo-green.png"
                  alt="Spotify"
                  className="ml-[0.14em] mr-[0.3em] h-[1.28em] w-[1.28em]"
                />
              ) : null}{hasLemaIcon ? (
                <img
                  src={lemaAppIcon}
                  alt="Lema"
                  className="ml-[0.14em] mr-[0.3em] h-[2em] w-[2em] rounded-[25%] shadow-lg"
                />
              ) : null}{index < displayWords.length - 1 && !hasInlineIcon ? " " : null}
              {breakAfterWord ? <br /> : null}
            </span>
            );
          })}
        </p>
      </section>
    </main>
  );
}

function LandingRoutes() {
  const { pathname } = useLocation();
  const normalizedPathname = pathname.replace(/\/+$/, "") || "/";
  const isExhibition =
    normalizedPathname === PROD_EXHIBITION_PATH ||
    pathname === DEV_EXHIBITION_PATH;

  return (
    <>
      {!isExhibition ? <LandingHeader homeHref={homeHref} /> : null}
      {!isExhibition ? <div className="h-16 md:h-32 lg:hidden" aria-hidden="true" /> : null}
      <Routes>
        <Route path={PROD_HOME_PATH} element={<LandingApp />} />
        <Route path={DEV_LANDING_HOME_PATH} element={<LandingApp />} />
        <Route path={PROD_EXHIBITION_PATH} element={<ExhibitionPage />} />
        <Route path={DEV_EXHIBITION_PATH} element={<ExhibitionPage />} />
        <Route path={PROD_CHROME_PRIVACY_PATH} element={<PrivacyPage copies={chromePrivacyCopy} />} />
        <Route path={DEV_CHROME_PRIVACY_PATH} element={<PrivacyPage copies={chromePrivacyCopy} />} />
        <Route path={PROD_ANDROID_PRIVACY_PATH} element={<PrivacyPage copies={androidPrivacyCopy} accountDeletionHref={androidAccountDeletionHref} />} />
        <Route path={DEV_ANDROID_PRIVACY_PATH} element={<PrivacyPage copies={androidPrivacyCopy} accountDeletionHref={androidAccountDeletionHref} />} />
        <Route path={PROD_ANDROID_ACCOUNT_DELETION_PATH} element={<AccountDeletionPage />} />
        <Route path={DEV_ANDROID_ACCOUNT_DELETION_PATH} element={<AccountDeletionPage />} />
        <Route path="*" element={<LandingApp />} />
      </Routes>
      {!isExhibition ? (
        <LandingFooter
          chromePrivacyHref={chromePrivacyHref}
          androidPrivacyHref={androidPrivacyHref}
          accountDeletionHref={androidAccountDeletionHref}
        />
      ) : null}
    </>
  );
}

type PrivacyLocale = "en" | "ko";
type PrivacyCopy = Record<
  PrivacyLocale,
  {
    title: string;
    updatedAt: string;
    intro: string;
    sections: Array<{ heading: string; paragraphs: string[] }>;
  }
>;

const chromePrivacyCopy: PrivacyCopy = {
  en: {
    title: "Lema Chrome Extension Privacy Policy",
    updatedAt: "Last updated: October 1, 2026",
    intro:
      "The Lema Chrome Extension (the \"Extension\") works with the Lema desktop app to analyze and save text selected from web pages. This Privacy Policy explains what information the Extension processes, why it is used, and with whom it may be shared.",
    sections: [
      {
        heading: "1. Information We Process",
        paragraphs: [
          "The Extension may process text that the user directly selects on a web page, the title and language chosen by the user, and the current page URL at the time the user chooses to save it.",
          "The Extension may read whether the Lema desktop app is running and signed in, and the list of language packs installed in the app, so the user can save to the correct local library and choose an available language. The Extension does not receive or store account IDs, passwords, or authentication tokens.",
        ],
      },
      {
        heading: "2. When Information Is Processed",
        paragraphs: [
          "Selected text and the current page URL are processed only when the user explicitly runs the save action.",
          "The Extension checks whether the Lema desktop app is running and signed in when the user starts a save. Installed language-pack information is read when the Extension opens or refreshes its available languages.",
        ],
      },
      {
        heading: "3. Why Information Is Used",
        paragraphs: [
          "To provide text analysis for content selected by the user.",
          "To save analyzed pages and results in the Lema desktop app's local library.",
          "To open saved pages again in the Lema desktop app.",
          "To maintain service security, reliability, and error handling.",
        ],
      },
      {
        heading: "4. Sharing and Disclosure",
        paragraphs: [
          "The Extension sends selected text, its title and language, and the current page URL only to Lema's local desktop service for text analysis and storage in the user's local library. The Extension does not send account credentials, selected text, page URLs, or saved-page data to Lema's remote servers.",
          "We do not sell user information and do not use it for personalized advertising or third-party advertising purposes.",
        ],
      },
      {
        heading: "5. Local Communication",
        paragraphs: [
          "The Extension may communicate with a local service running on the user's device in order to work with the Lema desktop app. This communication is limited to the core functionality of the Extension.",
        ],
      },
      {
        heading: "6. Retention and Deletion",
        paragraphs: [
          "The Extension does not retain selected text, page URLs, account credentials, or authentication tokens in browser extension storage.",
          "Saved pages remain in the desktop app's local library until the user deletes them or clears the app data.",
        ],
      },
      {
        heading: "7. User Choice",
        paragraphs: [
          "The Extension does not provide account creation or sign-in. Saving a page requires the user to be signed in to the Lema desktop app.",
          "The save function runs only when the user explicitly triggers it.",
          "Users may remove the Extension at any time.",
        ],
      },
      {
        heading: "8. Contact",
        paragraphs: ["solmii.jeong@gmail.com"],
      },
    ],
  },
  ko: {
    title: "Lema Chrome 확장 프로그램 개인정보처리방침",
    updatedAt: "최종 업데이트: 2026년 10월 1일",
    intro:
      "Lema Chrome 확장 프로그램(이하 \"확장 프로그램\")은 Lema 데스크톱 앱과 연동하여 웹페이지의 선택 텍스트를 분석하고 로컬에 저장하는 기능을 제공합니다. 본 개인정보처리방침은 확장 프로그램이 어떤 정보를 처리하는지, 어떤 목적으로 사용하는지, 누구와 공유하는지를 설명합니다.",
    sections: [
      {
        heading: "1. 처리하는 정보",
        paragraphs: [
          "확장 프로그램은 사용자가 직접 선택한 웹페이지 텍스트, 사용자가 선택한 제목과 언어, 저장을 실행한 시점의 현재 페이지 URL을 처리할 수 있습니다.",
          "확장 프로그램은 올바른 로컬 라이브러리에 저장하고 사용 가능한 언어를 표시하기 위해 Lema 데스크톱 앱의 실행 및 로그인 상태와 설치된 언어팩 목록을 읽을 수 있습니다. 확장 프로그램은 계정 ID, 비밀번호, 인증 토큰을 받거나 저장하지 않습니다.",
        ],
      },
      {
        heading: "2. 정보를 처리하는 시점",
        paragraphs: [
          "사용자가 저장 기능을 실행할 때만 선택한 텍스트와 현재 페이지 URL을 처리합니다.",
          "사용자가 저장을 시작할 때 Lema 데스크톱 앱의 실행 및 로그인 상태를 확인합니다. 확장 프로그램을 열거나 사용 가능한 언어를 새로고침할 때 설치된 언어팩 정보를 읽습니다.",
        ],
      },
      {
        heading: "3. 정보 이용 목적",
        paragraphs: [
          "선택한 텍스트의 분석 기능 제공",
          "분석 결과와 페이지를 Lema 데스크톱 앱의 로컬 라이브러리에 저장",
          "저장된 페이지를 Lema 데스크톱 앱에서 다시 열 수 있도록 지원",
          "서비스 보안 유지, 오류 대응, 기능 안정성 확보",
        ],
      },
      {
        heading: "4. 정보 공유 및 제공",
        paragraphs: [
          "확장 프로그램은 텍스트 분석과 사용자의 로컬 라이브러리 저장을 위해 선택한 텍스트, 제목과 언어, 현재 페이지 URL을 Lema 로컬 데스크톱 서비스에만 전송합니다. 확장 프로그램은 계정 인증 정보, 선택한 텍스트, 페이지 URL, 저장한 페이지 데이터를 Lema 원격 서버로 전송하지 않습니다.",
          "당사는 사용자의 정보를 판매하지 않으며, 개인 맞춤 광고 또는 제3자 광고 목적에 사용하지 않습니다.",
        ],
      },
      {
        heading: "5. 로컬 통신에 관한 안내",
        paragraphs: [
          "확장 프로그램은 Lema 데스크톱 앱과 연동하기 위해 사용자의 기기에서 실행 중인 로컬 서비스와 통신할 수 있습니다. 이 통신은 확장 프로그램의 핵심 기능 제공을 위한 목적에 한해 이루어집니다.",
        ],
      },
      {
        heading: "6. 보관 및 삭제",
        paragraphs: [
          "확장 프로그램은 선택한 텍스트, 페이지 URL, 계정 인증 정보, 인증 토큰을 브라우저의 확장 프로그램 저장소에 보관하지 않습니다.",
          "저장한 페이지는 사용자가 삭제하거나 앱 데이터를 지울 때까지 데스크톱 로컬 라이브러리에 유지됩니다.",
        ],
      },
      {
        heading: "7. 이용자의 선택",
        paragraphs: [
          "확장 프로그램은 계정 생성이나 로그인 기능을 제공하지 않습니다. 페이지를 저장하려면 Lema 데스크톱 앱에 로그인되어 있어야 합니다.",
          "저장 기능은 사용자의 명시적인 실행이 있을 때만 동작합니다.",
          "사용자는 언제든지 확장 프로그램을 제거할 수 있습니다.",
        ],
      },
      {
        heading: "8. 문의처",
        paragraphs: ["solmii.jeong@gmail.com"],
      },
    ],
  },
};

const androidPrivacyCopy: PrivacyCopy = {
  en: {
    title: "Lema Android App Privacy Policy",
    updatedAt: "Last updated: October 15, 2026",
    intro:
      "The Lema Android app (the \"App\") helps users read and analyze foreign-language text and find lyrics for music playing on their device. This Privacy Policy explains what information the App processes, why it is used, and when it is shared.",
    sections: [
      {
        heading: "1. Information We Process",
        paragraphs: [
          "When you create an account or sign in, the App processes information such as your name, email address, password, and authentication token.",
          "The App processes text, pages, language selections, and annotations that you choose to create or save.",
          "If you enable Android notification access, the App uses active media-session information such as the song title, artist, album, playback state, and the name of the player app. Although Android grants broad notification access, Lema does not use message or conversation content for this feature.",
          "The App stores preferences, downloaded language data, pages, notebooks, and annotations on your device.",
        ],
      },
      {
        heading: "2. How Information Is Used",
        paragraphs: [
          "We use account information to sign you in and provide account features.",
          "We use text and saved content to analyze language, save pages, and provide annotations.",
          "We use media-session information to identify the current song, find lyrics, and show optional now-playing alerts.",
          "We may use technical information needed to keep the service secure, reliable, and operational.",
        ],
      },
      {
        heading: "3. Notification Access and Your Choice",
        paragraphs: [
          "Notification access is optional. The App asks for your consent before opening Android settings, and you can continue using other features without granting it.",
          "You can revoke notification access at any time in Android settings. You can also turn off now-playing alerts in the App settings.",
        ],
      },
      {
        heading: "4. Sharing and Third-Party Services",
        paragraphs: [
          "To find lyrics, the App sends the current song title and artist name to the LRCLIB service at lrclib.net. It does not send your Lema account identifier with this request.",
          "Account data and interested-lemma changes may be sent to Lema servers for account features and optional vocabulary synchronization. Text submitted for mobile language analysis, pages, notebooks, and annotations stay in the device's local library and are not synchronized to Lema servers.",
          "We do not sell personal information or use it for personalized or third-party advertising.",
        ],
      },
      {
        heading: "5. Storage and Retention",
        paragraphs: [
          "Device preferences, authentication information, cached lyrics, downloaded language data, pages, notebooks, and annotations may be stored locally on your device.",
          "Account information and cloud interests stored on Lema servers are retained while needed to provide the service or until you delete them or delete your account, subject to legal and security requirements.",
        ],
      },
      {
        heading: "6. Deletion and Control",
        paragraphs: [
          "You can delete saved content in the App and delete your account from the profile section. Deleting your account does not delete the local library. You can remove local App data by clearing the App's storage or uninstalling it.",
          "You can revoke Android permissions and special access from the device settings at any time.",
        ],
      },
      {
        heading: "7. Security",
        paragraphs: [
          "We use reasonable measures to protect information. No method of storage or transmission can guarantee complete security.",
        ],
      },
      {
        heading: "8. Contact",
        paragraphs: ["solmii.jeong@gmail.com"],
      },
    ],
  },
  ko: {
    title: "Lema Android 앱 개인정보처리방침",
    updatedAt: "최종 업데이트: 2026년 10월 15일",
    intro:
      "Lema Android 앱(이하 \"앱\")은 외국어 텍스트를 읽고 분석하며, 기기에서 재생 중인 음악의 가사를 찾을 수 있도록 돕습니다. 본 개인정보처리방침은 앱이 어떤 정보를 처리하고, 왜 사용하며, 언제 공유하는지 설명합니다.",
    sections: [
      {
        heading: "1. 처리하는 정보",
        paragraphs: [
          "회원가입하거나 로그인할 때 이름, 이메일 주소, 비밀번호, 인증 토큰 등의 정보를 처리합니다.",
          "사용자가 만들거나 저장한 텍스트, 페이지, 언어 선택 및 주석을 처리합니다.",
          "Android 알림 접근을 허용하면 곡 제목, 아티스트, 앨범, 재생 상태 및 재생 앱 이름과 같은 활성 미디어 세션 정보를 사용합니다. Android는 넓은 알림 접근 권한을 부여하지만, Lema는 이 기능을 위해 메시지나 대화 내용을 사용하지 않습니다.",
          "앱 설정, 다운로드한 언어 데이터, 페이지, 노트북, 주석을 기기에 저장합니다.",
        ],
      },
      {
        heading: "2. 정보 이용 목적",
        paragraphs: [
          "계정 정보는 로그인과 계정 기능 제공에 사용합니다.",
          "텍스트와 저장 콘텐츠는 언어 분석, 페이지 저장 및 주석 기능 제공에 사용합니다.",
          "미디어 세션 정보는 현재 곡 확인, 가사 검색 및 선택적인 지금 재생 알림에 사용합니다.",
          "서비스의 보안, 안정성 및 운영에 필요한 기술 정보를 사용할 수 있습니다.",
        ],
      },
      {
        heading: "3. 알림 접근과 사용자의 선택",
        paragraphs: [
          "알림 접근은 선택 사항입니다. 앱은 Android 설정을 열기 전에 동의를 요청하며, 허용하지 않아도 다른 기능을 계속 사용할 수 있습니다.",
          "Android 설정에서 언제든지 알림 접근을 해제할 수 있으며, 앱 설정에서 지금 재생 알림도 끌 수 있습니다.",
        ],
      },
      {
        heading: "4. 정보 공유 및 외부 서비스",
        paragraphs: [
          "가사를 찾기 위해 현재 곡 제목과 아티스트 이름을 LRCLIB 서비스(lrclib.net)에 전송합니다. 이 요청에는 Lema 계정 식별자를 함께 보내지 않습니다.",
          "계정 정보와 표제어 즐겨찾기 변경은 계정 기능 및 선택적인 어휘 동기화를 위해 Lema 서버로 전송될 수 있습니다. 모바일 언어 분석을 위한 텍스트, 페이지, 노트북, 주석은 기기의 로컬 라이브러리에 저장되며 Lema 서버와 동기화되지 않습니다.",
          "개인정보를 판매하거나 개인 맞춤 광고 또는 제3자 광고에 사용하지 않습니다.",
        ],
      },
      {
        heading: "5. 저장 및 보관",
        paragraphs: [
          "앱 설정, 인증 정보, 캐시된 가사, 다운로드한 언어 데이터, 페이지, 노트북, 주석은 사용자의 기기에 저장될 수 있습니다.",
          "Lema 서버의 계정 정보와 클라우드 즐겨찾기는 서비스 제공에 필요한 동안 또는 사용자가 해당 데이터나 계정을 삭제할 때까지 보관될 수 있습니다. 법률 및 보안상 필요한 경우는 예외입니다.",
        ],
      },
      {
        heading: "6. 삭제 및 통제",
        paragraphs: [
          "앱에서 저장 콘텐츠를 삭제할 수 있으며 프로필에서 계정을 삭제할 수 있습니다. 계정을 삭제해도 로컬 라이브러리는 유지됩니다. 앱 저장공간을 지우거나 앱을 제거하면 기기에 저장된 로컬 데이터를 삭제할 수 있습니다.",
          "Android 기기 설정에서 언제든지 권한과 특별 접근을 해제할 수 있습니다.",
        ],
      },
      {
        heading: "7. 보안",
        paragraphs: [
          "정보를 보호하기 위해 합리적인 조치를 사용하지만, 어떤 저장 및 전송 방식도 완전한 보안을 보장할 수는 없습니다.",
        ],
      },
      {
        heading: "8. 문의처",
        paragraphs: ["solmii.jeong@gmail.com"],
      },
    ],
  },
};

function PrivacyPage({
  copies,
  accountDeletionHref,
}: {
  copies: PrivacyCopy;
  accountDeletionHref?: string;
}) {
  const [locale, setLocale] = useState<PrivacyLocale>("en");
  const copy = copies[locale];

  return (
    <main style={pageStyle}>
      <div style={contentStyle}>
        <h1 className="font-body" style={titleStyle}>{copy.title}</h1>
        <div style={localeToggleRowStyle}>
          <button
            type="button"
            onClick={() => setLocale("en")}
            style={locale === "en" ? activeLocaleButtonStyle : localeButtonStyle}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => setLocale("ko")}
            style={locale === "ko" ? activeLocaleButtonStyle : localeButtonStyle}
          >
            KO
          </button>
        </div>
        <p style={paragraphStyle}>{copy.updatedAt}</p>
        <p style={paragraphStyle}>{copy.intro}</p>

        {copy.sections.map((section) => (
          <section key={section.heading}>
            <h2 style={sectionTitleStyle}>{section.heading}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph} style={paragraphStyle}>
                {paragraph}
              </p>
            ))}
          </section>
        ))}

        {accountDeletionHref ? (
          <a href={accountDeletionHref} style={accountDeletionLinkStyle}>
            Delete Lema account / Lema 계정 삭제
          </a>
        ) : null}
      </div>
    </main>
  );
}

const pageStyle: CSSProperties = {
  minHeight: "100vh",
  padding: "144px 24px 96px",
  background: "var(--app-page-bg)",
  color: "var(--app-text)",
};

const contentStyle: CSSProperties = {
  maxWidth: "760px",
  margin: "0 auto",
  wordBreak: "keep-all",
  overflowWrap: "break-word",
};

const titleStyle: CSSProperties = {
  fontSize: "2rem",
  fontWeight: 700,
  margin: "0 0 24px",
};

const localeToggleRowStyle: CSSProperties = {
  margin: "0 0 18px",
};

const localeButtonStyle: CSSProperties = {
  fontSize: "0.95rem",
  fontWeight: 400,
  margin: "0 12px 0 0",
};

const activeLocaleButtonStyle: CSSProperties = {
  ...localeButtonStyle,
  fontWeight: 700,
};

const sectionTitleStyle: CSSProperties = {
  fontSize: "1.25rem",
  fontWeight: 700,
  margin: "40px 0 14px",
};

const paragraphStyle: CSSProperties = {
  fontSize: "1rem",
  fontWeight: 400,
  margin: "0 0 14px",
};

const accountDeletionLinkStyle: CSSProperties = {
  display: "inline-block",
  marginTop: "28px",
  color: "#b91c1c",
  fontSize: "1rem",
  fontWeight: 700,
};

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <I18nProvider locale={initialLocale}>
      <BrowserRouter>
        <LandingRoutes />
      </BrowserRouter>
    </I18nProvider>
  </StrictMode>,
);
