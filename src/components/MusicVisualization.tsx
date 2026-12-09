import React from "react";
import { MusicVisualizationMode } from "../types";
import { MusicCanvasVisualization } from "./MusicCanvasVisualization";

interface MusicVisualizationProps {
  mode: MusicVisualizationMode;
  isPlaying: boolean;
  preview?: boolean;
}

export const MusicVisualization: React.FC<MusicVisualizationProps> = ({
  mode,
  isPlaying,
  preview = false,
}) => {
  if (mode === "none") return null;

  const className = `music-visual music-visual-${mode}${isPlaying ? " is-playing" : ""}${preview ? " music-visual-preview" : ""}`;
  const mirroredBars = Array.from({ length: 24 }, (_, index) => {
    const distance = Math.abs(index - 11.5);
    return {
      height: Math.max(4, 12 * Math.max(0.35, 1 - distance * 0.055)),
      delay: `${distance * 160}ms`,
      duration: `${2.6 + (index % 4) * 0.25}s`,
    };
  });
  const needleBars = Array.from({ length: 28 }, (_, index) => ({
    height: 14,
    delay: `${((index * 210) % 2400)}ms`,
    duration: `${2.1 + (index % 5) * 0.28}s`,
  }));
  const organicBars = [
    0.45, 0.85, 0.6, 1, 0.5, 0.9, 0.7, 0.4, 0.95, 0.65,
    0.8, 0.55, 1, 0.75, 0.45, 0.85, 0.6, 0.9, 0.5, 0.7,
  ].map((height, index) => ({
    height: height * 13,
    delay: `${((index * 270) % 3100)}ms`,
    duration: `${2.7 + (index % 4) * 0.35}s`,
  }));

  return (
    <div className={className} aria-hidden="true">
      {mode === "waves" && (
        <svg viewBox="0 0 360 32" preserveAspectRatio="none">
          <path d="M0 17 C18 10 25 25 43 17 S68 7 85 17 S109 27 128 16 S154 7 170 17 S193 27 212 17 S237 6 255 17 S281 26 298 17 S331 8 360 17" />
          <path d="M0 19 C17 24 29 11 46 18 S72 26 89 17 S111 10 130 19 S153 26 171 17 S195 10 214 19 S238 26 256 17 S280 10 300 18 S338 25 360 16" />
        </svg>
      )}
      {mode === "beats" && (
        <span className="music-visual-bars">
          {[5, 10, 7, 14, 8, 12, 6, 11, 5, 9, 13, 7, 10, 5, 8, 12, 6].map((height, index) => (
            <i key={index} style={{ height, animationDelay: `${index * 55}ms` }} />
          ))}
        </span>
      )}
      {mode === "mirroredPulse" && (
        <span className="music-visual-bars music-visual-eq">
          {mirroredBars.map((bar, index) => (
            <i key={index} style={{ height: bar.height, animationDelay: bar.delay, animationDuration: bar.duration }} />
          ))}
        </span>
      )}
      {mode === "needleSpectrum" && (
        <span className="music-visual-bars music-visual-needles">
          {needleBars.map((bar, index) => (
            <i key={index} style={{ height: bar.height, animationDelay: bar.delay, animationDuration: bar.duration }} />
          ))}
        </span>
      )}
      {mode === "organicEqualizer" && (
        <span className="music-visual-bars music-visual-organic">
          {organicBars.map((bar, index) => (
            <i key={index} style={{ height: bar.height, animationDelay: bar.delay, animationDuration: bar.duration }} />
          ))}
        </span>
      )}
      {mode === "floatingMatrix" && (
        <span className="music-visual-dots">
          {Array.from({ length: 18 }, (_, index) => (
            <i key={index} style={{ animationDelay: `${index * 180}ms` }} />
          ))}
        </span>
      )}
      {mode === "expandingRings" && (
        <svg className="music-visual-rings" viewBox="0 0 38 38">
          <circle cx="19" cy="19" r="16" />
          {[0, 1.4, 2.8].map((delay, index) => (
            <circle
              key={index}
              className="music-visual-ring-pulse"
              cx="19"
              cy="19"
              r="15"
              style={{ animationDelay: `${delay}s` }}
            />
          ))}
          <circle className="music-visual-ring-center" cx="19" cy="19" r="2.4" />
        </svg>
      )}
      {mode === "classicVinyl" && (
        <svg className="music-visual-vinyl" viewBox="0 0 42 42">
          <circle cx="21" cy="21" r="19" />
          <circle cx="21" cy="21" r="15.5" />
          <circle cx="21" cy="21" r="12" />
          <circle cx="21" cy="21" r="8.5" />
          <path d="M21 3 A18 18 0 0 1 36 12" />
          <path d="M21 39 A18 18 0 0 1 6 30" />
          <circle className="music-visual-vinyl-label" cx="21" cy="21" r="5.5" />
          <circle className="music-visual-vinyl-hole" cx="21" cy="21" r="1.6" />
        </svg>
      )}
      {mode === "analogTurntable" && (
        <svg className="music-visual-turntable" viewBox="0 0 68 44">
          <g className="music-visual-turntable-disc">
            <circle cx="24" cy="22" r="18" />
            <circle cx="24" cy="22" r="14" />
            <circle cx="24" cy="22" r="10" />
            <circle className="music-visual-vinyl-label" cx="24" cy="22" r="5" />
            <circle className="music-visual-vinyl-hole" cx="24" cy="22" r="1.5" />
            <line x1="24" y1="7" x2="24" y2="11" />
          </g>
          <g className="music-visual-tonearm">
            <circle cx="54" cy="8" r="2.8" />
            <path d="M54 8 L50 25 L41 31" />
            <rect x="38" y="29.5" width="4" height="2.4" rx="0.6" transform="rotate(-35 40 30.5)" />
          </g>
        </svg>
      )}
      {mode === "stereoVinyl" && (
        <div className="music-visual-stereo">
          <span>33 RPM</span>
          <svg className="music-visual-stereo-disc" viewBox="0 0 40 40">
            <circle cx="20" cy="20" r="18" />
            <circle cx="20" cy="20" r="14" />
            <circle cx="20" cy="20" r="10" />
            <circle className="music-visual-vinyl-label" cx="20" cy="20" r="5" />
            <circle className="music-visual-vinyl-hole" cx="20" cy="20" r="1.5" />
            <circle cx="20" cy="6" r="1.3" />
          </svg>
          <span>STEREO</span>
        </div>
      )}
      {mode === "sideRocket" ||
      mode === "sportsCarMeteor" ||
      mode === "infinityLoop" ||
      mode === "saturnOrbit" ||
      mode === "quadSine" ||
      mode === "tripleSine" ||
      mode === "quintupleWaves" ||
      mode === "vinylSideWave" ||
      mode === "acousticBeam" ||
      mode === "continuousTape" ||
      mode === "orbitalVinyl" ||
      mode === "lissajousWave" ? (
        <>
          <MusicCanvasVisualization mode={mode} isPlaying={isPlaying} />
          {mode === "vinylSideWave" && (
            <svg className="music-visual-side-disc" viewBox="0 0 38 38">
              <circle cx="19" cy="19" r="17" />
              <circle cx="19" cy="19" r="12.5" />
              <circle cx="19" cy="19" r="8.5" />
              <circle className="music-visual-vinyl-label" cx="19" cy="19" r="4.8" />
              <circle className="music-visual-vinyl-hole" cx="19" cy="19" r="1.4" />
              <circle cx="19" cy="7" r="1.2" />
            </svg>
          )}
          {mode === "orbitalVinyl" && (
            <svg className="music-visual-orbital-disc" viewBox="0 0 30 30">
              <circle cx="15" cy="15" r="13" />
              <circle cx="15" cy="15" r="9" />
              <circle className="music-visual-vinyl-label" cx="15" cy="15" r="4.5" />
              <circle className="music-visual-vinyl-hole" cx="15" cy="15" r="1.3" />
              <circle cx="15" cy="5.2" r="1.1" />
            </svg>
          )}
        </>
      ) : null}
    </div>
  );
};
