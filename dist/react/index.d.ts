import { type CSSProperties, type ReactNode } from 'react';
import { type Preset } from '../presets.js';
import { type Pattern } from '../types.js';
/** Background style for an element: optional colour below the pattern. */
export declare function patternStyle(pattern: Pattern | null | undefined, color?: string): CSSProperties;
/** A box showing a pattern, e.g. as a choice in a list. */
export declare function PatternSwatch({ pattern, color, className, style, children }: {
    pattern?: Pattern | null;
    color?: string;
    className?: string;
    style?: CSSProperties;
    children?: ReactNode;
}): import("react").JSX.Element;
export interface PatternEditorProps {
    value: Pattern | null | undefined;
    onChange: (pattern: Pattern | null) => void;
    /** Colour under the pattern in the preview and the gallery, e.g. the board colour. */
    background?: string;
    /** Gallery to offer. Defaults to the built-in presets; pass [] to hide it. */
    presets?: Preset[];
    /** Colour of new layers and presets. Defaults to white. */
    color?: string;
    /** Show the big preview. Default true; turn off when the app shows the result elsewhere. */
    preview?: boolean;
    /** Offer "Ohne Muster". Default true. */
    allowNone?: boolean;
    className?: string;
}
/**
 * A complete pattern editor: gallery, layers and every setting, with a live preview.
 * Theme it with the CSS variables --pattern-editor-fg, -muted, -line, -field and -accent.
 */
export declare function PatternEditor({ value, onChange, background, presets, color, preview, allowNone, className }: PatternEditorProps): import("react").JSX.Element;
