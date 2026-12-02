import { useEffect, useState } from "react";

// Returns true once `active` has stayed true for `delayMs`.
// The API runs on a free host that sleeps when idle, so the first request
// can take up to a minute. This lets us tell the user why it is slow.
export function useSlowNotice(active, delayMs = 5000) {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (!active) {
      setSlow(false);
      return;
    }
    const timer = setTimeout(() => setSlow(true), delayMs);
    return () => clearTimeout(timer);
  }, [active, delayMs]);

  return slow;
}
