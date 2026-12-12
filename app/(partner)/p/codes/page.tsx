"use client";

import { Suspense, useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Ticket, QrCode, Check, X } from "lucide-react";
import {
  issueChallengeCode,
  redeemDropCode,
  getFeed,
  getMyProfile,
} from "@/lib/server/actions";
import { QRCode } from "@/components/qr-code";
import { QRScanButton } from "@/components/qr-scanner";
import type { Challenge } from "@/lib/contract";

function IssueTab({ challenges }: { challenges: Challenge[] }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [issuing, setIssuing] = useState(false);
  const [issuedCode, setIssuedCode] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const [countdown, setCountdown] = useState("");

  useEffect(() => {
    if (!expiresAt) return;
    const tick = () => {
      const diff = expiresAt - Date.now();
      if (diff <= 0) {
        setCountdown("Expired");
        return;
      }
      const m = Math.floor(diff / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setCountdown(`${m}:${s.toString().padStart(2, "0")}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [expiresAt]);

  const handleIssue = async () => {
    if (!selected) return;
    setIssuing(true);
    const res = await issueChallengeCode(selected);
    setIssuing(false);
    if (res.ok) {
      setIssuedCode(res.data.code);
      setExpiresAt(new Date(res.data.expiresAt).getTime());
    } else {
      alert(
        res.error === "not_yours"
          ? "That’s not your challenge."
          : "Failed to issue code.",
      );
    }
  };

  if (issuedCode) {
    return (
      <div className="flex flex-col items-center gap-5 py-8">
        <p className="nd-small">Let the fan scan this</p>
        <QRCode value={issuedCode} size={160} />
        <p className="nd-code text-white">
          {issuedCode}
        </p>
        <p className="nd-small">expires in {countdown}</p>
        <button
          onClick={() => {
            setIssuedCode(null);
            setExpiresAt(null);
            setSelected(null);
          }}
          className="nd-btn nd-btn-ghost nd-btn-small mt-4"
        >
          Issue another
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="nd-body text-white/60">Which challenge was done?</p>
      {challenges.length === 0 && (
        <p className="py-8 text-center nd-small">
          No challenges set up yet.
        </p>
      )}
      {challenges.map((c) => (
        <button
          key={c.id}
          onClick={() => setSelected(c.id)}
          className={`nd-card flex items-center gap-3 p-4 text-left transition-all ${
            selected === c.id
              ? "border-nd-nova bg-nd-nova/10"
              : "hover:border-nd-asteroid"
          }`}
        >
          <div
            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
              selected === c.id
                ? "border-nd-nova bg-nd-nova"
                : "border-white/30"
            }`}
          >
            {selected === c.id && (
              <div className="h-2 w-2 rounded-full bg-white" />
            )}
          </div>
          <div className="flex-1">
            <p className="font-semibold">{c.title}</p>
            <p className="mt-0.5 nd-small text-xs">+{c.points} pts</p>
          </div>
        </button>
      ))}
      <button
        disabled={!selected || issuing}
        onClick={handleIssue}
        className="nd-btn nd-btn-primary w-full mt-2"
      >
        <Ticket className="h-5 w-5" />
        {issuing ? "Issuing…" : "ISSUE CODE"}
      </button>
    </div>
  );
}

