"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Renderer,
  type LibraryActionEvent,
  type OpenUIError,
  type ParseResult,
} from "@openuidev/react-lang";
import {
  CheckCircle2,
  Code2,
  Flame,
  MessageSquareWarning,
  Plus,
  Radio,
  Settings2,
} from "lucide-react";
import { BurnOverlay } from "@/components/BurnOverlay";
import { IntakeView } from "@/components/IntakeView";
import { OpenUIInspector } from "@/components/OpenUIInspector";
import { SettingsModal } from "@/components/SettingsModal";
import { fineprintLibrary } from "@/lib/openui";
import { PRESET_CONTRACTS } from "@/lib/presets";
import type {
  ClauseStance,
  ContractDocument,
  DocumentStatePayload,
  LLMConfig,
  ToneMode,
  ViewMode,
} from "@/lib/types";

function buildDocumentState(doc: ContractDocument): DocumentStatePayload {
  const pushbackClauses = doc.clauses.filter(
    (c) => c.stance === "pushback" || c.stance === "rewrite"
  );
  const totalAtRisk = doc.clauses.reduce((sum, c) => sum + c.dollarImpact, 0);
  const activeSavings = pushbackClauses.reduce((sum, c) => sum + c.dollarImpact, 0);
  const criticalCount = doc.clauses.filter((c) => c.severity === "critical").length;

  return {
    docId: doc.id,
    title: doc.title,
    counterparty: doc.counterparty,
    counterpartyEmail: doc.counterpartyEmail,
    category: doc.category,
    contractValue: doc.contractValue,
    leverageScore: doc.leverageScore,
    clauses: doc.clauses,
    pushbackClauses,
    totalAtRisk,
    negotiableSavings: totalAtRisk,
    activeSavings,
    criticalCount,
    pushbackCount: pushbackClauses.length,
  };
}

function stripCodeFences(raw: string): string {
  return raw
    .replace(/^```[a-zA-Z0-9_-]*\r?\n/, "")
    .replace(/\r?\n```\s*$/, "");
}

const VIEW_TABS: Array<{ id: ViewMode; num: string; label: string }> = [
  { id: "triage", num: "01", label: "Triage" },
  { id: "redline", num: "02", label: "Redlines" },
  { id: "scenarios", num: "03", label: "Scenarios" },
  { id: "email", num: "04", label: "Counter-Offer" },
];

