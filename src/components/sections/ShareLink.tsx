"use client";

import { useState } from "react";

type ShareLinkProps = {
  label: string;
  copiedLabel: string;
  /** Passed to the phone's share sheet. */
  title: string;
  /** Passed to the phone's share sheet, next to the link. */
  text: string;
  /** The page's own official address (the canonical link of the language being viewed). */
  url: string;
};

const ShareIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">
    <path d="M12 15V4M8 8l4-4 4 4M5 13v7h14v-7" />
  </svg>
);

/**
 * Shares the page's own link, and nothing else: nothing is sent to any server.
 * On a phone (touch screen with a share sheet) the button opens the phone's share sheet.
 * On a computer it copies the link and confirms with a short line.
 */
export function ShareLink({ label, copiedLabel, title, text, url }: ShareLinkProps) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2500);
  }

  async function onClick() {
    try {
      // A share sheet only on touch devices: desktop browsers that have one would hide the plain "copy the link".
      if (typeof navigator.share === "function" && window.matchMedia("(pointer: coarse)").matches) {
        await navigator.share({ title, text, url });
        return;
      }
      await copy();
    } catch (error) {
      // Closing the share sheet is not an error. If sharing itself failed, fall back to copying.
      if (error instanceof DOMException && error.name === "AbortError") return;
      try {
        await copy();
      } catch {
        /* the browser blocked both: nothing more to do */
      }
    }
  }

  return (
    <div className="signup-follow mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
      <button
        type="button"
        onClick={onClick}
        className="inline-flex min-h-11 items-center gap-2 border-2 border-ink bg-transparent px-5 text-[15px] font-bold hover:underline hover:underline-offset-4 active:translate-y-0.5"
      >
        <ShareIcon />
        <span>{label}</span>
      </button>
      <span role="status" aria-live="polite" className="text-[15px] font-bold">
        {copied ? copiedLabel : ""}
      </span>
    </div>
  );
}
