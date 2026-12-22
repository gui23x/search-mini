import React from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ChevronDown,
  ChevronRight,
  Circle,
  Copy,
  Code2,
  Database,
  Download,
  BookOpen,
  Github,
  Globe,
  Instagram,
  Linkedin,
  Monitor,
  Moon,
  Palette,
  LoaderCircle,
  Settings,
  Sun,
  Upload,
  Plus,
  Snowflake,
  CloudRain,
} from "lucide-react";
import { useAppLogic } from "./hooks/useAppLogic";
import { themeClasses, ThemePreference } from "./constants/themeClasses";
import { webEngines, otherEngines } from "./constants/engines";

// Sub-componentes modulares desacoplados
import { SettingsPanel } from "./components/SettingsPanel";
import { NotesSettingsPanel } from "./components/NotesSettingsPanel";
import { MusicSection } from "./components/MusicSection";
import { WorkspaceSection } from "./components/WorkspaceSection";
import { NotesSection } from "./components/NotesSection";
import { ModalsContainer } from "./components/ModalsContainer";
import {
  calculateBasicMath,
  describeBasicMathInEnglish,
  looksLikeMathExpression,
} from "./utils/basicMath";

const isLikelyEnglish = (text: string): boolean => {
  const normalized = text.toLocaleLowerCase("en");
  if (/[áàâãéêíóôõúüç]/i.test(text)) return false;
  if (/\b(o|os|um|uma|uns|umas|de|da|dos|das|que|em|nos|nas|para|por|com|como|mais|não|sim|eu|você|ele|ela|nós|vocês|eles|elas|meu|minha|seu|sua|ser|estar|fazer|casa|obrigado|obrigada|quero|preciso|ajuda)\b/i.test(normalized)) {
    return false;
  }
  return /\b(the|is|are|was|were|be|been|being|have|has|had|do|does|did|a|an|and|or|but|if|then|what|how|where|when|why|who|which|this|that|these|those|with|for|from|to|of|in|on|at|my|your|his|her|their|our|hello|hi|thanks|thank|please|love|good|great|word|house|dog|cat|book|water|food|time|day|world|friend|work|car|music|happy|beautiful|computer|phone|help|translate|translation|meaning|apple|run|walk|fast|slow|small|large|big|red|blue|green|black|white|today|tomorrow|yesterday|morning|night|language|sentence|can|could|will|would|should|yes|sorry|goodbye|one|two|three|four|five|six|seven|eight|nine|ten|open|close|start|stop|go|come|eat|drink|sleep|read|write)\b/i.test(normalized);
};

const parenthesisColors = [
  "text-sky-400",
  "text-violet-400",
  "text-amber-400",
  "text-emerald-400",
  "text-rose-400",
  "text-cyan-400",
];

const renderMathExpression = (expression: string): React.ReactNode => {
  let depth = 0;
  return Array.from(expression).map((character, index) => {
    if (character === "(") {
      const color = parenthesisColors[depth % parenthesisColors.length];
      depth += 1;
      return <span key={index} className={color}>{character}</span>;
    }
    if (character === ")") {
      depth = Math.max(0, depth - 1);
      return <span key={index} className={parenthesisColors[depth % parenthesisColors.length]}>{character}</span>;
    }
    return character;
  });
};

type CurrencyRates = {
  rates: Record<"USD" | "EUR" | "GBP", number>;
  updatedAt: string;
};

