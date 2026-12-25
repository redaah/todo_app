import type { CSSProperties } from 'react'
import type { LabelColour } from '../../services/database'

/** The name shown for each fixed label colour, in palette order. */
export const LABEL_COLOUR_NAMES: Record<LabelColour, string> = {
  red: 'Red',
  orange: 'Orange',
  yellow: 'Yellow',
  green: 'Green',
  blue: 'Blue',
  purple: 'Purple',
}

/** Sets `--chip-bg` and `--chip-text` to the colour's label tokens, for chip CSS to use. */
export function readLabelColourStyle(colour: LabelColour): CSSProperties {
  return {
    '--chip-bg': `var(--label-${colour}-bg)`,
    '--chip-text': `var(--label-${colour}-text)`,
  } as CSSProperties
}
