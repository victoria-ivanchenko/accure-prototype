/** Alert state of a unit, as the LED indicator, chips and map colours show it. */
export type Status = 'Normal' | 'Warning' | 'Critical';

/** Most severe first. */
export const severity: Record<Status, number> = { Critical: 2, Warning: 1, Normal: 0 };

/** The LED indicator assets (dashboard folder): red left, yellow middle, green right. */
export const statusLed: Record<Status, string> = { Normal: 'led-green.svg', Warning: 'led-yellow.svg', Critical: 'led-red.svg' };

/** Colour of SOC and score values and their bars. */
export const scoreColor: Record<Status, string> = {
  Normal: 'var(--soc-good)',
  Warning: 'var(--yellow-500)',
  Critical: 'var(--red-500)',
};
