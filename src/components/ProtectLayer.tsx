"use client";

import { useEffect } from "react";

/**
 * ANTI-EXFILTRATION LAYER — makes it practically impossible to lift content:
 * blocks right-click, manual copy/cut and image dragging outside form fields
 * (programmatic copy buttons keep working), plus a persistent watermark over
 * everything so any screenshot carries ownership.
 */
export default function ProtectLayer() {
  useEffect(() => {
    const isFormField = (t: EventTarget | null) =>
      t instanceof HTMLElement && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);

    const onContext = (e: MouseEvent) => {
      if (!isFormField(e.target)) e.preventDefault();
    };
    const onCopy = (e: ClipboardEvent) => {
      if (!isFormField(e.target)) e.preventDefault();
    };
    const onDrag = (e: DragEvent) => {
      const t = e.target;
      if (t instanceof HTMLImageElement) e.preventDefault();
    };
    const onSelect = (e: Event) => {
      if (!isFormField(e.target)) e.preventDefault();
    };

    document.addEventListener("contextmenu", onContext);
    document.addEventListener("copy", onCopy);
    document.addEventListener("cut", onCopy as EventListener);
    document.addEventListener("dragstart", onDrag);
    document.addEventListener("selectstart", onSelect);
    return () => {
      document.removeEventListener("contextmenu", onContext);
      document.removeEventListener("copy", onCopy);
      document.removeEventListener("cut", onCopy as EventListener);
      document.removeEventListener("dragstart", onDrag);
      document.removeEventListener("selectstart", onSelect);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[100] overflow-hidden select-none">
      <div className="absolute -inset-[40%] grid grid-cols-3 gap-24 rotate-[-28deg] opacity-[0.028]">
        {Array.from({ length: 24 }).map((_, i) => (
          <span key={i} className="font-display font-bold text-3xl whitespace-nowrap text-ink">
            DR MAHMOUD PT MEDICAL · خاص · خاص · خاص
          </span>
        ))}
      </div>
    </div>
  );
}
