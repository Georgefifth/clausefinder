// Copy-to-clipboard feedback. Lives in hooks/ so the timer is out of the
// component tree (lint: warn-component-timer). Feedback follows the
// Modern Web Guidance copy-button pattern: never disable the button,
// announce via a status region, clear after a short delay.

import { useCallback, useRef, useState } from "react";

const CONFIRM_MS = 2000;

export function useCopied(label: string, copiedLabel: string) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<number | undefined>(undefined);

  const copy = useCallback(
    async (text: string) => {
      let ok = false;
      try {
        await navigator.clipboard.writeText(text);
        ok = true;
      } catch {
        // Fallback for browsers/contexts where the async clipboard is denied:
        // a temporary field + execCommand, run synchronously in the handler.
        try {
          const previousFocus = document.activeElement as HTMLElement | null;
          const field = document.createElement("textarea");
          field.value = text;
          field.setAttribute("readonly", "");
          field.style.cssText = "position:fixed;top:0;opacity:0";
          document.body.append(field);
          field.select();
          ok = document.execCommand("copy");
          field.remove();
          previousFocus?.focus({ preventScroll: true });
        } catch {
          ok = false;
        }
      }
      setState(ok ? "copied" : "failed");
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setState("idle"), CONFIRM_MS);
    },
    [],
  );

  const buttonLabel =
    state === "copied" ? copiedLabel : state === "failed" ? "Copy failed — try again" : label;
  return { state, copy, buttonLabel };
}
