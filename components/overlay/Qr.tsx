"use client";

import qrcode from "qrcode-generator";
import { useMemo } from "react";

// A real, scannable QR code as one SVG path (error correction M).
export default function Qr({ text, size, dark = "#16181F" }: { text: string; size: number; dark?: string }) {
  const { n, d } = useMemo(() => {
    const qr = qrcode(0, "M");
    qr.addData(text);
    qr.make();
    const count = qr.getModuleCount();
    let path = "";
    for (let r = 0; r < count; r += 1) {
      for (let c = 0; c < count; c += 1) {
        if (qr.isDark(r, c)) path += `M${c} ${r}h1v1h-1z`;
      }
    }
    return { n: count, d: path };
  }, [text]);
  // A two-module quiet zone inside the SVG, so phones lock on even when the
  // white card around it is tight.
  const q = 2;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`${-q} ${-q} ${n + q * 2} ${n + q * 2}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label={`QR code for ${text}`}
      data-qr-text={text}
    >
      <rect x={-q} y={-q} width={n + q * 2} height={n + q * 2} fill="#FFFFFF" />
      <path d={d} fill={dark} />
    </svg>
  );
}
