"use client";

import { useState } from "react";

/**
 * 文字列をクリップボードにコピーするボタン（配送先の住所など）
 *
 * trackLocation を渡すと、コピーできたときに GA4 へ copy_address を送る（A-39・2026-12-01）。
 * /boot-repair の＜配送先＞の枠が実際に使われたかを数えるため。値は link_location に入る。
 */
export default function CopyButton({
  text,
  label = "コピー",
  className,
  trackLocation,
}: {
  text: string;
  label?: string;
  className?: string;
  trackLocation?: string;
}) {
  const [done, setDone] = useState(false);
  const onClick = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      // Clipboard API が使えない・拒否されたブラウザ向けの古い方法
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { ok = document.execCommand("copy"); } catch { ok = false; }
      document.body.removeChild(ta);
    }
    if (ok) {
      if (trackLocation) {
        const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
        gtag?.("event", "copy_address", { link_location: trackLocation, page_path: location.pathname });
      }
      setDone(true);
      setTimeout(() => setDone(false), 2000);
    }
  };
  return (
    <button type="button" onClick={onClick} className={className} aria-live="polite">
      {done ? "コピーしました" : label}
    </button>
  );
}