export default function App() {
  const logic = useAppLogic();
  const tc = themeClasses[logic.currentAppliedTheme];
  const [isCreditsSubmenuOpen, setIsCreditsSubmenuOpen] = React.useState(false);
  const [isQuickGuideOpen, setIsQuickGuideOpen] = React.useState(false);
  const [showNotesLimitAlert, setShowNotesLimitAlert] = React.useState(false);
  const [translatedText, setTranslatedText] = React.useState("");
  const [translationSource, setTranslationSource] = React.useState("");
  const [isTranslationLoading, setIsTranslationLoading] = React.useState(false);
  const [translationError, setTranslationError] = React.useState("");
  const [translationActionMessage, setTranslationActionMessage] = React.useState("");
  const [currencyRates, setCurrencyRates] = React.useState<CurrencyRates | null>(null);
  const [isCurrencyLoading, setIsCurrencyLoading] = React.useState(false);
  const [currencyError, setCurrencyError] = React.useState("");
  const currencyRatesCache = React.useRef<CurrencyRates | null>(null);
  const menuSurfaceClass = `${tc.bg} ${
    logic.currentAppliedTheme === "light" ||
    logic.currentAppliedTheme === "pastel"
      ? "border-[#c2b3a3]"
      : "border-white/20"
  } transition-colors duration-500`;
  const menuItemHoverClass = `${tc.buttonHoverBg} ${tc.buttonHoverText} transition-colors cursor-pointer`;
  const selectedIndicatorClass =
    logic.currentAppliedTheme === "light" ||
    logic.currentAppliedTheme === "pastel"
      ? "before:bg-[#8a8a8a]"
      : "before:bg-white/80";
  const menuShadowClass =
    logic.currentAppliedTheme === "light" ||
    logic.currentAppliedTheme === "pastel"
      ? "shadow-lg shadow-[#5c5c5c]/10"
      : "shadow-lg shadow-black/20";
  const themeIcons: Record<ThemePreference, React.ReactNode> = {
    system: <Monitor className="h-[17px] w-[17px] opacity-70" />,
    light: <Sun className="h-[17px] w-[17px] opacity-70" />,
    dark: <Moon className="h-[17px] w-[17px] opacity-70" />,
    black: <Circle className="h-[17px] w-[17px] opacity-70" />,
    pastel: <Palette className="h-[17px] w-[17px] opacity-70" />,
  };
  const filteredWorkspaceCards = logic.workspaceCards.filter((card) =>
    card.title.toLowerCase().includes(logic.searchQuery.toLowerCase()),
  );
  const filteredNotes = logic.notesSearchMode === "title"
    ? logic.notes.filter((note) => note.title.toLowerCase().includes(logic.searchQuery.trim().toLowerCase()))
    : logic.notes;
  const isWebEngineSelected = webEngines.some(
    (engine) => engine.id === logic.activeEngineId,
  );
  const translationSourceQuery = logic.searchQuery.trim();
  const isMathExpression = looksLikeMathExpression(translationSourceQuery);
  const rawMathResult = isMathExpression
    ? calculateBasicMath(translationSourceQuery)
    : null;
  const mathResult =
    rawMathResult === null
      ? null
      : Number(rawMathResult.toPrecision(12));
  const mathEnglish =
    mathResult === null
      ? null
      : describeBasicMathInEnglish(translationSourceQuery, mathResult);
  const startsWithNumber = /^[\d.,]/.test(translationSourceQuery);
  const currencyMatch = translationSourceQuery.match(/^(?:R\$\s*|\$\s*)(\d+(?:[.,]\d+)?)$/i);
  const brlAmount = currencyMatch ? Number(currencyMatch[1].replace(",", ".")) : null;
  const showMathHelpers =
    logic.isMathCalculationEnabled &&
    isWebEngineSelected &&
    (/^(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(translationSourceQuery) || isMathExpression);
  const translationDirection = isLikelyEnglish(translationSourceQuery)
    ? "en|pt"
    : "pt|en";
  const showMathResult = logic.isMathCalculationEnabled && isMathExpression;
  const hasCurrentTranslation =
    translationSource !== "" && translationSource === translationSourceQuery;

  React.useEffect(() => {
    const source = logic.searchQuery.trim();
    if (looksLikeMathExpression(source)) {
      setTranslatedText("");
      setTranslationSource("");
      setIsTranslationLoading(false);
      setTranslationError("");
      setTranslationActionMessage("");
      return;
    }

    if (
      !logic.isEnglishTranslationEnabled ||
      !isWebEngineSelected ||
      /^(?:R\$\s*|\$\s*)\d/i.test(source) ||
      /^[\d.,]/.test(source) ||
      !source
    ) {
      setTranslatedText("");
      setTranslationSource("");
      setIsTranslationLoading(false);
      setTranslationError("");
      setTranslationActionMessage("");
      return;
    }

    let cancelled = false;
    const controller = new AbortController();
    setTranslatedText("");
    setTranslationSource("");
    setIsTranslationLoading(false);
    setTranslationError("");
    setTranslationActionMessage("");

    const timeout = window.setTimeout(async () => {
      setIsTranslationLoading(true);
      if (/^(.)\1*$/u.test(source)) {
        setTranslationError("Não foi possível traduzir.");
        setIsTranslationLoading(false);
        return;
      }

      try {
        const url = new URL("https://api.mymemory.translated.net/get");
        url.searchParams.set("q", source);
        url.searchParams.set("langpair", translationDirection);
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`Translation request failed (${response.status})`);
        }

        const data = (await response.json()) as {
          responseData?: { translatedText?: unknown };
          responseStatus?: number;
        };
        const result = data.responseData?.translatedText;
        if (
          data.responseStatus !== 200 ||
          typeof result !== "string" ||
          !result.trim()
        ) {
          throw new Error("Translation response did not contain a result");
        }
        if (cancelled) return;

        const decoded = new DOMParser().parseFromString(result, "text/html")
          .documentElement.textContent?.trim() || result.trim();
        setTranslatedText(decoded);
        setTranslationSource(source);
      } catch (error) {
        if (cancelled) return;
        console.error("Não foi possível traduzir a pesquisa.", error);
        setTranslationError("Não foi possível traduzir.");
      } finally {
        if (!cancelled) setIsTranslationLoading(false);
      }
    }, 400);

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [
    logic.isEnglishTranslationEnabled,
    logic.searchQuery,
    isWebEngineSelected,
    translationDirection,
  ]);

  React.useEffect(() => {
    if (brlAmount === null || !Number.isFinite(brlAmount)) {
      setIsCurrencyLoading(false);
      setCurrencyError("");
      return;
    }

    if (currencyRatesCache.current) {
      setCurrencyRates(currencyRatesCache.current);
      return;
    }

    const controller = new AbortController();
    let cancelled = false;
    const timeout = window.setTimeout(async () => {
      setIsCurrencyLoading(true);
      setCurrencyError("");
      try {
        const response = await fetch("https://open.er-api.com/v6/latest/BRL", {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`Currency request failed (${response.status})`);
        }

        const data = (await response.json()) as {
          result?: unknown;
          time_last_update_utc?: unknown;
          rates?: Record<string, unknown>;
        };
        const eur = data.rates?.EUR;
        const gbp = data.rates?.GBP;
        const usd = data.rates?.USD;
        if (
          data.result !== "success" ||
          typeof usd !== "number" ||
          typeof eur !== "number" ||
          typeof gbp !== "number" ||
          typeof data.time_last_update_utc !== "string"
        ) {
          throw new Error("Currency response did not contain valid rates");
        }

        const result: CurrencyRates = {
          rates: { USD: usd, EUR: eur, GBP: gbp },
          updatedAt: data.time_last_update_utc,
        };
        if (cancelled) return;
        currencyRatesCache.current = result;
        setCurrencyRates(result);
      } catch (error) {
        if (cancelled) return;
        console.error("Não foi possível consultar a cotação das moedas.", error);
        setCurrencyError("Não foi possível carregar as cotações.");
      } finally {
        if (!cancelled) setIsCurrencyLoading(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [brlAmount]);

  const appendMathToken = (token: string) => {
    const input = logic.searchInputRef.current;
    const start = input?.selectionStart ?? logic.searchQuery.length;
    const end = input?.selectionEnd ?? logic.searchQuery.length;
    const addition = ["+", "-", "×", "÷", "^"].includes(token)
      ? ` ${token} `
      : token;
    const nextQuery =
      logic.searchQuery.slice(0, start) + addition + logic.searchQuery.slice(end);
    logic.setSearchQuery(nextQuery);
    window.requestAnimationFrame(() => {
      input?.focus();
      input?.setSelectionRange(start + addition.length, start + addition.length);
    });
  };

  const searchWithTranslation = () => {
    if (!hasCurrentTranslation || !translatedText) return;
    window.location.href =
      logic.currentActiveEngine.url + encodeURIComponent(translatedText);
  };

  const copyTranslation = async () => {
    if (!hasCurrentTranslation || !translatedText) return;
    try {
      await navigator.clipboard.writeText(translatedText);
      setTranslationActionMessage("Tradução copiada.");
    } catch (error) {
      console.error("Não foi possível copiar a tradução.", error);
      setTranslationActionMessage("Não foi possível copiar a tradução.");
    }
  };
  const selectEngine = (engineId: string) => {
    logic.setActiveEngineId(engineId);
    logic.setIsAiMode(false);
    setShowNotesLimitAlert(false);
    logic.setIsMenuOpen(false);
    logic.setIsSubmenuOpen(false);
    logic.setIsThemeSubmenuOpen(false);
    logic.setIsDataSubmenuOpen(false);
    setIsCreditsSubmenuOpen(false);
  };
  const isTouchInput = () =>
    typeof window !== "undefined" && window.matchMedia("(hover: none)").matches;
  const addNote = () => {
    if (logic.notes.filter((note) => !note.content.trim()).length >= 2) {
      setShowNotesLimitAlert(true);
      return;
    }
    setShowNotesLimitAlert(false);
    logic.setNotes((previous) => [
      ...previous,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        title: "Nova nota",
        content: "",
      },
    ]);
    logic.setSearchQuery("");
  };

  return (
    <div
      className={`min-h-screen overflow-x-hidden transition-colors duration-500 ${tc.bg} ${tc.text} ${tc.selection}`}
    >
      <input
        type="file"
        accept=".json"
        ref={logic.fileInputRef}
        onChange={logic.handleImportData}
        className="hidden"
      />

      {logic.christmasEnabled && (
        <div className="weather-particles snow-particles" aria-hidden="true">
          {Array.from({ length: 45 }, (_, index) => (
            <span
              key={index}
              style={{
                left: `${(index * 37 + 11) % 100}%`,
                animationDelay: `${-((index * 0.83) % 12)}s`,
                animationDuration: `${9 + (index % 7)}s`,
                opacity: 0.25 + (index % 5) * 0.1,
              }}
            >
              *
            </span>
          ))}
        </div>
      )}

      {logic.rainEnabled && (
        <div className="weather-particles rain-particles" aria-hidden="true">
          {Array.from({ length: 60 }, (_, index) => (
            <span
              key={index}
              style={{
                left: `${(index * 43 + 7) % 100}%`,
                width: `${0.5 + (index % 3) * 0.25}px`,
                height: `${3 + (index % 5)}px`,
                animationDelay: `${-((index * 0.71) % 6)}s`,
                animationDuration: `${3.2 + (index % 6) * 0.38}s`,
                opacity: 0.12 + (index % 5) * 0.035,
              }}
            />
          ))}
        </div>
      )}

      <motion.main
        layout
        transition={{ layout: { duration: 0.38, ease: [0.25, 1, 0.5, 1] } }}
        className={`flex flex-col items-center p-4 relative ${logic.activeEngineId === "notes" ? "max-sm:h-[100dvh] max-sm:min-h-0 max-sm:overflow-hidden" : "min-h-screen"}`}
      >
        <motion.div
          layout
          className={`w-full flex justify-center ${logic.musicBackgroundEnabled && logic.activeEngineId !== "music" ? "z-[90]" : "z-50"} ${logic.activeEngineId === "workspace" || logic.activeEngineId === "music" || logic.activeEngineId === "notes" ? "mt-12 sm:mt-20 mb-8" : "mt-[45vh] -translate-y-1/2 mb-0"}`}
        >
          <motion.div
            layout
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ layout: { duration: 0.7, ease: [0.25, 1, 0.5, 1] } }}
            className="relative w-full max-w-[480px] flex flex-col items-center"
          >
            <div className="w-[90%] sm:w-[85%] flex items-center gap-2 transition-all duration-500 relative z-20 focus-within:w-full focus-within:-translate-y-0.5">
              <form
                onSubmit={logic.executeSearch}
                className={`search-box flex-1 flex items-center rounded-[14px] px-3.5 py-2 backdrop-blur-xl transition-all duration-500 ${tc.searchBoxBg} ${tc.searchBoxBorder} ${tc.searchBoxFocusBg} ${tc.searchBoxFocusBorder} ${tc.searchBoxShadow} border`}
              >
                <div className="relative z-[220]" ref={logic.menuContainerRef}>
                  <button
                    type="button"
                    aria-expanded={logic.isMenuOpen}
                    aria-haspopup="menu"
                    onClick={() => {
                      logic.setIsMenuOpen(!logic.isMenuOpen);
                      logic.setIsSubmenuOpen(false);
                      logic.setIsThemeSubmenuOpen(false);
                      logic.setIsDataSubmenuOpen(false);
                      setIsCreditsSubmenuOpen(false);
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all text-[0.85rem] font-medium ${tc.buttonText} ${tc.buttonHoverBg} ${tc.buttonHoverText}`}
                  >
                    <span>{logic.currentActiveEngine.name}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 opacity-60 transition-transform ${logic.isMenuOpen ? "rotate-180" : ""}`}
                    />
                  </button>

                  <AnimatePresence>
                    {logic.isMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        role="menu"
                        className={`absolute top-[calc(100%+10px)] -left-3.5 z-[200] w-[min(218px,calc(100vw-16px))] rounded-[20px] border p-2.5 ${menuShadowClass} ${menuSurfaceClass}`}
                      >
                        <div
                          className="relative"
                          onMouseEnter={() => {
                            if (!isTouchInput()) logic.setIsSubmenuOpen(true);
                          }}
                          onMouseLeave={() => {
                            if (!isTouchInput()) logic.setIsSubmenuOpen(false);
                          }}
                        >
                          <button
                            type="button"
                            aria-haspopup="menu"
                            aria-expanded={logic.isSubmenuOpen}
                            onFocus={() => {
                              if (!isTouchInput()) logic.setIsSubmenuOpen(true);
                            }}
                            onClick={() => {
                              if (isTouchInput()) {
                                logic.setIsSubmenuOpen(!logic.isSubmenuOpen);
                              }
                            }}
                            className={`relative w-full flex items-center justify-between px-3 py-2.5 pl-4 text-left text-[0.85rem] rounded-xl ${isWebEngineSelected ? `${tc.text} ${tc.channelCardSelectedBg}` : tc.buttonText} ${menuItemHoverClass} focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-1 focus-visible:outline-current before:absolute before:left-2 before:top-2 before:bottom-2 before:w-1 before:rounded-full ${isWebEngineSelected ? selectedIndicatorClass : "before:bg-transparent"}`}
                          >
                            <span className="flex min-w-0 items-center gap-2.5">
                              <Globe className="h-[17px] w-[17px] shrink-0 opacity-70" />
                              <span className="flex min-w-0 flex-col items-start">
                                <span>Web</span>
                                {isWebEngineSelected && (
                                  <span className="text-[0.68rem] opacity-55">
                                    {logic.currentActiveEngine.name}
                                  </span>
                                )}
                              </span>
                            </span>
                            <ChevronRight className="h-[17px] w-[17px] opacity-50" />
                          </button>
                          <AnimatePresence>
                            {logic.isSubmenuOpen && (
                              <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="absolute left-0 top-full z-[210] w-[min(236px,calc(100vw-24px))] pt-1.5 sm:left-full sm:top-0 sm:pt-0 sm:pl-4"
                              >
                                <div
                                  role="menu"
                                  className={`rounded-[18px] border p-1.5 ${menuShadowClass} ${menuSurfaceClass}`}
                                >
                                  {webEngines.map((engine) => {
                                    const selected =
                                      logic.activeEngineId === engine.id;
                                    return (
                                      <button
                                        key={engine.id}
                                        type="button"
                                        role="menuitem"
                                        onClick={() => selectEngine(engine.id)}
                                        className={`relative w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[0.8rem] ${selected ? `${tc.text} ${tc.channelCardSelectedBg} font-medium` : tc.buttonText} ${menuItemHoverClass} focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-1 focus-visible:outline-current before:absolute before:left-2 before:top-2 before:bottom-2 before:w-1 before:rounded-full ${selected ? selectedIndicatorClass : "before:bg-transparent"} [&>svg]:h-[17px] [&>svg]:w-[17px]`}
                                      >
                                        {engine.icon}
                                        {engine.name}
                                      </button>
                                    );
                                  })}
                                  <div
                                    className={`my-1.5 border-t ${tc.settingsDivider}`}
                                  />
                                  <button
                                    type="button"
                                    role="menuitemcheckbox"
                                    aria-checked={logic.isEnglishTranslationEnabled}
                                    onClick={() =>
                                      logic.setIsEnglishTranslationEnabled(
                                        !logic.isEnglishTranslationEnabled,
                                      )
                                    }
                                    className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-[0.76rem] ${tc.buttonText} ${menuItemHoverClass} focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-1 focus-visible:outline-current`}
                                  >
                                    <span className="min-w-0">
                                      <span className="block">Tradução automática</span>
                                      <span className="block text-[0.66rem] opacity-55">
                                        {logic.isEnglishTranslationEnabled
                                          ? "Português ↔ inglês"
                                          : "Desativado"}
                                      </span>
                                    </span>
                                    <span
                                      aria-hidden="true"
                                      className={`relative h-4 w-8 shrink-0 rounded-full transition-colors ${logic.isEnglishTranslationEnabled ? tc.settingsToggleBgOn : tc.settingsToggleBgOff}`}
                                    >
                                      <span
                                        className={`absolute top-0.5 h-3 w-3 rounded-full ${tc.settingsToggleCircleBg} transition-all ${logic.isEnglishTranslationEnabled ? "left-[17px]" : "left-0.5"}`}
                                      />
                                    </span>
                                  </button>
                                  <button
                                    type="button"
                                    role="menuitemcheckbox"
                                    aria-checked={logic.isMathCalculationEnabled}
                                    onClick={() =>
                                      logic.setIsMathCalculationEnabled(
                                        !logic.isMathCalculationEnabled,
                                      )
                                    }
                                    className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-[0.76rem] ${tc.buttonText} ${menuItemHoverClass} focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-1 focus-visible:outline-current`}
                                  >
                                    <span className="min-w-0">
                                      <span className="block">Cálculos</span>
                                      <span className="block text-[0.66rem] opacity-55">
                                        {logic.isMathCalculationEnabled
                                          ? "Ativado"
                                          : "Desativado"}
                                      </span>
                                    </span>
                                    <span
                                      aria-hidden="true"
                                      className={`relative h-4 w-8 shrink-0 rounded-full transition-colors ${logic.isMathCalculationEnabled ? tc.settingsToggleBgOn : tc.settingsToggleBgOff}`}
                                    >
                                      <span
                                        className={`absolute top-0.5 h-3 w-3 rounded-full ${tc.settingsToggleCircleBg} transition-all ${logic.isMathCalculationEnabled ? "left-[17px]" : "left-0.5"}`}
                                      />
                                    </span>
                                  </button>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>

                        {otherEngines.map((engine) => {
                          const selected = logic.activeEngineId === engine.id;
                          return (
                            <button
                              key={engine.id}
                              type="button"
                              role="menuitem"
                              onClick={() => selectEngine(engine.id)}
                              className={`relative w-full flex items-center gap-2.5 px-3 py-2.5 pl-4 text-left text-[0.85rem] rounded-xl ${selected ? `${tc.text} ${tc.channelCardSelectedBg} font-medium` : tc.buttonText} ${menuItemHoverClass} focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-1 focus-visible:outline-current before:absolute before:left-2 before:top-2 before:bottom-2 before:w-1 before:rounded-full ${selected ? selectedIndicatorClass : "before:bg-transparent"} [&>svg]:h-[17px] [&>svg]:w-[17px]`}
                            >
                              {engine.icon}
                              {engine.name}
                            </button>
                          );
                        })}

                        <div
                          className={`my-2 border-t ${tc.settingsDivider}`}
                        />
                        <div
                          className="relative"
                          onMouseEnter={() => {
                            if (!isTouchInput())
                              logic.setIsThemeSubmenuOpen(true);
                          }}
                          onMouseLeave={() => {
                            if (!isTouchInput())
                              logic.setIsThemeSubmenuOpen(false);
                          }}
                        >
                          <button
                            type="button"
                            aria-haspopup="menu"
                            aria-expanded={logic.isThemeSubmenuOpen}
                            onFocus={() => {
                              if (!isTouchInput())
                                logic.setIsThemeSubmenuOpen(true);
                            }}
                            onClick={() => {
                              if (isTouchInput()) {
                                logic.setIsThemeSubmenuOpen(
                                  !logic.isThemeSubmenuOpen,
                                );
                              }
                            }}
                            className={`flex w-full items-center justify-between px-3 py-2.5 text-left text-[0.85rem] rounded-xl ${tc.buttonText} ${menuItemHoverClass} focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-1 focus-visible:outline-current`}
                          >
                            <span className="flex items-center gap-2.5">
                              <Palette className="h-[17px] w-[17px] opacity-70" />
                              <span>Tema</span>
                            </span>
                            <ChevronRight className="h-[17px] w-[17px] opacity-50" />
                          </button>
                          <AnimatePresence>
                            {logic.isThemeSubmenuOpen && (
                              <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="absolute left-0 top-full z-[210] w-[min(190px,calc(100vw-24px))] pt-1.5 sm:left-full sm:top-0 sm:w-[190px] sm:pt-0 sm:pl-4"
                              >
                                <div
                                  role="menu"
                                  className={`rounded-[18px] border p-1.5 ${menuShadowClass} ${menuSurfaceClass}`}
                                >
                                  {(
                                    [
                                      "system",
                                      "light",
                                      "dark",
                                      "black",
                                      "pastel",
                                    ] as ThemePreference[]
                                  ).map((t) => (
                                    <button
                                      key={t}
                                      type="button"
                                      onClick={() => {
                                        logic.setThemePreference(t);
                                        logic.setIsMenuOpen(false);
                                        logic.setIsThemeSubmenuOpen(false);
                                      }}
                                      className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[0.8rem] ${logic.themePreference === t ? `${tc.text} font-medium` : tc.buttonText} ${menuItemHoverClass} focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-1 focus-visible:outline-current [&>svg]:h-[17px] [&>svg]:w-[17px]`}
                                    >
                                      {themeIcons[t]}
                                      {t}
                                    </button>
                                  ))}
                                  <div className={`my-1.5 border-t ${tc.settingsDivider}`} />
                                  <button
                                    type="button"
                                    role="menuitemcheckbox"
                                    aria-checked={logic.christmasEnabled}
                                    onClick={() => {
                                      logic.setChristmasEnabled(!logic.christmasEnabled);
                                      if (!logic.christmasEnabled) logic.setRainEnabled(false);
                                    }}
                                    className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-[0.8rem] ${tc.buttonText} ${menuItemHoverClass} focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-1 focus-visible:outline-current`}
                                  >
                                    <span className="flex items-center gap-2.5">
                                      <Snowflake className="h-[17px] w-[17px] opacity-70" />
                                      Natal
                                    </span>
                                    <span
                                      aria-hidden="true"
                                      className={`relative h-4 w-8 shrink-0 rounded-full transition-colors ${logic.christmasEnabled ? tc.settingsToggleBgOn : tc.settingsToggleBgOff}`}
                                    >
                                      <span className={`absolute top-0.5 h-3 w-3 rounded-full ${tc.settingsToggleCircleBg} transition-all ${logic.christmasEnabled ? "left-[17px]" : "left-0.5"}`} />
                                    </span>
                                  </button>
                                  <button
                                    type="button"
                                    role="menuitemcheckbox"
                                    aria-checked={logic.rainEnabled}
                                    onClick={() => {
                                      logic.setRainEnabled(!logic.rainEnabled);
                                      if (!logic.rainEnabled) logic.setChristmasEnabled(false);
                                    }}
                                    className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-[0.8rem] ${tc.buttonText} ${menuItemHoverClass} focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-1 focus-visible:outline-current`}
                                  >
                                    <span className="flex items-center gap-2.5">
                                      <CloudRain className="h-[17px] w-[17px] opacity-70" />
                                      Chuva
                                    </span>
                                    <span
                                      aria-hidden="true"
                                      className={`relative h-4 w-8 shrink-0 rounded-full transition-colors ${logic.rainEnabled ? tc.settingsToggleBgOn : tc.settingsToggleBgOff}`}
                                    >
                                      <span className={`absolute top-0.5 h-3 w-3 rounded-full ${tc.settingsToggleCircleBg} transition-all ${logic.rainEnabled ? "left-[17px]" : "left-0.5"}`} />
                                    </span>
                                  </button>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>

                        <div
                          className="relative"
                          onMouseEnter={() => {
                            if (!isTouchInput())
                              logic.setIsDataSubmenuOpen(true);
                          }}
                          onMouseLeave={() => {
                            if (!isTouchInput())
                              logic.setIsDataSubmenuOpen(false);
                          }}
                        >
                          <button
                            type="button"
                            aria-haspopup="menu"
                            aria-expanded={logic.isDataSubmenuOpen}
                            onFocus={() => {
                              if (!isTouchInput())
                                logic.setIsDataSubmenuOpen(true);
                            }}
                            onClick={() => {
                              if (isTouchInput()) {
                                logic.setIsDataSubmenuOpen(
                                  !logic.isDataSubmenuOpen,
                                );
                              }
                            }}
                            className={`flex w-full items-center justify-between px-3 py-2.5 text-left text-[0.85rem] rounded-xl ${tc.buttonText} ${menuItemHoverClass} focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-1 focus-visible:outline-current`}
                          >
                            <span className="flex items-center gap-2.5">
                              <Database className="h-[17px] w-[17px] opacity-70" />
                              <span>Data</span>
                            </span>
                            <ChevronRight className="h-[17px] w-[17px] opacity-50" />
                          </button>
                          <AnimatePresence>
                            {logic.isDataSubmenuOpen && (
                              <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="absolute left-0 top-full z-[210] w-[min(140px,calc(100vw-24px))] pt-1.5 sm:left-full sm:top-0 sm:w-[140px] sm:pt-0 sm:pl-4"
                              >
                                <div
                                  role="menu"
                                  className={`rounded-[18px] border p-1.5 ${menuShadowClass} ${menuSurfaceClass}`}
                                >
                                  <button
                                    type="button"
                                    onClick={logic.handleExportData}
                                    className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[0.8rem] ${tc.buttonText} ${menuItemHoverClass} focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-1 focus-visible:outline-current [&>svg]:h-[17px] [&>svg]:w-[17px]`}
                                  >
                                    <Download className="opacity-70" />
                                    Exportar
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      logic.fileInputRef.current?.click()
                                    }
                                    className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[0.8rem] ${tc.buttonText} ${menuItemHoverClass} focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-1 focus-visible:outline-current [&>svg]:h-[17px] [&>svg]:w-[17px]`}
                                  >
                                    <Upload className="opacity-70" />
                                    Importar
                                  </button>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>

                        <div
                          className={`my-2 border-t ${tc.settingsDivider}`}
                        />
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setIsQuickGuideOpen(true);
                            logic.setIsMenuOpen(false);
                            logic.setIsSubmenuOpen(false);
                            logic.setIsThemeSubmenuOpen(false);
                            logic.setIsDataSubmenuOpen(false);
                            setIsCreditsSubmenuOpen(false);
                          }}
                          className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[0.8rem] ${tc.buttonText} ${menuItemHoverClass} focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-1 focus-visible:outline-current`}
                        >
                          <BookOpen className="h-[17px] w-[17px] opacity-70" />
                          Guia
                        </button>
                        <div
                          className={`my-2 border-t ${tc.settingsDivider}`}
                        />
                        <div
                          className="relative"
                          onMouseEnter={() => {
                            if (!isTouchInput()) setIsCreditsSubmenuOpen(true);
                          }}
                          onMouseLeave={() => {
                            if (!isTouchInput()) setIsCreditsSubmenuOpen(false);
                          }}
                        >
                          <button
                            type="button"
                            aria-haspopup="menu"
                            aria-expanded={isCreditsSubmenuOpen}
                            onFocus={() => {
                              if (!isTouchInput())
                                setIsCreditsSubmenuOpen(true);
                            }}
                            onClick={() => {
                              if (isTouchInput()) {
                                setIsCreditsSubmenuOpen(!isCreditsSubmenuOpen);
                              }
                            }}
                            className={`w-full flex items-center justify-between rounded-xl px-3 py-2.5 text-left text-[0.8rem] ${tc.buttonText} ${menuItemHoverClass} focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-1 focus-visible:outline-current`}
                          >
                            <span className="flex items-center gap-2.5">
                              <Code2 className="h-[17px] w-[17px] opacity-70" />
                              <span>
                                <span className="block text-[0.68rem] opacity-55">
                                  Desenvolvido por
                                </span>
                                <span className={`block ${tc.text}`}>
                                  Gui23x
                                </span>
                              </span>
                            </span>
                            <ChevronRight className="h-[17px] w-[17px] opacity-50" />
                          </button>
                          <AnimatePresence>
                            {isCreditsSubmenuOpen && (
                              <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="absolute left-0 top-full z-[210] w-[min(174px,calc(100vw-24px))] pt-1.5 sm:left-full sm:top-0 sm:w-[174px] sm:pt-0 sm:pl-4"
                              >
                                <div
                                  role="menu"
                                  className={`rounded-[18px] border p-1.5 ${menuShadowClass} ${menuSurfaceClass}`}
                                >
                                  <a
                                    role="menuitem"
                                    href="https://github.com/gui23x"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-[0.8rem] ${tc.buttonText} ${menuItemHoverClass} focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-1 focus-visible:outline-current [&>svg]:h-[17px] [&>svg]:w-[17px]`}
                                  >
                                    <Github className="h-4 w-4" />
                                    GitHub
                                  </a>
                                  <a
                                    role="menuitem"
                                    href="https://www.instagram.com/dsngui"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-[0.8rem] ${tc.buttonText} ${menuItemHoverClass} focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-1 focus-visible:outline-current [&>svg]:h-[17px] [&>svg]:w-[17px]`}
                                  >
                                    <Instagram className="h-4 w-4" />
                                    Instagram
                                  </a>
                                  <a
                                    role="menuitem"
                                    href="https://www.linkedin.com/in/guilherme-gomes-da-silva/?locale=en"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-[0.8rem] ${tc.buttonText} ${menuItemHoverClass} focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-1 focus-visible:outline-current [&>svg]:h-[17px] [&>svg]:w-[17px]`}
                                  >
                                    <Linkedin className="h-4 w-4" />
                                    LinkedIn
                                  </a>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className={`w-px h-[18px] mx-2.5 ${tc.divider}`} />

                <input
                  ref={logic.searchInputRef}
                  type="text"
                  value={logic.searchQuery}
                  onChange={(e) => {
                    logic.setSearchQuery(e.target.value);
                    if (logic.activeEngineId === "music")
                      logic.setMusicInputError("");
                  }}
                  autoComplete="off"
                  spellCheck="false"
                  placeholder={
                    logic.activeEngineId === "music"
                      ? "Cole uma URL do YouTube para adicionar música..."
                      : logic.activeEngineId === "notes"
                        ? logic.notesSearchMode === "title" ? "Pesquisar pelo título das notas..." : `Pesquisar no ${webEngines.find((engine) => engine.id === logic.lastSearchEngineId)?.name || "Google"}...`
                      : `Pesquisar no ${logic.currentActiveEngine.name}...`
                  }
                  className={`flex-1 bg-transparent border-none outline-none text-[0.95rem] ${tc.text} ${tc.inputPlaceholder} w-full`}
                />

                <div className="flex items-center ml-1 gap-1">
                  {logic.activeEngineId === "music" && (
                    <>
                      <button
                        type="submit"
                        aria-label="Adicionar música à playlist"
                        title="Adicionar música à playlist"
                        className={`flex items-center justify-center rounded-lg p-1.5 transition-colors ${tc.buttonText} ${tc.buttonHoverBg} ${tc.buttonHoverText}`}
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => logic.setShowSettingsPanel(!logic.showSettingsPanel)}
                        aria-label="Configurações de música"
                        aria-expanded={logic.showSettingsPanel}
                        title="Configurações"
                        className={`flex items-center justify-center rounded-lg p-1.5 transition-colors ${tc.buttonText} ${tc.buttonHoverBg} ${tc.buttonHoverText}`}
                      >
                        <Settings className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </div>
              </form>

              {logic.activeEngineId === "notes" && (
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={addNote}
                    className={`flex h-[42px] w-[42px] items-center justify-center rounded-[14px] border backdrop-blur-xl transition-all hover:-translate-y-0.5 ${tc.searchBoxBg} ${tc.searchBoxBorder} ${tc.buttonText} ${tc.buttonHoverBg}`}
                    title="Adicionar nota"
                    aria-label="Adicionar nova nota"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => logic.setShowSettingsPanel(!logic.showSettingsPanel)}
                    className={`flex h-[42px] w-[42px] items-center justify-center rounded-[14px] border backdrop-blur-xl transition-all hover:-translate-y-0.5 ${tc.searchBoxBg} ${tc.searchBoxBorder} ${tc.buttonText} ${tc.buttonHoverBg}`}
                    title="Configurações"
                    aria-label="Configurar notas"
                    aria-expanded={logic.showSettingsPanel}
                  >
                    <Settings className="h-4 w-4" />
                  </button>
                </div>
              )}

              {logic.activeEngineId === "workspace" && (
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      logic.setCardFormData({
                        title: "",
                        url: "",
                        icon: "",
                        image: "",
                        imageLight: "",
                        imageDark: "",
                        dynamicImages: false,
                      });
                      logic.setEditingCardId(null);
                      logic.setWorkspaceModalOpen(true);
                    }}
                    className={`flex items-center justify-center w-[42px] h-[42px] rounded-[14px] backdrop-blur-xl transition-all border hover:-translate-y-0.5 ${tc.searchBoxBg} ${tc.searchBoxBorder} ${tc.buttonText} ${tc.buttonHoverBg}`}
                    title="Adicionar card"
                    aria-label="Adicionar card ao workspace"
                  >
                    <Plus className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      logic.setShowSettingsPanel(!logic.showSettingsPanel)
                    }
                    className={`flex items-center justify-center w-[42px] h-[42px] rounded-[14px] backdrop-blur-xl transition-all border hover:-translate-y-0.5 ${tc.searchBoxBg} ${tc.searchBoxBorder} ${tc.buttonText} ${tc.buttonHoverBg}`}
                    title="Configurações"
                    aria-label="Abrir configurações"
                  >
                    <Settings className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            <AnimatePresence>
              {showMathHelpers && (
                <motion.div
                  initial={{ opacity: 0, y: -6, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: "auto" }}
                  exit={{ opacity: 0, y: -4, height: 0 }}
                  className={`mt-2 flex w-[90%] flex-wrap items-center justify-center gap-2 sm:w-[85%] ${tc.buttonText}`}
                  aria-label="Operações matemáticas disponíveis"
                >
                  <span className="basis-full text-center text-sm opacity-70">Operações matemáticas</span>
                  {[
                    ["+", "Somar"],
                    ["−", "Subtrair"],
                    ["×", "Multiplicar"],
                    ["÷", "Dividir"],
                    ["%", "Porcentagem"],
                    ["(", "Abrir parêntese"],
                    [")", "Fechar parêntese"],
                    ["^", "Elevar"],
                    [",", "Decimal"],
                  ].map(([token, label]) => (
                    <button
                      key={token}
                      type="button"
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => appendMathToken(token === "−" ? "-" : token === "÷" ? "÷" : token)}
                      title={label}
                      aria-label={label}
                      className={`h-10 min-w-10 rounded-lg border px-3 text-base font-semibold transition-colors ${tc.searchBoxBorder} ${tc.buttonHoverBg} ${tc.buttonHoverText}`}
                    >
                      {token}
                    </button>
                  ))}
                  {translationSourceQuery.includes("(") && (
                    <span className="basis-full text-center text-sm">
                      {renderMathExpression(translationSourceQuery)}
                    </span>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {brlAmount !== null && isWebEngineSelected && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.98, height: 0 }}
                  animate={{ opacity: 1, y: 0, scale: 1, height: "auto" }}
                  exit={{ opacity: 0, y: -6, scale: 0.99, height: 0 }}
                  className={`mt-2 w-[90%] self-center rounded-xl border px-3 py-2 sm:w-[85%] ${tc.searchBoxBg} ${tc.searchBoxBorder}`}
                  aria-live="polite"
                >
                  <div className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-4">
                    {(["BRL", "USD", "EUR", "GBP"] as const).map((currency) => {
                      const amount = currency === "BRL"
                        ? brlAmount
                        : currencyRates
                          ? brlAmount * currencyRates.rates[currency]
                          : null;
                      return (
                        <div key={currency} className="min-w-0">
                          <span className={`block text-[0.65rem] uppercase tracking-wide ${tc.buttonText}`}>
                            {currency}
                          </span>
                          <strong className={`block truncate text-sm ${tc.text}`}>
                            {amount === null
                              ? "—"
                              : new Intl.NumberFormat("pt-BR", {
                                  style: "currency",
                                  currency,
                                }).format(amount)}
                          </strong>
                        </div>
                      );
                    })}
                  </div>
                  <div className={`mt-2 text-[0.65rem] ${tc.buttonText}`} role="status">
                    {isCurrencyLoading
                      ? "Consultando cotação..."
                      : currencyError
                        ? currencyError
                        : currencyRates
                          ? `Última atualização da fonte: ${new Date(currencyRates.updatedAt).toLocaleString("pt-BR")}`
                          : ""}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {(showMathResult ||
                (logic.isEnglishTranslationEnabled &&
                  !startsWithNumber &&
                  !isMathExpression &&
                  brlAmount === null)) &&
                isWebEngineSelected &&
                translationSourceQuery && (
                  <motion.div
                    layout
                    initial={{ opacity: 0, y: -8, scale: 0.98, height: 0 }}
                    animate={{ opacity: 1, y: 0, scale: 1, height: "auto" }}
                    exit={{ opacity: 0, y: -6, scale: 0.99, height: 0 }}
                    transition={{
                      type: "spring",
                      stiffness: 420,
                      damping: 34,
                      mass: 0.7,
                      opacity: { duration: 0.2 },
                    }}
                    className={`mt-2 w-[90%] self-center overflow-hidden rounded-xl border px-3 py-2 sm:w-[85%] ${tc.searchBoxBg} ${tc.searchBoxBorder}`}
                    aria-live="polite"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                      <div className="min-w-0 flex-1">
                        <AnimatePresence mode="wait" initial={false}>
                          <motion.div
                            key={
                              showMathResult
                                ? mathResult === null
                                  ? "math-error"
                                  : `math-${mathResult}`
                                : isTranslationLoading
                                  ? "loading"
                                  : translationError
                                    ? "translation-error"
                                    : hasCurrentTranslation
                                      ? `translation-${translatedText}`
                                      : "translation-waiting"
                            }
                            initial={{ opacity: 0, y: 5, filter: "blur(4px)" }}
                            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                            exit={{ opacity: 0, y: -3, filter: "blur(3px)" }}
                            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                          >
                            {showMathResult ? (
                              mathResult === null ? (
                                <span className="text-sm text-red-400">
                                  Não foi possível calcular.
                                </span>
                              ) : (
                                <div className="flex flex-wrap items-baseline gap-2 text-sm">
                                  <span className={tc.buttonText}>
                                    {renderMathExpression(translationSourceQuery)} =
                                  </span>
                                  <strong className={`text-base ${tc.text}`}>
                                    {mathResult.toLocaleString("pt-BR", {
                                      maximumFractionDigits: 10,
                                    })}
                                  </strong>
                                  {mathEnglish && (
                                    <span className={`basis-full text-sm ${tc.buttonText}`}>
                                      {mathEnglish}
                                    </span>
                                  )}
                                </div>
                              )
                            ) : isTranslationLoading ? (
                              <span className={`flex items-center gap-2 text-sm ${tc.buttonText}`}>
                                <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                                Traduzindo...
                              </span>
                            ) : translationError ? (
                              <span className="text-sm text-red-400">
                                {translationError}
                              </span>
                            ) : hasCurrentTranslation ? (
                              <div>
                                <span className={`mb-1 block text-[0.65rem] uppercase tracking-wide ${tc.buttonText}`}>
                                  Tradução para {translationDirection === "en|pt" ? "português" : "inglês"}
                                </span>
                                <button
                                  type="button"
                                  onClick={searchWithTranslation}
                                  title="Pesquisar usando a tradução"
                                  className={`block w-full whitespace-normal break-words text-left text-sm transition-opacity hover:opacity-70 ${tc.text}`}
                                >
                                  {translatedText}
                                </button>
                              </div>
                            ) : (
                              <span className={`text-sm ${tc.buttonText}`}>
                                Preparando tradução...
                              </span>
                            )}
                          </motion.div>
                        </AnimatePresence>
                        {translationActionMessage && (
                          <span className={`mt-1 block text-xs ${tc.buttonText}`}>
                            {translationActionMessage}
                          </span>
                        )}
                      </div>
                      {!showMathResult && hasCurrentTranslation && (
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={copyTranslation}
                            title="Copiar tradução"
                            aria-label="Copiar tradução"
                            className={`rounded-lg p-1.5 transition-colors ${tc.buttonText} ${tc.buttonHoverBg} ${tc.buttonHoverText}`}
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
            </AnimatePresence>

            <AnimatePresence>
              {logic.showSettingsPanel && logic.activeEngineId === "workspace" ? (
                <SettingsPanel
                  tc={tc}
                  activeEngineId={logic.activeEngineId}
                  isMonochromeMode={logic.isMonochromeMode}
                  setIsMonochromeMode={logic.setIsMonochromeMode}
                  workspaceSearchFallback={logic.workspaceSearchFallback}
                  setWorkspaceSearchFallback={logic.setWorkspaceSearchFallback}
                  setShowSettingsPanel={logic.setShowSettingsPanel}
                />
              ) : logic.showSettingsPanel && logic.activeEngineId === "notes" ? (
                <NotesSettingsPanel
                  tc={tc}
                  notesSearchMode={logic.notesSearchMode}
                  setNotesSearchMode={logic.setNotesSearchMode}
                  noteSize={logic.noteSize}
                  setNoteSize={logic.setNoteSize}
                  setShowSettingsPanel={logic.setShowSettingsPanel}
                />
              ) : logic.showSettingsPanel && logic.activeEngineId === "music" ? (
                <SettingsPanel
                  tc={tc}
                  activeEngineId={logic.activeEngineId}
                  isMonochromeMode={logic.isMonochromeMode}
                  setIsMonochromeMode={logic.setIsMonochromeMode}
                  workspaceSearchFallback={logic.workspaceSearchFallback}
                  setWorkspaceSearchFallback={logic.setWorkspaceSearchFallback}
                  musicBackgroundEnabled={logic.musicBackgroundEnabled}
                  setMusicBackgroundEnabled={logic.setMusicBackgroundEnabled}
                  musicVisualizationMode={logic.musicVisualizationMode}
                  setMusicVisualizationMode={logic.setMusicVisualizationMode}
                  setShowSettingsPanel={logic.setShowSettingsPanel}
                />
              ) : logic.showSettingsPanel ? (
                <SettingsPanel
                  tc={tc}
                  activeEngineId={logic.activeEngineId}
                  isMonochromeMode={logic.isMonochromeMode}
                  setIsMonochromeMode={logic.setIsMonochromeMode}
                  workspaceSearchFallback={logic.workspaceSearchFallback}
                  setWorkspaceSearchFallback={logic.setWorkspaceSearchFallback}
                  setShowSettingsPanel={logic.setShowSettingsPanel}
                />
              ) : null}
            </AnimatePresence>
          </motion.div>
        </motion.div>

        {!logic.isAiMode && logic.activeEngineId === "workspace" && (
          <WorkspaceSection
            tc={tc}
            currentAppliedTheme={logic.currentAppliedTheme}
            isMonochromeMode={logic.isMonochromeMode}
            filteredWorkspaceCards={filteredWorkspaceCards}
            setCardFormData={logic.setCardFormData}
            setEditingCardId={logic.setEditingCardId}
            setWorkspaceModalOpen={logic.setWorkspaceModalOpen}
            workspaceCards={logic.workspaceCards}
            setWorkspaceCards={logic.setWorkspaceCards}
          />
        )}

        {(!logic.isAiMode && logic.activeEngineId === "music" || logic.musicBackgroundEnabled) && (
          <MusicSection
            tc={tc}
            tracks={logic.musicTracks}
            setTracks={logic.setMusicTracks}
            musicInputError={logic.musicInputError}
            musicBackgroundEnabled={logic.musicBackgroundEnabled}
            musicVisualizationMode={logic.musicVisualizationMode}
            isMusicSessionActive={logic.activeEngineId === "music"}
            onOpenMusicSession={() => {
              selectEngine("music");
              logic.setShowSettingsPanel(false);
            }}
          />
        )}

        {!logic.isAiMode && logic.activeEngineId === "notes" && (
          <NotesSection
            tc={tc}
            notes={logic.notes}
            setNotes={logic.setNotes}
            noteSize={logic.noteSize}
            filteredNotes={filteredNotes}
          />
        )}
      </motion.main>

      <AnimatePresence>
        {showNotesLimitAlert && logic.activeEngineId === "notes" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
            onClick={() => setShowNotesLimitAlert(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="notes-limit-title"
              aria-describedby="notes-limit-description"
              className={`w-full max-w-sm rounded-2xl border p-5 shadow-2xl ${tc.menuBg} ${tc.menuBorder}`}
              onClick={(event) => event.stopPropagation()}
            >
              <h2 id="notes-limit-title" className={`text-sm font-semibold ${tc.text}`}>
                Termine uma nota antes de continuar
              </h2>
              <p id="notes-limit-description" className={`mt-2 text-sm leading-6 ${tc.buttonText}`}>
                Você já tem duas notas sem texto. Escreva em uma delas antes de adicionar outra.
              </p>
              <button
                type="button"
                autoFocus
                onClick={() => setShowNotesLimitAlert(false)}
                className={`mt-4 w-full rounded-lg py-2 text-xs font-medium transition-colors ${tc.settingsButtonBg} ${tc.settingsButtonHoverBg}`}
              >
                Entendi
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ModalsContainer
        tc={tc}
        currentAppliedTheme={logic.currentAppliedTheme}
        workspaceModalOpen={logic.workspaceModalOpen}
        setWorkspaceModalOpen={logic.setWorkspaceModalOpen}
        cardFormData={logic.cardFormData}
        setCardFormData={logic.setCardFormData}
        workspaceCards={logic.workspaceCards}
        setWorkspaceCards={logic.setWorkspaceCards}
        editingCardId={logic.editingCardId}
        exportDataModalOpen={logic.exportDataModalOpen}
        setExportDataModalOpen={logic.setExportDataModalOpen}
        exportDataJson={logic.exportDataJson}
        quickGuideOpen={isQuickGuideOpen}
        setQuickGuideOpen={setIsQuickGuideOpen}
      />

      <style>{`
        :root { font-family: var(--app-font-family); }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
