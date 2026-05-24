"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { ScanQrCode } from "lucide-react";

type ScanResponse = {
  message?: string;
  student?: {
    name: string;
    className: string;
  };
  error?: string;
};

export function AttendanceScanner() {
  const reactId = useId();
  const scannerId = `qr-reader-${reactId.replaceAll(":", "")}`;
  const [message, setMessage] = useState("Scanner siap digunakan.");
  const [manualToken, setManualToken] = useState("");
  const [pending, setPending] = useState(false);
  const lastToken = useRef("");
  const pendingRef = useRef(false);

  const submitToken = useCallback(async (token: string) => {
    const value = token.trim();

    if (!value || pendingRef.current || value === lastToken.current) {
      return;
    }

    lastToken.current = value;
    pendingRef.current = true;
    setPending(true);

    try {
      const response = await fetch("/api/attendance/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: value }),
      });
      const data = (await response.json()) as ScanResponse;

      if (!response.ok) {
        setMessage(data.error || "QR tidak valid.");
      } else {
        const suffix = data.student ? ` (${data.student.name} - ${data.student.className})` : "";
        setMessage(`${data.message || "Absensi tersimpan."}${suffix}`);
      }
    } catch {
      setMessage("Gagal mengirim hasil scan.");
    } finally {
      window.setTimeout(() => {
        lastToken.current = "";
        pendingRef.current = false;
        setPending(false);
      }, 1500);
    }
  }, []);

  useEffect(() => {
    let scanner: { render: (ok: (value: string) => void, fail: () => void) => void; clear: () => Promise<void> };
    let mounted = true;

    import("html5-qrcode").then(({ Html5QrcodeScanner }) => {
      if (!mounted) {
        return;
      }

      scanner = new Html5QrcodeScanner(
        scannerId,
        {
          fps: 10,
          qrbox: { width: 240, height: 240 },
          rememberLastUsedCamera: true,
        },
        false,
      );

      scanner.render(
        (decodedText) => {
          void submitToken(decodedText);
        },
        () => undefined,
      );
    });

    return () => {
      mounted = false;
      if (scanner) {
        void scanner.clear();
      }
    };
  }, [scannerId, submitToken]);

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
        <div id={scannerId} className="overflow-hidden rounded-lg bg-white" />
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          void submitToken(manualToken);
          setManualToken("");
        }}
        className="flex flex-col gap-3 sm:flex-row"
      >
        <input
          value={manualToken}
          onChange={(event) => setManualToken(event.target.value)}
          placeholder="Input token QR manual untuk demo"
          className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
        />
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:bg-blue-300"
        >
          <ScanQrCode className="h-4 w-4" />
          Scan
        </button>
      </form>

      <div className="rounded-lg border border-blue-100 bg-blue-50 p-4 text-sm font-medium text-blue-900">
        {message}
      </div>
    </div>
  );
}
