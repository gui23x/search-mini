import React, { useState } from "react";
import { motion } from "motion/react";
import { X } from "lucide-react";
import { MusicVisualizationMode } from "../types";
import { MusicVisualization } from "./MusicVisualization";

const musicVisualizations: Array<{ mode: MusicVisualizationMode; label: string }> = [
  { mode: "waves", label: "Ondas" },
  { mode: "beats", label: "Batidas" },
  { mode: "quadSine", label: "Senoide Quádrupla" },
  { mode: "tripleSine", label: "Senoide Tripla" },
  { mode: "saturnOrbit", label: "Órbita de Saturno" },
  { mode: "sideRocket", label: "Foguete de Lado" },
  { mode: "sportsCarMeteor", label: "Carro Esportivo & Meteoro" },
  { mode: "mirroredPulse", label: "Pulso Espelhado" },
  { mode: "classicVinyl", label: "Vinil Clássico" },
  { mode: "infinityLoop", label: "Loop Infinito" },
  { mode: "analogTurntable", label: "Toca-Discos Analógico" },
  { mode: "needleSpectrum", label: "Espectro de Agulhas" },
  { mode: "quintupleWaves", label: "Ondas Quíntuplas" },
  { mode: "vinylSideWave", label: "Vinil & Onda Lateral" },
  { mode: "acousticBeam", label: "Feixe Acústico" },
  { mode: "floatingMatrix", label: "Matriz Flutuante" },
  { mode: "stereoVinyl", label: "Vinil Estéreo" },
  { mode: "continuousTape", label: "Fita Contínua" },
  { mode: "expandingRings", label: "Anéis Expansivos" },
  { mode: "organicEqualizer", label: "Equalizador Orgânico" },
  { mode: "orbitalVinyl", label: "Vinil Orbital" },
  { mode: "lissajousWave", label: "Onda de Lissajous" },
  { mode: "none", label: "Nada" },
];

interface SettingsPanelProps {
  tc: any;
  activeEngineId: string;
  isMonochromeMode: boolean;
  setIsMonochromeMode: (val: boolean) => void;
  workspaceSearchFallback: boolean;
  setWorkspaceSearchFallback: (val: boolean) => void;
  musicBackgroundEnabled?: boolean;
  setMusicBackgroundEnabled?: (val: boolean) => void;
  musicVisualizationMode?: MusicVisualizationMode;
  setMusicVisualizationMode?: (mode: MusicVisualizationMode) => void;
  setShowSettingsPanel: (val: boolean) => void;
}

/**
 * Painel expansível de configurações globais e API keys
 */
