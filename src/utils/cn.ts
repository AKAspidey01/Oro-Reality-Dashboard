/** Joins class names, skipping falsy values. Components avoid conflicting utilities by design. */
export const cn = (...classes: (string | false | null | undefined)[]): string =>
  classes.filter(Boolean).join(' ');
