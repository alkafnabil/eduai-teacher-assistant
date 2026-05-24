"use client";

import { QRCodeSVG } from "qrcode.react";

export function QrCodeBadge({ value, label }: { value: string; label?: string }) {
  return (
    <div className="inline-flex flex-col items-center gap-2 rounded-lg border border-slate-200 bg-white p-2">
      <QRCodeSVG value={value} size={88} />
      {label ? <span className="max-w-28 truncate text-xs text-slate-500">{label}</span> : null}
    </div>
  );
}