export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  tc,
  activeEngineId,
  isMonochromeMode,
  setIsMonochromeMode,
  workspaceSearchFallback,
  setWorkspaceSearchFallback,
  musicBackgroundEnabled = false,
  setMusicBackgroundEnabled,
  musicVisualizationMode = "waves",
  setMusicVisualizationMode,
  setShowSettingsPanel,
}) => {
  const [hoveredVisualizationMode, setHoveredVisualizationMode] =
    useState<MusicVisualizationMode | null>(null);
  const [focusedVisualizationMode, setFocusedVisualizationMode] =
    useState<MusicVisualizationMode | null>(null);
  const activePreviewMode =
    hoveredVisualizationMode ?? focusedVisualizationMode;

  return (
    <motion.div
      initial={{ height: 0, opacity: 0, y: -6, marginTop: 0 }}
      animate={{ height: "auto", opacity: 1, y: 0, marginTop: 24 }}
      exit={{ height: 0, opacity: 0, y: -6, marginTop: 0 }}
      transition={{
        height: { duration: 0.28, ease: [0.25, 1, 0.5, 1] },
        opacity: { duration: 0.2 },
        y: { duration: 0.28, ease: [0.25, 1, 0.5, 1] },
        marginTop: { duration: 0.28, ease: [0.25, 1, 0.5, 1] },
      }}
      className="w-full"
    >
      <div
        className={`rounded-xl p-4 backdrop-blur-md space-y-4 ${tc.settingsPanelBg} ${tc.settingsPanelBorder}`}
      >
        {activeEngineId === "workspace" && (
          <div className="flex items-center justify-between">
            <label
              className={`text-[10px] font-semibold ${tc.settingsLabelText}`}
            >
              Modo Monocromático
            </label>
            <button
              type="button"
              onClick={() => setIsMonochromeMode(!isMonochromeMode)}
              aria-label="Alternar modo monocromático"
              aria-pressed={isMonochromeMode}
              className={`w-8 h-4 rounded-full transition-colors relative ${isMonochromeMode ? tc.settingsToggleBgOn : tc.settingsToggleBgOff}`}
            >
              <div
                className={`absolute top-0.5 w-3 h-3 rounded-full ${tc.settingsToggleCircleBg} transition-all ${isMonochromeMode ? "left-[17px]" : "left-0.5"}`}
              />
            </button>
          </div>
        )}

        {activeEngineId === "music" && setMusicBackgroundEnabled && (
          <>
            <div className="flex items-center justify-between gap-4">
              <div>
                <label
                  className={`text-[10px] font-semibold ${tc.settingsLabelText}`}
                >
                  Segundo plano
                </label>
                <p className={`mt-1 text-[10px] ${tc.buttonText}`}>
                  Mini player visível fora da sessão de música.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMusicBackgroundEnabled(!musicBackgroundEnabled)}
                aria-label="Alternar mini player em segundo plano"
                aria-pressed={musicBackgroundEnabled}
                className={`relative h-4 w-8 shrink-0 rounded-full transition-colors ${musicBackgroundEnabled ? tc.settingsToggleBgOn : tc.settingsToggleBgOff}`}
              >
                <span
                  className={`absolute top-0.5 h-3 w-3 rounded-full ${tc.settingsToggleCircleBg} transition-all ${musicBackgroundEnabled ? "left-[17px]" : "left-0.5"}`}
                />
              </button>
            </div>

            {setMusicVisualizationMode && (
              <fieldset className={`border-t pt-3 ${tc.settingsDivider}`}>
                <legend className={`mb-2 text-[10px] font-semibold ${tc.settingsLabelText}`}>
                  Visualização do mini player
                </legend>
                <div className="music-visual-options overflow-y-auto overscroll-contain pr-1">
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {musicVisualizations.map(({ mode, label }) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setMusicVisualizationMode(mode)}
                        onMouseEnter={() => setHoveredVisualizationMode(mode)}
                        onMouseLeave={() => setHoveredVisualizationMode(null)}
                        onFocus={() => setFocusedVisualizationMode(mode)}
                        onBlur={() => setFocusedVisualizationMode(null)}
                        aria-pressed={musicVisualizationMode === mode}
                        className={`flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 overflow-hidden rounded-lg border px-2 py-1.5 text-[10px] transition-colors ${musicVisualizationMode === mode ? `${tc.channelCardSelectedBorder} ${tc.text} bg-black/5` : `${tc.videoCardBorder} ${tc.buttonText} ${tc.buttonHoverBg}`}`}
                      >
                        <MusicVisualization
                          mode={mode}
                          isPlaying={activePreviewMode === mode}
                          preview
                        />
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </fieldset>
            )}
          </>
        )}

        {activeEngineId === "workspace" && (
          <div
            className={`flex items-center justify-between pt-2 border-t ${tc.settingsDivider}`}
          >
            <label
              className={`text-[10px] font-semibold ${tc.settingsLabelText}`}
            >
              Funcionar como Busca
            </label>
            <button
              onClick={() =>
                setWorkspaceSearchFallback(!workspaceSearchFallback)
              }
              className={`w-8 h-4 rounded-full transition-colors relative ${workspaceSearchFallback ? tc.settingsToggleBgOn : tc.settingsToggleBgOff}`}
            >
              <div
                className={`absolute top-0.5 w-3 h-3 rounded-full ${tc.settingsToggleCircleBg} transition-all ${workspaceSearchFallback ? "left-[17px]" : "left-0.5"}`}
              />
            </button>
          </div>
        )}

        <button
          onClick={() => setShowSettingsPanel(false)}
          className={`flex w-full items-center justify-center gap-2 rounded-lg py-2 text-[11px] font-medium transition-colors ${tc.settingsButtonBg} ${tc.settingsButtonHoverBg}`}
        >
          <X aria-hidden="true" className="h-3.5 w-3.5" />
          Fechar configurações
        </button>
      </div>
    </motion.div>
  );
};
