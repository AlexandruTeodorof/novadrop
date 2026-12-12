"use client";

import { useState, useTransition, useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, Check, AlertTriangle, ExternalLink } from "lucide-react";
import { saveAiConfig, deleteAiConfig } from "@/lib/server/actions";
import type { AiSettings, AiProvider, SaveAiConfigReason } from "@/lib/contract";

const PROVIDERS: {
  value: AiProvider;
  name: string;
  company: string;
  authUrl: string;
  placeholder: string;
}[] = [
  {
    value: "anthropic",
    name: "Claude",
    company: "Anthropic",
    authUrl: "https://console.anthropic.com/settings/keys",
    placeholder: "sk-ant-...",
  },
  {
    value: "openai",
    name: "ChatGPT",
    company: "OpenAI",
    authUrl: "https://platform.openai.com/api-keys",
    placeholder: "sk-...",
  },
  {
    value: "google",
    name: "Gemini",
    company: "Google",
    authUrl: "https://aistudio.google.com/apikey",
    placeholder: "AI...",
  },
];

const ERROR_MESSAGES: Record<SaveAiConfigReason | "unknown", string> = {
  invalid_key: "That key didn't work. Check it and try again.",
  unsupported_provider: "Provider not supported.",
  unknown: "Something went wrong. Try again.",
};

const PROVIDER_NAMES: Record<AiProvider, string> = {
  anthropic: "Claude",
  openai: "ChatGPT",
  google: "Gemini",
};

export function AiSettingsClient({
  initialConfig,
}: {
  initialConfig: AiSettings | null;
}) {
  const [config, setConfig] = useState(initialConfig);
  const [awaitingReturn, setAwaitingReturn] = useState<AiProvider | null>(null);
  const [apiKey, setApiKey] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [isDeleting, startDeleteTransition] = useTransition();
  const keyInputRef = useRef<HTMLInputElement>(null);

  // When the user comes back from the external auth page, focus the key input
  useEffect(() => {
    if (!awaitingReturn) return;
    function handleFocus() {
      setTimeout(() => keyInputRef.current?.focus(), 300);
    }
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [awaitingReturn]);

  function handleProviderClick(provider: AiProvider, authUrl: string) {
    setError(null);
    setApiKey("");
    setAwaitingReturn(provider);
    window.open(authUrl, "_blank", "noopener");
  }

  function handleConnect() {
    if (!awaitingReturn || !apiKey.trim()) return;
    setError(null);
    startTransition(async () => {
      const result = await saveAiConfig(awaitingReturn, apiKey.trim());
      if (result.ok) {
        setConfig(result.data);
        setApiKey("");
        setAwaitingReturn(null);
      } else {
        setError(ERROR_MESSAGES[result.error] ?? ERROR_MESSAGES.unknown);
      }
    });
  }

  function handleDisconnect() {
    startDeleteTransition(async () => {
      const result = await deleteAiConfig();
      if (result.ok) {
        setConfig(null);
        setAwaitingReturn(null);
        setApiKey("");
        setError(null);
      }
    });
  }

  const activeProvider = awaitingReturn
    ? PROVIDERS.find((p) => p.value === awaitingReturn)
    : null;

  // --- Connected state ---
  if (config?.hasKey) {
    return (
      <div className="px-4 pt-6 pb-4 space-y-6 animate-fade-in">
        <Link
          href="/me"
          className="flex items-center gap-1 nd-small min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </Link>

        <h1 className="nd-h1">AI Companion</h1>

        <div className="nd-card p-6 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-nd-success/20 flex items-center justify-center mx-auto">
            <Check className="w-6 h-6 text-nd-success" />
          </div>
          <p className="text-nd-success font-semibold text-lg">
            Connected to {PROVIDER_NAMES[config.provider]}
          </p>
          <p className="nd-small">
            Your AI companion is active. It powers personalized suggestions,
            richer quest narration, and smarter festival tips.
          </p>
        </div>

        <button
          onClick={handleDisconnect}
          disabled={isDeleting}
          className="nd-btn nd-btn-ghost w-full text-nd-danger hover:bg-nd-danger/10 transition-colors"
        >
          {isDeleting ? "Disconnecting..." : "Disconnect"}
        </button>
      </div>
    );
  }

  // --- Awaiting return from external auth ---
  if (awaitingReturn && activeProvider) {
    return (
      <div className="px-4 pt-6 pb-4 space-y-6 animate-fade-in">
        <button
          onClick={() => {
            setAwaitingReturn(null);
            setApiKey("");
            setError(null);
          }}
          className="flex items-center gap-1 nd-small min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <div>
          <h1 className="nd-h1 mb-2">Connect {activeProvider.name}</h1>
          <p className="nd-small">
            Copy your API key from {activeProvider.company} and paste it below.
          </p>
        </div>

        {/* Re-open link */}
        <button
          onClick={() => window.open(activeProvider.authUrl, "_blank", "noopener")}
          className="nd-btn nd-btn-ghost nd-btn-small gap-2 w-full"
        >
          <ExternalLink className="w-4 h-4" />
          Open {activeProvider.company} console
        </button>

        {/* Key paste input */}
        <div className="space-y-3">
          <input
            ref={keyInputRef}
            type="password"
            value={apiKey}
            onChange={(e) => {
              setApiKey(e.target.value);
              setError(null);
            }}
            placeholder={`Paste your ${activeProvider.name} key`}
            className="nd-input"
            autoFocus
          />
          <p className="nd-small">
            Stored on the server only. Never shared.
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-2 text-nd-danger">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        <button
          onClick={handleConnect}
          disabled={isPending || !apiKey.trim()}
          className="nd-btn nd-btn-primary w-full"
        >
          {isPending ? "Connecting..." : "CONNECT"}
        </button>
      </div>
    );
  }

  // --- Provider picker ---
  return (
    <div className="px-4 pt-6 pb-4 space-y-6 animate-fade-in">
      <Link
        href="/me"
        className="flex items-center gap-1 nd-small min-h-[44px]"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </Link>

      <div>
        <h1 className="nd-h1 mb-2">AI Companion</h1>
        <p className="nd-small">
          Connect your AI account for personalized festival tips, smarter
          suggestions, and richer quest narration.
        </p>
      </div>

      <div className="space-y-3">
        {PROVIDERS.map((p) => (
          <button
            key={p.value}
            onClick={() => handleProviderClick(p.value, p.authUrl)}
            className="nd-card w-full p-5 text-left flex items-center justify-between hover:border-nd-asteroid transition-colors"
          >
            <div>
              <p className="font-bold text-lg">{p.name}</p>
              <p className="nd-small">{p.company}</p>
            </div>
            <ExternalLink className="w-5 h-5 text-white/30" />
          </button>
        ))}
      </div>
    </div>
  );
}
