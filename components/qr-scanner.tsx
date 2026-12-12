"use client";

import { useEffect, useRef, useState, Component, type ReactNode } from "react";
import { Camera, X } from "lucide-react";

class ScannerErrorBoundary extends Component<{ children: ReactNode; onError: () => void }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch() { this.props.onError(); }
  render() {
    if (this.state.hasError) return <p className="text-sm text-nd-danger text-center py-8">Scanner error — enter code manually</p>;
    return this.props.children;
  }
}

export function QRScanButton({ onScan }: { onScan: (code: string) => void }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="nd-btn nd-btn-ghost w-full flex items-center justify-center gap-2"
      >
        <Camera className="w-4 h-4" />
        Scan QR Code
      </button>
      {open && (
        <ScannerErrorBoundary onError={() => setOpen(false)}>
          <QRScannerModal
            onScan={(code) => {
              setOpen(false);
              onScan(code);
            }}
            onClose={() => setOpen(false)}
          />
        </ScannerErrorBoundary>
      )}
    </>
  );
}

function QRScannerModal({
  onScan,
  onClose,
}: {
  onScan: (code: string) => void;
  onClose: () => void;
}) {
  const scannerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const scannerInstanceRef = useRef<import("html5-qrcode").Html5Qrcode | null>(null);
  const onScanRef = useRef(onScan);
  onScanRef.current = onScan;

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const { Html5Qrcode } = await import("html5-qrcode");
        if (!mounted || !scannerRef.current) return;

        const scannerId = "qr-reader-" + Date.now();
        scannerRef.current.id = scannerId;

        const scanner = new Html5Qrcode(scannerId);
        scannerInstanceRef.current = scanner;

        await scanner.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: 250 },
          (decoded) => {
            const text = decoded.trim().toUpperCase();
            const match = text.match(/[A-Z0-9]{3}-[A-Z0-9]{3}/);
            if (match) {
              scanner.stop().catch(() => {});
              onScanRef.current(match[0]);
            } else if (/^[A-Z0-9]{6}$/.test(text)) {
              scanner.stop().catch(() => {});
              onScanRef.current(text.slice(0, 3) + "-" + text.slice(3));
            }
          },
          () => {},
        );
      } catch {
        if (mounted) setError("Could not access camera");
      }
    })();

    return () => {
      mounted = false;
      scannerInstanceRef.current?.stop().catch(() => {});
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center animate-fade-in">
      <div className="absolute inset-0 bg-nd-void/90" onClick={onClose} />
      <div className="relative w-full max-w-sm mx-4 nd-card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="nd-h2 text-base">Scan QR Code</h3>
          <button onClick={onClose} className="text-white/40 hover:text-white p-1">
            <X className="w-5 h-5" />
          </button>
        </div>
        {error ? (
          <p className="text-sm text-nd-danger text-center py-8">{error}</p>
        ) : (
          <div
            ref={scannerRef}
            className="rounded-lg overflow-hidden [&_video]:!rounded-lg"
          />
        )}
        <p className="nd-small text-center mt-3">Point camera at the QR code</p>
      </div>
    </div>
  );
}
