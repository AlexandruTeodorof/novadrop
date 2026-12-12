"use client";

import { QRCodeSVG } from "qrcode.react";

export function QRCode({ value, size = 160 }: { value: string; size?: number }) {
  return (
    <div className="bg-white rounded-xl p-3 inline-block mx-auto">
      <QRCodeSVG
        value={value}
        size={size}
        bgColor="#ffffff"
        fgColor="#000000"
        level="M"
      />
    </div>
  );
}