function RedeemTab() {
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [redeeming, setRedeeming] = useState(false);
  const [result, setResult] = useState<
    | { ok: true; dropTitle: string }
    | { ok: false; error: string }
    | null
  >(null);

  const handleChange = (idx: number, val: string) => {
    const cleaned = val.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (!cleaned) return;
    const char = cleaned[0];
    const next = [...digits];
    next[idx] = char;
    setDigits(next);
    if (idx < 5) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !digits[idx] && idx > 0) {
      const next = [...digits];
      next[idx - 1] = "";
      setDigits(next);
      inputRefs.current[idx - 1]?.focus();
    }
  };

  const codeStr = `${digits[0]}${digits[1]}${digits[2]}-${digits[3]}${digits[4]}${digits[5]}`;
  const allFilled = digits.every((d) => d.length === 1);

  const handleRedeem = async () => {
    if (!allFilled) return;
    setRedeeming(true);
    setResult(null);
    const res = await redeemDropCode(codeStr);
    setRedeeming(false);
    if (res.ok) {
      setResult({ ok: true, dropTitle: res.data.drop.title });
    } else {
      const errorMsg: Record<string, string> = {
        invalid: "Invalid code",
        expired: "Code expired",
        already_used: "Already used",
        not_yours: "Not your drop",
        too_many_tries: "Too many wrong tries",
      };
      setResult({ ok: false, error: errorMsg[res.error] ?? "Unknown error" });
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <p className="nd-body text-white/60">Code from the fan</p>

      {/* Code input: 3 + dash + 3 */}
      <div className="flex items-center justify-center gap-2">
        {digits.map((d, i) => (
          <div key={i} className="flex items-center">
            <input
              ref={(el) => {
                inputRefs.current[i] = el;
              }}
              type="text"
              inputMode="text"
              maxLength={1}
              value={d}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              className="nd-code-input"
            />
            {i === 2 && (
              <span className="mx-1.5 text-2xl font-bold text-white/20">
                -
              </span>
            )}
          </div>
        ))}
      </div>

      <button
        disabled={!allFilled || redeeming}
        onClick={handleRedeem}
        className="nd-btn nd-btn-primary w-full"
      >
        <QrCode className="h-5 w-5" />
        {redeeming ? "Redeeming…" : "REDEEM"}
      </button>

      <QRScanButton
        onScan={(code) => {
          const chars = code.replace("-", "").split("");
          const next = ["", "", "", "", "", ""];
          chars.slice(0, 6).forEach((c, i) => { next[i] = c.toUpperCase(); });
          setDigits(next);
        }}
      />

      {/* Result messages */}
      {result?.ok && (
        <div className="nd-card border-nd-success/20 bg-nd-success/10 flex items-start gap-3 p-4">
          <Check className="mt-0.5 h-5 w-5 shrink-0 text-nd-success" />
          <div>
            <p className="text-sm font-semibold text-nd-success">
              &ldquo;{result.dropTitle}&rdquo;
            </p>
            <p className="nd-small text-xs mt-0.5">
              Give the fan this deal
            </p>
          </div>
        </div>
      )}
      {result && !result.ok && (
        <div className="nd-card border-nd-danger/20 bg-nd-danger/10 flex items-center gap-3 p-3">
          <X className="h-5 w-5 shrink-0 text-nd-danger" />
          <p className="text-sm text-nd-danger">{result.error}</p>
        </div>
      )}

      {result && (
        <button
          onClick={() => {
            setResult(null);
            setDigits(["", "", "", "", "", ""]);
            inputRefs.current[0]?.focus();
          }}
          className="nd-btn nd-btn-ghost w-full"
        >
          Scan another
        </button>
      )}
    </div>
  );
}

export default function CodesPage() {
  return (
    <Suspense
      fallback={<div className="p-5 nd-small">Loading…</div>}
    >
      <CodesPageInner />
    </Suspense>
  );
}

function CodesPageInner() {
  const params = useSearchParams();
  const initialTab = params.get("tab") === "redeem" ? "redeem" : "issue";
  const [tab, setTab] = useState<"issue" | "redeem">(initialTab);
  const [challenges, setChallenges] = useState<Challenge[]>([]);

  useEffect(() => {
    (async () => {
      const profileRes = await getMyProfile();
      if (!profileRes.ok || !profileRes.data.isPartner) return;
      const feedRes = await getFeed();
      if (!feedRes.ok) return;
      const partnerId = profileRes.data.id;
      setChallenges(
        feedRes.data.challenges.filter((c) => c.partnerId === partnerId),
      );
    })();
  }, []);

  return (
    <div className="flex flex-col gap-5 pt-6 pb-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          href="/p"
          className="text-white/40 hover:text-white/70 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center -ml-2"
        >
          <ArrowLeft className="h-6 w-6" />
        </Link>
        <h1 className="nd-h1">Codes</h1>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        <button
          onClick={() => setTab("issue")}
          className={`nd-chip flex-1 ${tab === "issue" ? "nd-chip-active" : ""}`}
        >
          Issue Code
        </button>
        <button
          onClick={() => setTab("redeem")}
          className={`nd-chip flex-1 ${tab === "redeem" ? "nd-chip-active" : ""}`}
        >
          Redeem Code
        </button>
      </div>

      {/* Tab content */}
      {tab === "issue" ? (
        <IssueTab challenges={challenges} />
      ) : (
        <RedeemTab />
      )}
    </div>
  );
}
