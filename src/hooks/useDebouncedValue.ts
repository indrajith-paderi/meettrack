import { useEffect, useState } from 'react';

/** Returns `value`, but only updates after it's been stable for `delayMs` - so a
 * search box can query the database once typing pauses instead of on every keystroke. */
export function useDebouncedValue<T>(value: T, delayMs = 250): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
