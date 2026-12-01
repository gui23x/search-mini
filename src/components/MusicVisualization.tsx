import React from "react";
import { MusicVisualizationMode } from "../types";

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
    </div>
  );
};
