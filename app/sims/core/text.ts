/** Small helpers for lesson text. Blue adds, red takes away, gold is what you follow. */
export const adds = (text: string) => `<span class="text-primary">${text}</span>`
export const takesAway = (text: string) => `<span class="text-error">${text}</span>`
export const follows = (text: string) => `<span class="text-warning">${text}</span>`

/** Two decimals, with a real minus sign. */
export const decimal = (value: number) => `${value < 0 ? '−' : ''}${Math.abs(value).toFixed(2)}`
export const percent = (share: number, digits = 0) => `${digits ? (share * 100).toFixed(digits) : Math.round(share * 100)}%`

/** The colour that goes with a number: blue from zero up, red below it. */
export const signColour = (value: number) => value < 0 ? 'text-error' : 'text-primary'