export function FineprintApp() {
  const [activeDoc, setActiveDoc] = useState<ContractDocument | null>(null);
  const activeDocRef = useRef<ContractDocument | null>(null);

  const [view, setView] = useState<ViewMode>("triage");
  const [tone, setTone] = useState<ToneMode>("balanced");
  const [streamKey, setStreamKey] = useState(0);
  const [response, setResponse] = useState<string>("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [engineLabel, setEngineLabel] = useState("Fineprint OpenUI Lang 1.0 Streaming Engine");

  const [parseResult, setParseResult] = useState<ParseResult | null>(null);
  const [openuiErrors, setOpenuiErrors] = useState<OpenUIError[]>([]);
  const [liveState, setLiveState] = useState<Record<string, unknown>>({});

  const [showBurnWall, setShowBurnWall] = useState(false);
  const [showInspector, setShowInspector] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [llmConfig, setLlmConfig] = useState<LLMConfig>({
    enabled: false,
    provider: "openui",
    apiKey: "",
    model: "c1/openai/gpt-4.1/v-20250617",
  });

  const abortRef = useRef<AbortController | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2800);
  }, []);

  const updateClauseStance = useCallback((clauseId: string, stance: ClauseStance) => {
    const current = activeDocRef.current;
    if (!current) return null;

    const updatedClauses = current.clauses.map((c) => {
      if (clauseId === "__all_critical__") {
        return c.severity === "critical" ? { ...c, stance: "pushback" as ClauseStance } : c;
      }
      return c.id === clauseId ? { ...c, stance } : c;
    });

    const nextDoc: ContractDocument = { ...current, clauses: updatedClauses };
    activeDocRef.current = nextDoc;
    setActiveDoc(nextDoc);
    return buildDocumentState(nextDoc);
  }, []);

  const streamScreen = useCallback(
    async (
      doc: ContractDocument,
      targetView: ViewMode,
      opts?: { tone?: ToneMode; focusClauseId?: string; prompt?: string }
    ) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setView(targetView);
      setIsStreaming(true);
      setResponse("");
      setOpenuiErrors([]);
      setParseResult(null);
      setStreamKey((k) => k + 1);

      try {
        const res = await fetch("/api/stream", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            ...(llmConfig.enabled && llmConfig.apiKey
              ? {
                  "x-fineprint-api-key": llmConfig.apiKey,
                  "x-fineprint-provider": llmConfig.provider,
                  "x-fineprint-model": llmConfig.model,
                }
              : {}),
          },
          body: JSON.stringify({
            docId: doc.id,
            document: doc,
            view: targetView,
            tone: opts?.tone ?? tone,
            focusClauseId: opts?.focusClauseId,
            prompt: opts?.prompt,
            llm: llmConfig.enabled
              ? {
                  enabled: true,
                  provider: llmConfig.provider,
                  model: llmConfig.model,
                }
              : { enabled: false },
          }),
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          throw new Error(`Stream endpoint returned ${res.status}`);
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let sseBuffer = "";
        let accumulated = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          sseBuffer += decoder.decode(value, { stream: true });
          const frames = sseBuffer.split("\n\n");
          sseBuffer = frames.pop() ?? "";

          for (const frame of frames) {
            const dataLine = frame
              .split("\n")
              .find((l) => l.startsWith("data:"))
              ?.slice(5)
              .trim();
            if (!dataLine) continue;

            try {
              const event = JSON.parse(dataLine) as {
                type: string;
                text?: string;
                engine?: string;
                reason?: string;
              };
              if (event.type === "meta" && event.engine) {
                setEngineLabel(event.engine);
              } else if (event.type === "reset") {
                accumulated = "";
                setResponse("");
                if (event.reason) showToast(event.reason);
              } else if (event.type === "chunk" && event.text) {
                accumulated += event.text;
                setResponse(stripCodeFences(accumulated));
              }
            } catch {
              // Ignore malformed SSE chunks
            }
          }
        }
      } catch (err) {
        if ((err as Error)?.name !== "AbortError") {
          showToast("Stream interrupted — please retry.");
        }
      } finally {
        if (abortRef.current === controller) {
          setIsStreaming(false);
        }
      }
    },
    [llmConfig, showToast, tone]
  );

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleSelectDocument = useCallback(
    (doc: ContractDocument) => {
      // Deep copy clauses so preset state stays isolated per session
      const freshDoc: ContractDocument = {
        ...doc,
        clauses: doc.clauses.map((c) => ({ ...c, redlines: { ...c.redlines } })),
      };
      activeDocRef.current = freshDoc;
      setActiveDoc(freshDoc);
      setShowBurnWall(false);
      void streamScreen(freshDoc, "triage", { tone: "balanced" });
    },
    [streamScreen]
  );

  // Real OpenUI toolProvider handling Query("get_document_state") & Mutation("toggle_clause_stance")
  const toolProvider = useMemo(
    () => ({
      get_document_state: async () => {
        const doc = activeDocRef.current;
        if (!doc) return { clauses: [], pushbackClauses: [], totalAtRisk: 0, activeSavings: 0 };
        return buildDocumentState(doc);
      },
      toggle_clause_stance: async (args: Record<string, unknown>) => {
        const clauseId = typeof args.clauseId === "string" ? args.clauseId : "";
        const stance = (
          args.stance === "accepted" || args.stance === "rewrite" ? args.stance : "pushback"
        ) as ClauseStance;
        const nextState = updateClauseStance(clauseId, stance);
        if (clauseId === "__all_critical__") {
          showToast("All critical clauses flagged for Push Back");
        }
        return {
          ok: true,
          clauseId,
          stance,
          activeSavings: nextState?.activeSavings ?? 0,
        };
      },
    }),
    [showToast, updateClauseStance]
  );

  const handleAction = useCallback(
    (event: LibraryActionEvent<typeof fineprintLibrary>) => {
      switch (event.type) {
        case "ToggleClause": {
          const { clauseId, stance } = event.params;
          updateClauseStance(clauseId, stance);
          showToast(
            stance === "pushback"
              ? "Flagged clause for Push Back"
              : stance === "accepted"
                ? "Marked clause Accepted"
                : "Queued clause for Rewrite"
          );
          break;
        }
        case "SwitchView": {
          const doc = activeDocRef.current;
          if (!doc) return;
          const nextView = event.params.view;
          const currentTone =
            typeof liveState.$tone === "string" &&
            (liveState.$tone === "collaborative" ||
              liveState.$tone === "balanced" ||
              liveState.$tone === "firm")
              ? liveState.$tone
              : tone;
          setTone(currentTone);
          void streamScreen(doc, nextView, {
            tone: currentTone,
            focusClauseId: event.params.focusClauseId,
          });
          break;
        }
        case "CopyToClipboard": {
          const text = event.params.content;
          if (typeof navigator !== "undefined" && navigator.clipboard) {
            void navigator.clipboard.writeText(text).catch(() => {});
          }
          showToast(event.params.label ?? "Copied to clipboard");
          break;
        }
        case "DownloadRedline": {
          const { filename, content } = event.params;
          const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          a.remove();
          URL.revokeObjectURL(url);
          showToast(`Downloaded ${filename}`);
          break;
        }
        case "continue_conversation": {
          const doc = activeDocRef.current;
          if (!doc) return;
          void streamScreen(doc, "followup", { prompt: event.humanFriendlyMessage });
          break;
        }
        default:
          break;
      }
    },
    [liveState.$tone, showToast, streamScreen, tone, updateClauseStance]
  );

  const handleStateUpdate = useCallback((state: Record<string, unknown>) => {
    setLiveState(state);
    if (
      state.$tone === "collaborative" ||
      state.$tone === "balanced" ||
      state.$tone === "firm"
    ) {
      setTone(state.$tone);
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#0B0C0E] text-[#F5F4F0] selection:bg-[#F97316]/30 selection:text-white">
      {/* Persistent Top Workspace Bar */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#0B0C0E]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                abortRef.current?.abort();
                setActiveDoc(null);
                activeDocRef.current = null;
                setShowBurnWall(false);
              }}
              className="group flex shrink-0 cursor-pointer items-center gap-2 text-left"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#F97316]/40 bg-[#F97316]/15 text-[#F97316] transition-transform group-hover:scale-105">
                <Flame className="h-3.5 w-3.5" />
              </span>
              <span className="font-serif text-xl leading-none tracking-tight text-[#F5F4F0]">
                Fineprint
              </span>
              <span className="hidden rounded border border-white/10 bg-white/[0.03] px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-[#8B909B] xl:inline-block">
                OpenUI 1.0
              </span>
            </button>

            {activeDoc ? (
              <nav className="hidden items-center gap-0.5 border-l border-white/[0.08] pl-2.5 md:flex" aria-label="Workspace screens">
                {VIEW_TABS.map((tab) => {
                  const isCurrent = view === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => void streamScreen(activeDoc, tab.id)}
                      className={`shrink-0 cursor-pointer rounded-md px-2 py-1 font-mono text-[11px] transition-colors ${
                        isCurrent
                          ? "bg-white/[0.09] font-semibold text-[#F5F4F0]"
                          : "text-[#8B909B] hover:bg-white/[0.04] hover:text-[#D8D6CF]"
                      }`}
                    >
                      <span className="mr-1 text-[#F97316]">{tab.num}</span>
                      {tab.label}
                    </button>
                  );
                })}
              </nav>
            ) : null}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {activeDoc ? (
              <>
                <button
                  type="button"
                  onClick={() => setShowBurnWall(true)}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[#F97316]/40 bg-[#F97316]/12 px-2.5 py-1.5 text-xs font-medium text-[#FDBA74] transition-all hover:bg-[#F97316]/20 hover:text-white"
                >
                  <MessageSquareWarning className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">See ChatGPT Output</span>
                  <span className="sm:hidden">Burn</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowInspector((s) => !s)}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] transition-colors ${
                    showInspector
                      ? "border-[#10B981]/50 bg-[#10B981]/15 text-[#6EE7B7]"
                      : "border-white/10 bg-[#131518] text-[#B4B8C2] hover:border-white/20 hover:text-[#F5F4F0]"
                  }`}
                >
                  <Code2 className="h-3.5 w-3.5" />
                  <span className="hidden lg:inline">Inspect OpenUI Lang</span>
                  <span className="hidden sm:inline lg:hidden">OpenUI</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    abortRef.current?.abort();
                    setActiveDoc(null);
                    activeDocRef.current = null;
                  }}
                  title="Audit another contract"
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-white/10 bg-[#131518] px-2 py-1.5 text-xs text-[#9CA0AA] hover:border-white/20 hover:text-[#F5F4F0]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span className="hidden xl:inline">New</span>
                </button>
              </>
            ) : (
              <div className="hidden items-center gap-1.5 sm:flex">
                {PRESET_CONTRACTS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSelectDocument(p)}
                    className="cursor-pointer rounded-lg border border-white/8 bg-[#131518] px-2.5 py-1 font-mono text-[11px] text-[#9CA0AA] transition-colors hover:border-white/20 hover:text-[#F5F4F0]"
                  >
                    {p.id === "nyc-lease"
                      ? "NYC Lease"
                      : p.id === "series-b-offer"
                        ? "Series B Offer"
                        : "Agency MSA"}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowSettings(true)}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-white/10 bg-[#131518] px-2.5 py-1.5 font-mono text-[11px] text-[#9CA0AA] transition-colors hover:border-white/20 hover:text-[#F5F4F0]"
              title="Configure Instant vs Live LLM BYOK Engine"
            >
              <Settings2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {llmConfig.enabled ? `BYOK · ${llmConfig.provider}` : "Instant SSE"}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Zero-Chat Viewport */}
      <main className="relative">
        {!activeDoc ? (
          <IntakeView onSelectDocument={handleSelectDocument} />
        ) : (
          <div className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6">
            {/* Mobile screen tabs */}
            <div className="mb-5 flex gap-1.5 overflow-x-auto pb-1 md:hidden">
              {VIEW_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => void streamScreen(activeDoc, tab.id)}
                  className={`shrink-0 cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs ${
                    view === tab.id
                      ? "border-[#F97316]/50 bg-[#F97316]/15 text-[#F5F4F0]"
                      : "border-white/10 bg-[#131518] text-[#9CA0AA]"
                  }`}
                >
                  {tab.num} {tab.label}
                </button>
              ))}
            </div>

            {/* Subtle Streaming Telemetry Pill */}
            {isStreaming ? (
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#F97316]/30 bg-[#F97316]/10 px-3 py-1 font-mono text-[11px] text-[#FDBA74]">
                <Radio className="h-3.5 w-3.5 animate-pulse" />
                <span>Streaming OpenUI Lang 1.0 workspace...</span>
              </div>
            ) : null}

            {/* Real @openuidev/react-lang Renderer */}
            <Renderer
              key={`${activeDoc.id}-${streamKey}`}
              response={response || null}
              library={fineprintLibrary}
              isStreaming={isStreaming}
              toolProvider={toolProvider}
              onAction={handleAction}
              onStateUpdate={handleStateUpdate}
              onParseResult={setParseResult}
              onError={setOpenuiErrors}
              queryLoader={null}
            />
          </div>
        )}
      </main>

      {/* Burn the Chat Comparison Overlay */}
      {showBurnWall && activeDoc ? (
        <BurnOverlay
          doc={activeDoc}
          // The workspace re-streams under the burn, so the wipe uncovers the UI assembling.
          onBurnStart={() => void streamScreen(activeDoc, view, { tone })}
          onBurnComplete={() => setShowBurnWall(false)}
        />
      ) : null}

      {/* Live OpenUI Lang 1.0 Inspector Drawer */}
      <OpenUIInspector
        open={showInspector}
        onClose={() => setShowInspector(false)}
        source={response}
        isStreaming={isStreaming}
        engineLabel={engineLabel}
        parseResult={parseResult}
        errors={openuiErrors}
        liveState={liveState}
      />

      {/* BYOK LLM Settings Modal */}
      <SettingsModal
        open={showSettings}
        config={llmConfig}
        onSave={(next) => {
          setLlmConfig(next);
          showToast(
            next.enabled
              ? `Switched to Live LLM BYOK (${next.provider})`
              : "Switched to Instant OpenUI SSE Engine"
          );
        }}
        onClose={() => setShowSettings(false)}
      />

      {/* Subtle Floating Toast */}
      {toast ? (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl border border-[#10B981]/35 bg-[#131518]/95 px-4 py-2.5 text-xs font-medium text-[#F5F4F0] shadow-2xl backdrop-blur-md"
        >
          <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
          <span>{toast}</span>
        </div>
      ) : null}
    </div>
  );
}
