import React from 'react';

export interface SearchEngine {
    id: string;
    name: string;
    url: string;
    icon: React.ReactNode;
}

export interface WorkspaceCard {
    id: string;
    title: string;
    url: string;
    icon: string;
    image: string;
    imageLight?: string;
    imageDark?: string;
    dynamicImages?: boolean;
}

export interface WorkspaceCardFormData {
    title: string;
    url: string;
    icon: string;
    image: string;
    imageLight: string;
    imageDark: string;
    dynamicImages: boolean;
}

export interface MusicTrack {
    id: string;
    videoId: string;
    title: string;
    url: string;
    chapters?: MusicChapter[];
    cutSegments?: MusicTrackSegment[];
    coverHue?: number;
}

export interface MusicTrackSegment extends MusicChapter {
    end?: number;
}

export interface MusicChapter {
    title: string;
    time: number;
}

export type MusicVisualizationMode =
    | "waves"
    | "none"
    | "beats"
    | "quadSine"
    | "tripleSine"
    | "saturnOrbit"
    | "sideRocket"
    | "sportsCarMeteor"
    | "mirroredPulse"
    | "classicVinyl"
    | "infinityLoop"
    | "analogTurntable"
    | "needleSpectrum"
    | "quintupleWaves"
    | "vinylSideWave"
    | "acousticBeam"
    | "floatingMatrix"
    | "stereoVinyl"
    | "continuousTape"
    | "expandingRings"
    | "organicEqualizer"
    | "orbitalVinyl"
    | "lissajousWave";

export interface NoteCard {
    id: string;
    title: string;
    content: string;
}

export type NoteSize = "small" | "medium" | "large";
export type NotesSearchMode = "title" | "web";
