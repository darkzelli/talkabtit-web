"use client";

import { useState } from "react";

// A URL in a code box with a Copy button at its right edge (/streamer-party/).
// Copies the full https:// link; flips to "Copied" for a moment.
export default function CopyUrl({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  const shown = url.replace(/^https:\/\//, "");
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // older browsers / blocked clipboard: select-and-copy fallback
      const t = document.createElement("textarea");
      t.value = url;
      document.body.appendChild(t);
      t.select();
      document.execCommand("copy");
      t.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }
  return (
    <div className="st-url-row">
      <code className="st-url">{shown}</code>
      <button type="button" className={`st-copy${copied ? " st-copied" : ""}`} onClick={copy} aria-label={`Copy ${shown}`}>
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}
