"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  createLibrary,
  defineComponent,
  useIsStreaming,
  useStateField,
  useTriggerAction,
} from "@openuidev/react-lang";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  FileText,
  Flame,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { FINEPRINT_ACTIONS, FINEPRINT_FUNCTIONS } from "./openui-functions";
import {
  ActionDockSchema,
  ButtonSchema,
  CalloutSchema,
  CardSchema,
  ClauseCardSchema,
  ColSchema,
  CounterEmailSchema,
  ExposureStripSchema,
  FilterBarSchema,
  LeverageDialSchema,
  RedlineDiffSchema,
  RiskRadarSchema,
  ScenarioChartSchema,
  ScenarioControlsSchema,
  StackSchema,
  TableSchema,
  TagSchema,
  TextContentSchema,
  WorkspaceSchema,
} from "./openui-schemas";

function formatUsd(n: number): string {
  if (!Number.isFinite(n)) return "$0";
  const sign = n < 0 ? "-" : "";
  return `${sign}$${Math.round(Math.abs(n)).toLocaleString("en-US")}`;
}

function renderChildList(
  items: unknown,
  renderNode: (value: unknown) => React.ReactNode
): React.ReactNode {
  if (!items) return null;
  if (!Array.isArray(items)) return renderNode(items);
  return items.map((child, idx) => {
    if (Array.isArray(child)) {
      return (
        <React.Fragment key={`grp-${idx}`}>
          {renderChildList(child, renderNode)}
        </React.Fragment>
      );
    }
    if (child == null) return null;
    const key =
      typeof child === "object" && "componentId" in child && typeof (child as { componentId?: string }).componentId === "string"
        ? (child as { componentId: string }).componentId
        : `item-${idx}`;
    return <React.Fragment key={key}>{renderNode(child)}</React.Fragment>;
  });
}

// ---------------------------------------------------------------------------
// Primitives
// ---------------------------------------------------------------------------

const TextContent = defineComponent({
  name: "TextContent",
  description: "Editorial text block",
  props: TextContentSchema,
  component: ({ props }) => {
    const styles: Record<string, string> = {
      body: "text-sm leading-relaxed text-[#D8D6CF]",
      muted: "text-xs leading-relaxed text-[#8B909B]",
      lead: "text-base leading-relaxed text-[#F5F4F0]",
      mono: "font-mono text-xs text-[#C6C9D1]",
      eyebrow: "font-mono text-[11px] uppercase tracking-[0.16em] text-[#F97316]",
    };
    return <p className={styles[props.variant ?? "body"]}>{props.text}</p>;
  },
});

const Tag = defineComponent({
  name: "Tag",
  description: "Semantic status badge",
  props: TagSchema,
  component: ({ props }) => {
    const tones: Record<string, string> = {
      neutral: "border-white/10 bg-white/[0.04] text-[#C6C9D1]",
      ember: "border-[#F97316]/35 bg-[#F97316]/12 text-[#FB923C]",
      crimson: "border-[#EF4444]/35 bg-[#EF4444]/12 text-[#FCA5A5]",
      emerald: "border-[#10B981]/35 bg-[#10B981]/12 text-[#6EE7B7]",
      amber: "border-[#F59E0B]/35 bg-[#F59E0B]/12 text-[#FCD34D]",
    };
    return (
      <span
        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium tracking-wide ${tones[props.tone ?? "neutral"]}`}
      >
        {props.label}
      </span>
    );
  },
});

const Callout = defineComponent({
  name: "Callout",
  description: "Highlighted tactical legal callout",
  props: CalloutSchema,
  component: ({ props }) => {
    const toneStyles: Record<string, { box: string; icon: string; title: string }> = {
      ember: {
        box: "border-[#F97316]/25 bg-[#F97316]/[0.06]",
        icon: "text-[#F97316]",
        title: "text-[#FDBA74]",
      },
      crimson: {
        box: "border-[#EF4444]/25 bg-[#EF4444]/[0.06]",
        icon: "text-[#EF4444]",
        title: "text-[#FCA5A5]",
      },
      emerald: {
        box: "border-[#10B981]/25 bg-[#10B981]/[0.06]",
        icon: "text-[#10B981]",
        title: "text-[#6EE7B7]",
      },
      neutral: {
        box: "border-white/10 bg-[#131518]",
        icon: "text-[#9CA0AA]",
        title: "text-[#F5F4F0]",
      },
    };
    const s = toneStyles[props.tone ?? "neutral"];
    return (
      <div className={`rounded-xl border px-4 py-3.5 ${s.box}`}>
        <div className="flex items-start gap-3">
          <Scale className={`mt-0.5 h-4 w-4 shrink-0 ${s.icon}`} />
          <div className="space-y-1">
            <h4 className={`text-xs font-semibold uppercase tracking-[0.1em] ${s.title}`}>
              {props.title}
            </h4>
            <p className="text-sm leading-relaxed text-[#D8D6CF]">{props.body}</p>
          </div>
        </div>
      </div>
    );
  },
});

const Button = defineComponent({
  name: "Button",
  description: "Interactive action trigger button",
  props: ButtonSchema,
  component: ({ props }) => {
    const triggerAction = useTriggerAction();
    const isStreaming = useIsStreaming();
    const variants: Record<string, string> = {
      primary:
        "bg-[#F97316] text-[#0B0C0E] hover:bg-[#FB923C] font-semibold shadow-[0_0_20px_rgba(249,115,22,0.22)]",
      secondary:
        "border border-white/12 bg-[#1A1D21] text-[#F5F4F0] hover:bg-[#22262C] hover:border-white/20",
      ghost: "border border-white/8 bg-transparent text-[#B4B8C2] hover:text-[#F5F4F0] hover:bg-white/[0.04]",
      danger: "border border-[#EF4444]/35 bg-[#EF4444]/12 text-[#FCA5A5] hover:bg-[#EF4444]/20",
      emerald: "border border-[#10B981]/35 bg-[#10B981]/15 text-[#6EE7B7] hover:bg-[#10B981]/25",
    };

    return (
      <button
        type="button"
        disabled={isStreaming}
        onClick={() => triggerAction(props.label, undefined, props.action as never)}
        className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-50 ${variants[props.variant ?? "secondary"]}`}
      >
        {props.label}
      </button>
    );
  },
});

const Col = defineComponent({
  name: "Col",
  description: "Typed column inside a Table",
  props: ColSchema,
  component: () => null,
});

const Table = defineComponent({
  name: "Table",
  description: "Structured financial or clause comparison table",
  props: TableSchema,
  component: ({ props }) => {
    const cols = (Array.isArray(props.columns) ? props.columns : [])
      .filter((c): c is { props: { label: string; data: unknown[]; align?: "left" | "right" } } =>
        Boolean(c && typeof c === "object" && "props" in c)
      )
      .map((c) => c.props);

    const rowCount = cols.reduce(
      (max, col) => Math.max(max, Array.isArray(col.data) ? col.data.length : 0),
      0
    );

    return (
      <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#131518]">
        {props.caption ? (
          <div className="border-b border-white/[0.07] px-5 py-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9CA0AA]">
              {props.caption}
            </span>
          </div>
        ) : null}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/[0.07] bg-white/[0.02]">
                {cols.map((col, idx) => (
                  <th
                    key={idx}
                    className={`px-5 py-3 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#8B909B] ${
                      col.align === "right" ? "text-right" : "text-left"
                    }`}
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {Array.from({ length: rowCount }).map((_, rIdx) => (
                <tr key={rIdx} className="transition-colors hover:bg-white/[0.02]">
                  {cols.map((col, cIdx) => {
                    const val = Array.isArray(col.data) ? col.data[rIdx] : "";
                    const isLastCol = cIdx === cols.length - 1 && cols.length > 2;
                    return (
                      <td
                        key={cIdx}
                        className={`px-5 py-3.5 text-xs sm:text-sm ${
                          col.align === "right" ? "text-right font-mono tabular-nums" : "text-left"
                        } ${
                          cIdx === 0
                            ? "font-medium text-[#F5F4F0]"
                            : isLastCol
                              ? "text-[#6EE7B7]"
                              : "text-[#B4B8C2]"
                        }`}
                      >
                        {val == null ? "—" : String(val)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  },
});

const Stack = defineComponent({
  name: "Stack",
  description: "Vertical or horizontal layout stack",
  props: StackSchema,
  component: ({ props, renderNode }) => {
    const gapMap = { sm: "gap-2.5", md: "gap-4", lg: "gap-6" };
    const dir = props.direction === "row" ? "flex-row flex-wrap items-center" : "flex-col";
    return (
      <div className={`flex ${dir} ${gapMap[props.gap ?? "md"]}`}>
        {renderChildList(props.children, renderNode)}
      </div>
    );
  },
});

const Card = defineComponent({
  name: "Card",
  description: "Elevated paper-charcoal panel",
  props: CardSchema,
  component: ({ props, renderNode }) => (
    <div className="rounded-xl border border-white/[0.08] bg-[#131518] p-5">
      <div className="mb-4 border-b border-white/[0.06] pb-3">
        <h3 className="font-serif text-xl text-[#F5F4F0]">{props.title}</h3>
        {props.subtitle ? <p className="mt-0.5 text-xs text-[#8B909B]">{props.subtitle}</p> : null}
      </div>
      <div className="space-y-3">{renderChildList(props.children, renderNode)}</div>
    </div>
  ),
});

// ---------------------------------------------------------------------------
// Fineprint Domain Components
// ---------------------------------------------------------------------------

const RiskRadar = defineComponent({
  name: "RiskRadar",
  description: "Radial 0-100 risk gauge with grade and 4 category bars",
  props: RiskRadarSchema,
  component: ({ props }) => {
    const clamped = Math.max(0, Math.min(100, props.score ?? 0));
    const radius = 56;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (clamped / 100) * circumference;

    const strokeColor =
      clamped >= 80 ? "#EF4444" : clamped >= 65 ? "#F97316" : clamped >= 45 ? "#F59E0B" : "#10B981";
    const gradeStyle =
      clamped >= 80
        ? "border-[#EF4444]/40 bg-[#EF4444]/15 text-[#FCA5A5]"
        : clamped >= 65
          ? "border-[#F97316]/40 bg-[#F97316]/15 text-[#FDBA74]"
          : "border-[#F59E0B]/40 bg-[#F59E0B]/15 text-[#FCD34D]";

    const categories = [
      { label: "Financial Exposure", value: props.financial, color: "bg-[#F97316]" },
      { label: "Legal & Liability", value: props.legal, color: "bg-[#EF4444]" },
      { label: "Lock-In & Flexibility", value: props.flexibility, color: "bg-[#F59E0B]" },
      { label: "IP & Ownership", value: props.ip, color: "bg-[#38BDF8]" },
    ];

    return (
      <section className="grid grid-cols-1 gap-5 rounded-2xl border border-white/[0.08] bg-[#131518] p-5 lg:grid-cols-12">
        <div className="flex items-center gap-5 lg:col-span-5">
          <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
            <svg className="h-32 w-32 -rotate-90" viewBox="0 0 140 140" aria-label="Risk score gauge">
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke="rgba(255,255,255,0.07)"
                strokeWidth="9"
              />
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke={strokeColor}
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                className="transition-all duration-700 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono text-3xl font-semibold tabular-nums text-[#F5F4F0]">
                {clamped}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#8B909B]">
                / 100 Risk
              </span>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-xs font-bold ${gradeStyle}`}
              >
                GRADE {props.grade}
              </span>
              <span className="font-mono text-xs uppercase tracking-[0.12em] text-[#F97316]">
                {props.riskLabel}
              </span>
            </div>
            <p className="text-sm leading-relaxed text-[#D8D6CF]">{props.summary}</p>
          </div>
        </div>

        <div className="flex flex-col justify-center space-y-3.5 border-t border-white/[0.06] pt-5 lg:col-span-7 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8B909B]">
              Exposure Vectors
            </span>
            <span className="font-mono text-[11px] text-[#6B707B]">0 = Clean · 100 = Severe</span>
          </div>
          {categories.map((cat) => (
            <div key={cat.label} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#D8D6CF]">{cat.label}</span>
                <span className="font-mono tabular-nums text-[#F5F4F0]">{cat.value}/100</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
                <div
                  className={`h-full rounded-full transition-all duration-700 ease-out ${cat.color}`}
                  style={{ width: `${Math.max(4, Math.min(100, cat.value))}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  },
});

const ExposureStrip = defineComponent({
  name: "ExposureStrip",
  description: "4-metric KPI strip showing financial exposure, savings, critical count, and leverage",
  props: ExposureStripSchema,
  component: ({ props }) => {
    const metrics = [
      {
        label: "Total At-Risk Exposure",
        value: props.totalAtRisk,
        sub: "Quantified trap downside",
        accent: "text-[#FCA5A5]",
      },
      {
        label: "Active Redline Target",
        value: props.negotiableSavings,
        sub:
          props.pushbackCount !== undefined
            ? `Across ${props.pushbackCount} active pushback asks`
            : "Live @CalcSavings total",
        accent: "text-[#6EE7B7]",
      },
      {
        label: "Critical Clauses",
        value: String(props.criticalCount),
        sub: "Must redline before signing",
        accent: "text-[#FB923C]",
      },
      {
        label: "Leverage Score",
        // leverageScore reads from the docState Query, which streams in after the layout.
        value: props.leverageScore == null ? "—" : `${props.leverageScore}/100`,
        sub: props.leverageScore >= 75 ? "Strong walk-away posture" : "Moderate market leverage",
        accent: "text-[#F5F4F0]",
      },
    ];

    return (
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {metrics.map((m) => (
          <div
            key={m.label}
            className="rounded-xl border border-white/[0.08] bg-[#131518] px-4 py-3.5 transition-colors hover:border-white/[0.14]"
          >
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8B909B]">
              {m.label}
            </div>
            <div className={`mt-1.5 font-mono text-2xl font-semibold tabular-nums ${m.accent}`}>
              {m.value}
            </div>
            <div className="mt-1 text-[11px] text-[#7D828E]">{m.sub}</div>
          </div>
        ))}
      </section>
    );
  },
});

const FilterBar = defineComponent({
  name: "FilterBar",
  description: "Interactive severity filter chips bound to $severity",
  props: FilterBarSchema,
  component: ({ props }) => {
    const triggerAction = useTriggerAction();
    const isStreaming = useIsStreaming();
    const severityField = useStateField("severity", props.activeSeverity);
    const active = typeof severityField.value === "string" ? severityField.value : "all";

    const chips = [
      { key: "all", label: "All Clauses", count: props.totalCount, action: props.onAll, dot: "bg-[#F5F4F0]" },
      { key: "critical", label: "Critical", count: props.criticalCount, action: props.onCritical, dot: "bg-[#EF4444]" },
      { key: "negotiate", label: "Negotiate", count: props.negotiateCount, action: props.onNegotiate, dot: "bg-[#F59E0B]" },
      { key: "standard", label: "Standard", count: props.standardCount, action: props.onStandard, dot: "bg-[#6B707B]" },
    ];

    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[#131518]/80 px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {chips.map((chip) => {
            const isSelected = active === chip.key;
            return (
              <button
                key={chip.key}
                type="button"
                disabled={isStreaming}
                onClick={() => {
                  if (chip.action) {
                    triggerAction(`Filter ${chip.label}`, undefined, chip.action as never);
                  } else {
                    severityField.setValue(chip.key);
                  }
                }}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ${
                  isSelected
                    ? "border-[#F97316]/50 bg-[#F97316]/15 text-[#F5F4F0]"
                    : "border-white/[0.07] bg-[#1A1D21] text-[#9CA0AA] hover:border-white/15 hover:text-[#F5F4F0]"
                }`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${chip.dot}`} />
                <span>{chip.label}</span>
                <span className="font-mono text-[11px] opacity-75">{chip.count}</span>
              </button>
            );
          })}
        </div>
        <div className="hidden items-center gap-1.5 font-mono text-[11px] text-[#6B707B] sm:flex">
          <Sparkles className="h-3.5 w-3.5 text-[#F97316]" />
          <span>Reactive OpenUI $severity filter</span>
        </div>
      </div>
    );
  },
});

const ClauseCard = defineComponent({
  name: "ClauseCard",
  description: "Expandable clause audit card with Push Back / Accept / Rewrite triggers",
  props: ClauseCardSchema,
  component: ({ props }) => {
    const triggerAction = useTriggerAction();
    const isStreaming = useIsStreaming();
    const [expanded, setExpanded] = useState(props.severity === "critical");

    const severityMeta = {
      critical: {
        stripe: "bg-[#EF4444]",
        badge: "border-[#EF4444]/35 bg-[#EF4444]/12 text-[#FCA5A5]",
        label: "CRITICAL",
      },
      negotiate: {
        stripe: "bg-[#F59E0B]",
        badge: "border-[#F59E0B]/35 bg-[#F59E0B]/12 text-[#FCD34D]",
        label: "NEGOTIATE",
      },
      standard: {
        stripe: "bg-[#525866]",
        badge: "border-white/10 bg-white/[0.04] text-[#9CA0AA]",
        label: "STANDARD",
      },
    }[props.severity];

    const isPushback = props.stance === "pushback" || props.stance === "rewrite";

    return (
      <article className="relative overflow-hidden rounded-xl border border-white/[0.08] bg-[#131518] transition-colors hover:border-white/[0.14]">
        <div className={`absolute bottom-0 left-0 top-0 w-1 ${severityMeta.stripe}`} />

        <div className="p-5 pl-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-semibold text-[#F97316]">
                  {props.section}
                </span>
                <span
                  className={`inline-flex items-center rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider ${severityMeta.badge}`}
                >
                  {severityMeta.label}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7D828E]">
                  {props.category}
                </span>
              </div>
              <h3 className="text-base font-semibold text-[#F5F4F0]">{props.title}</h3>
            </div>

            <div className="flex items-center gap-2">
              {props.dollarImpactFormatted !== "$0" ? (
                <span className="rounded-lg border border-[#EF4444]/25 bg-[#EF4444]/10 px-2.5 py-1 font-mono text-xs font-semibold tabular-nums text-[#FCA5A5]">
                  {props.dollarImpactFormatted} at risk
                </span>
              ) : (
                <span className="rounded-lg border border-white/8 bg-white/[0.03] px-2.5 py-1 font-mono text-xs text-[#8B909B]">
                  $0 direct impact
                </span>
              )}
            </div>
          </div>

          <p className="mt-2.5 text-sm leading-relaxed text-[#C9C7C0]">{props.explanation}</p>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 text-[#8B909B]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#10B981]" />
              <span>
                Market norm: <strong className="font-medium text-[#D8D6CF]">{props.marketNorm}</strong>
              </span>
            </span>

            <button
              type="button"
              onClick={() => setExpanded((e) => !e)}
              className="inline-flex cursor-pointer items-center gap-1 font-mono text-[11px] text-[#9CA0AA] transition-colors hover:text-[#F5F4F0]"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>{expanded ? "Hide contract text" : "View exact excerpt"}</span>
              {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
          </div>

          {expanded ? (
            <blockquote className="mt-3 rounded-lg border border-white/[0.06] bg-[#0B0C0E] px-4 py-3 font-mono text-xs leading-relaxed text-[#9CA0AA]">
              &ldquo;{props.excerpt}&rdquo;
            </blockquote>
          ) : null}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-3.5">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7D828E]">
                Stance:
              </span>
              {isPushback ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#F97316]/35 bg-[#F97316]/12 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#FDBA74]">
                  <ShieldAlert className="h-3 w-3" />
                  Pushing Back
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[11px] text-[#9CA0AA]">
                  <CheckCircle2 className="h-3 w-3 text-[#10B981]" />
                  Accepted
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isStreaming}
                onClick={() => triggerAction(`Push back on ${props.section}`, undefined, props.onPushBack as never)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ${
                  isPushback
                    ? "border-[#F97316] bg-[#F97316] text-[#0B0C0E] font-semibold"
                    : "border-white/10 bg-[#1A1D21] text-[#D8D6CF] hover:border-[#F97316]/50 hover:text-[#FDBA74]"
                }`}
              >
                <Flame className="h-3.5 w-3.5" />
                Push Back
              </button>
              <button
                type="button"
                disabled={isStreaming}
                onClick={() => triggerAction(`Accept ${props.section}`, undefined, props.onAccept as never)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ${
                  !isPushback
                    ? "border-[#10B981]/50 bg-[#10B981]/15 text-[#6EE7B7]"
                    : "border-white/10 bg-[#1A1D21] text-[#9CA0AA] hover:border-white/20 hover:text-[#F5F4F0]"
                }`}
              >
                <Check className="h-3.5 w-3.5" />
                Accept
              </button>
              {props.severity !== "standard" ? (
                <button
                  type="button"
                  disabled={isStreaming}
                  onClick={() => triggerAction(`Rewrite ${props.section}`, undefined, props.onRewrite as never)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/10 bg-transparent px-3 py-1.5 text-xs font-medium text-[#B4B8C2] transition-colors hover:border-white/20 hover:bg-white/[0.04] hover:text-[#F5F4F0]"
                >
                  Rewrite
                  <ArrowRight className="h-3 w-3" />
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </article>
    );
  },
});

const LeverageDial = defineComponent({
  name: "LeverageDial",
  description: "3-stop Collaborative / Balanced / Firm tone selector bound to $tone",
  props: LeverageDialSchema,
  component: ({ props }) => {
    const triggerAction = useTriggerAction();
    const isStreaming = useIsStreaming();
    const toneField = useStateField("tone", props.tone);
    const activeTone = typeof toneField.value === "string" ? toneField.value : "balanced";

    const stops = [
      {
        key: "collaborative",
        label: "Collaborative",
        desc: "Warm, relationship-first phrasing; preserves goodwill while trimming the sharpest traps.",
        action: props.onCollaborative,
      },
      {
        key: "balanced",
        label: "Balanced",
        desc: "Market-standard redlines citing statute or peer benchmarks. Highest close rate.",
        action: props.onBalanced,
      },
      {
        key: "firm",
        label: "Firm",
        desc: "Zero-concession walk-away posture demanding full deletion of one-sided clauses.",
        action: props.onFirm,
      },
    ];

    const currentStop = stops.find((s) => s.key === activeTone) ?? stops[1];

    return (
      <section className="rounded-2xl border border-white/[0.08] bg-[#131518] p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Sliders className="h-4 w-4 text-[#F97316]" />
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9CA0AA]">
                Negotiation Firmness Dial
              </span>
            </div>
            <p className="mt-1 text-xs text-[#8B909B]">{currentStop.desc}</p>
          </div>

          <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#0B0C0E] p-1">
            {stops.map((stop) => {
              const selected = activeTone === stop.key;
              return (
                <button
                  key={stop.key}
                  type="button"
                  disabled={isStreaming}
                  onClick={() => {
                    if (stop.action) {
                      triggerAction(`Set tone to ${stop.label}`, undefined, stop.action as never);
                    } else {
                      toneField.setValue(stop.key);
                    }
                  }}
                  className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-medium transition-all ${
                    selected
                      ? "bg-[#F97316] text-[#0B0C0E] font-semibold shadow-sm"
                      : "text-[#9CA0AA] hover:text-[#F5F4F0]"
                  }`}
                >
                  {stop.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>
    );
  },
});

const RedlineDiff = defineComponent({
  name: "RedlineDiff",
  description: "Crimson strikethrough vs emerald counter-language redline card with toggle",
  props: RedlineDiffSchema,
  component: ({ props }) => {
    const triggerAction = useTriggerAction();
    const isStreaming = useIsStreaming();

    return (
      <article
        className={`rounded-xl border transition-all ${
          props.included
            ? "border-[#10B981]/30 bg-[#131518]"
            : "border-white/[0.06] bg-[#131518]/50 opacity-65"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-3.5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              role="checkbox"
              aria-checked={props.included}
              disabled={isStreaming}
              onClick={() => triggerAction(`Toggle redline ${props.section}`, undefined, props.onToggle as never)}
              className={`flex h-5 w-5 cursor-pointer items-center justify-center rounded border transition-colors ${
                props.included
                  ? "border-[#10B981] bg-[#10B981] text-[#0B0C0E]"
                  : "border-white/25 bg-[#0B0C0E] text-transparent hover:border-white/40"
              }`}
            >
              <Check className="h-3.5 w-3.5 stroke-[3]" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-semibold text-[#F97316]">
                  {props.section}
                </span>
                <h3 className="text-sm font-semibold text-[#F5F4F0]">{props.title}</h3>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#9CA0AA]">
              {props.tone}
            </span>
            {props.dollarImpactFormatted !== "$0" ? (
              <span className="rounded-md border border-[#10B981]/35 bg-[#10B981]/12 px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums text-[#6EE7B7]">
                +{props.dollarImpactFormatted} saved
              </span>
            ) : null}
          </div>
        </div>

        <div className="grid grid-cols-1 divide-y divide-white/[0.06] lg:grid-cols-2 lg:divide-x lg:divide-y-0">
          <div className="bg-[#EF4444]/[0.04] p-4">
            <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#FCA5A5]">
              − Original Clause (Strike)
            </div>
            <p className="font-mono text-xs leading-relaxed text-[#FCA5A5]/80 line-through decoration-[#EF4444]/60">
              {props.originalExcerpt}
            </p>
          </div>
          <div className="bg-[#10B981]/[0.04] p-4">
            <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#6EE7B7]">
              + Proposed Counter-Language
            </div>
            <p className="font-mono text-xs leading-relaxed text-[#D1FAE5]">
              {props.counterLanguage}
            </p>
          </div>
        </div>

        <div className="border-t border-white/[0.06] px-5 py-2.5 text-xs text-[#9CA0AA]">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#F97316]">
            Rationale:{" "}
          </span>
          {props.talkingPoint}
        </div>
      </article>
    );
  },
});

const ScenarioControls = defineComponent({
  name: "ScenarioControls",
  description: "Interactive sliders & presets driving live financial modeling",
  props: ScenarioControlsSchema,
  component: ({ props }) => {
    const exitMult = useStateField("exitMultiple", props.exitMultiple);
    const tenure = useStateField("tenureMonths", props.tenureMonths);
    const earlyExit = useStateField("earlyExitMonth", props.earlyExitMonth);
    const rentBump = useStateField("rentBump", props.rentBump);

    const exitMultVal = Number(exitMult.value ?? 3);
    const tenureVal = Number(tenure.value ?? 12);
    const earlyExitVal = Number(earlyExit.value ?? 7);
    const rentBumpVal = Number(rentBump.value ?? 8);

    if (props.category === "lease") {
      return (
        <section className="rounded-2xl border border-white/[0.08] bg-[#131518] p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-serif text-xl text-[#F5F4F0]">Lease Scenario Assumptions</h3>
              <p className="text-xs text-[#8B909B]">
                Drag sliders to stress-test early move-out penalties and Year-2 auto-renewal jumps.
              </p>
            </div>
            <div className="flex gap-1.5">
              {[
                { label: "Stay 12m", m: 12, e: 12, r: 8 },
                { label: "Relocate Mo 7", m: 12, e: 7, r: 8 },
                { label: "Stay 24m (Auto-Renew)", m: 24, e: 24, r: 8 },
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    tenure.setValue(p.m);
                    earlyExit.setValue(p.e);
                    rentBump.setValue(p.r);
                  }}
                  className="cursor-pointer rounded-md border border-white/10 bg-[#1A1D21] px-2.5 py-1 font-mono text-[11px] text-[#C6C9D1] hover:border-[#F97316]/50 hover:text-[#F5F4F0]"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <label className="block space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-[#B4B8C2]">Planned Stay Horizon</span>
                <span className="font-mono font-semibold text-[#F5F4F0]">{tenureVal} months</span>
              </div>
              <input
                type="range"
                min={6}
                max={36}
                step={1}
                value={tenureVal}
                onChange={(e) => tenure.setValue(Number(e.target.value))}
                className="w-full accent-[#F97316]"
              />
            </label>

            <label className="block space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-[#B4B8C2]">Early-Exit Stress Month</span>
                <span className="font-mono font-semibold text-[#FCA5A5]">
                  {earlyExitVal >= 12 ? "No early exit" : `Month ${earlyExitVal}`}
                </span>
              </div>
              <input
                type="range"
                min={3}
                max={12}
                step={1}
                value={Math.min(12, earlyExitVal)}
                onChange={(e) => earlyExit.setValue(Number(e.target.value))}
                className="w-full accent-[#EF4444]"
              />
            </label>

            <label className="block space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-[#B4B8C2]">Year-2 Renewal Rent Bump</span>
                <span className="font-mono font-semibold text-[#FDBA74]">{rentBumpVal}%</span>
              </div>
              <input
                type="range"
                min={2}
                max={12}
                step={1}
                value={rentBumpVal}
                onChange={(e) => rentBump.setValue(Number(e.target.value))}
                className="w-full accent-[#F97316]"
              />
            </label>
          </div>
        </section>
      );
    }

    if (props.category === "offer") {
      return (
        <section className="rounded-2xl border border-white/[0.08] bg-[#131518] p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-serif text-xl text-[#F5F4F0]">Equity & Exit Simulator</h3>
              <p className="text-xs text-[#8B909B]">
                Model the real dollar cost of a 90-day exercise window vs. a 7-year extended window.
              </p>
            </div>
            <div className="flex gap-1.5">
              {[
                { label: "2x Acq · 24m", mult: 2, ten: 24 },
                { label: "4x IPO · 36m", mult: 4, ten: 36 },
                { label: "8x Breakout · 48m", mult: 8, ten: 48 },
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    exitMult.setValue(p.mult);
                    tenure.setValue(p.ten);
                  }}
                  className="cursor-pointer rounded-md border border-white/10 bg-[#1A1D21] px-2.5 py-1 font-mono text-[11px] text-[#C6C9D1] hover:border-[#F97316]/50 hover:text-[#F5F4F0]"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <label className="block space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-[#B4B8C2]">Exit Valuation Multiple</span>
                <span className="font-mono font-semibold text-[#6EE7B7]">{exitMultVal}x Series B</span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                step={1}
                value={exitMultVal}
                onChange={(e) => exitMult.setValue(Number(e.target.value))}
                className="w-full accent-[#10B981]"
              />
            </label>

            <label className="block space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-[#B4B8C2]">Departure Tenure Before Liquidity</span>
                <span className="font-mono font-semibold text-[#F5F4F0]">{tenureVal} months</span>
              </div>
              <input
                type="range"
                min={12}
                max={48}
                step={6}
                value={tenureVal}
                onChange={(e) => tenure.setValue(Number(e.target.value))}
                className="w-full accent-[#F97316]"
              />
            </label>
          </div>
        </section>
      );
    }

    // MSA or Custom
    return (
      <section className="rounded-2xl border border-white/[0.08] bg-[#131518] p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-serif text-xl text-[#F5F4F0]">Scope & Cashflow Stress Test</h3>
            <p className="text-xs text-[#8B909B]">
              Simulate extra revision rounds and payment delays to see effective hourly rate erosion.
            </p>
          </div>
          <div className="flex gap-1.5">
            {[
              { label: "Smooth Sprint", mult: 1, ten: 2 },
              { label: "Typical Creep", mult: 3, ten: 3 },
              { label: "Worst Case", mult: 6, ten: 5 },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  exitMult.setValue(p.mult);
                  tenure.setValue(p.ten);
                }}
                className="cursor-pointer rounded-md border border-white/10 bg-[#1A1D21] px-2.5 py-1 font-mono text-[11px] text-[#C6C9D1] hover:border-[#F97316]/50 hover:text-[#F5F4F0]"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <label className="block space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-[#B4B8C2]">Extra Unscoped Revision Cycles</span>
              <span className="font-mono font-semibold text-[#FCA5A5]">{exitMultVal} extra rounds</span>
            </div>
            <input
              type="range"
              min={0}
              max={8}
              step={1}
              value={exitMultVal}
              onChange={(e) => exitMult.setValue(Number(e.target.value))}
              className="w-full accent-[#EF4444]"
            />
          </label>

          <label className="block space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-[#B4B8C2]">Receivable Wait Horizon</span>
              <span className="font-mono font-semibold text-[#FDBA74]">{tenureVal} months</span>
            </div>
            <input
              type="range"
              min={1}
              max={6}
              step={1}
              value={tenureVal}
              onChange={(e) => tenure.setValue(Number(e.target.value))}
              className="w-full accent-[#F97316]"
            />
          </label>
        </div>
      </section>
    );
  },
});

const ScenarioChart = defineComponent({
  name: "ScenarioChart",
  description: "Live SVG comparison chart contrasting As-Written vs Redlined outcomes",
  props: ScenarioChartSchema,
  component: ({ props }) => {
    const model = useMemo(() => {
      if (props.category === "lease") {
        const months = Math.max(6, props.tenureMonths);
        const baseMonthly = 4250;
        const year1Base = baseMonthly * Math.min(12, months);
        const extraMonths = Math.max(0, months - 12);
        const asWrittenFees = 3800 + 450 + 185 * months + 475;
        const asWrittenExtraRent = extraMonths * baseMonthly * (1 + props.rentBump / 100);
        const asWrittenExitPenalty = props.earlyExitMonth < 12 ? 12750 + 4250 : 0;
        const asWrittenTotal = Math.round(year1Base + asWrittenExtraRent + asWrittenFees + asWrittenExitPenalty);

        const redlinedExtraRent = extraMonths * baseMonthly * 1.03;
        const redlinedExitPenalty = props.earlyExitMonth < 12 ? baseMonthly : 0;
        const redlinedTotal = Math.round(year1Base + redlinedExtraRent + redlinedExitPenalty);

        const saved = Math.max(0, asWrittenTotal - redlinedTotal);
        return {
          metricLabel: "Total Out-of-Pocket Lease Cost",
          higherIsBetter: false,
          asWritten: asWrittenTotal,
          redlined: redlinedTotal,
          delta: saved,
          deltaLabel: "Cash Saved With Redlines",
          bars: [
            { label: "As-Written Contract", value: asWrittenTotal, tone: "crimson" as const },
            { label: "With Fineprint Redlines", value: redlinedTotal, tone: "emerald" as const },
          ],
          note:
            props.earlyExitMonth < 12
              ? `Leaving at Month ${props.earlyExitMonth} triggers $17,000 in liquidated damages + deposit forfeiture as written, vs. $4,250 capped buyout.`
              : `Over ${months} months with a ${props.rentBump}% Year-2 escalation, removing hidden surcharges and capping renewal saves ${formatUsd(saved)}.`,
        };
      }

      if (props.category === "offer") {
        const vestedFraction = Math.min(1, props.tenureMonths / 48);
        const sharesVested = Math.round(180000 * vestedFraction);
        const strikeCost = sharesVested * 1.85;
        const exitSharePrice = 2.33 * props.exitMultiple;
        const grossValue = sharesVested * exitSharePrice;
        const netEquityValue = Math.max(0, grossValue - strikeCost);
        // Under 90-day PTEW, if strikeCost > $90k, most engineers cannot exercise and forfeit equity
        const asWrittenRealized = strikeCost > 90000 ? Math.round(netEquityValue * 0.2) : Math.round(netEquityValue * 0.75);
        const redlinedRealized = Math.round(netEquityValue + (props.tenureMonths < 24 ? 15000 : 0));
        const delta = Math.max(0, redlinedRealized - asWrittenRealized);

        return {
          metricLabel: "Realized Net Equity Value Upon Liquidity",
          higherIsBetter: true,
          asWritten: asWrittenRealized,
          redlined: redlinedRealized,
          delta,
          deltaLabel: "Equity Wealth Protected",
          bars: [
            { label: "90-Day Exercise Trap (As Written)", value: asWrittenRealized, tone: "crimson" as const },
            { label: "7-Year PTEW + Redlines", value: redlinedRealized, tone: "emerald" as const },
          ],
          note: `At ${props.tenureMonths} months (${sharesVested.toLocaleString("en-US")} vested options), exercising under a 90-day window demands ${formatUsd(strikeCost)} cash upfront. Extending PTEW preserves ${formatUsd(delta)} in upside at a ${props.exitMultiple}x exit.`,
        };
      }

      // MSA or Custom
      const baseFee = props.contractValue || 28000;
      const creepCost = props.exitMultiple * 2800;
      const cashflowDrag = props.tenureMonths * 950;
      const asWrittenNet = Math.max(4000, Math.round(baseFee - creepCost - cashflowDrag));
      const redlinedNet = Math.round(baseFee + Math.min(props.activeSavings * 0.25, props.exitMultiple * 1800));
      const delta = Math.max(0, redlinedNet - asWrittenNet);

      return {
        metricLabel: "Net Realized Studio Margin",
        higherIsBetter: true,
        asWritten: asWrittenNet,
        redlined: redlinedNet,
        delta,
        deltaLabel: "Margin Protected + Change Orders",
        bars: [
          { label: "As-Written (Unlimited Creep + Net-60)", value: asWrittenNet, tone: "crimson" as const },
          { label: "Fineprint Redlined (2 Rounds + Net-15)", value: redlinedNet, tone: "emerald" as const },
        ],
        note: `With ${props.exitMultiple} extra stakeholder revision rounds and ${props.tenureMonths} months receivable lag, redlining scope caps and milestone billing protects ${formatUsd(delta)} in net studio value.`,
      };
    }, [
      props.category,
      props.contractValue,
      props.activeSavings,
      props.exitMultiple,
      props.tenureMonths,
      props.earlyExitMonth,
      props.rentBump,
    ]);

    const maxVal = Math.max(model.asWritten, model.redlined, 1);

    return (
      <section className="rounded-2xl border border-white/[0.08] bg-[#131518] p-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.06] pb-3.5">
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#8B909B]">
              <TrendingUp className="h-3.5 w-3.5 text-[#10B981]" />
              <span>{model.metricLabel}</span>
            </div>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#D8D6CF]">{model.note}</p>
          </div>

          <div className="rounded-xl border border-[#10B981]/30 bg-[#10B981]/10 px-4 py-2.5 text-right">
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#6EE7B7]">
              {model.deltaLabel}
            </div>
            <div className="mt-0.5 font-mono text-2xl font-semibold tabular-nums text-[#6EE7B7]">
              +{formatUsd(model.delta)}
            </div>
          </div>
        </div>

        <div className="mt-5 space-y-4">
          {model.bars.map((bar) => {
            const pct = Math.max(8, Math.round((bar.value / maxVal) * 100));
            const isEmerald = bar.tone === "emerald";
            return (
              <div key={bar.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#D8D6CF]">{bar.label}</span>
                  <span
                    className={`font-mono text-sm font-semibold tabular-nums ${
                      isEmerald ? "text-[#6EE7B7]" : "text-[#FCA5A5]"
                    }`}
                  >
                    {formatUsd(bar.value)}
                  </span>
                </div>
                <div className="h-8 w-full overflow-hidden rounded-lg bg-[#0B0C0E] p-1">
                  <svg className="h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 10">
                    <rect
                      x="0"
                      y="0"
                      width={pct}
                      height="10"
                      rx="2"
                      fill={isEmerald ? "#10B981" : "#EF4444"}
                      fillOpacity={isEmerald ? 0.85 : 0.72}
                      className="transition-all duration-300 ease-out"
                    />
                  </svg>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  },
});

const CounterEmail = defineComponent({
  name: "CounterEmail",
  description: "Live editable counter-offer email composer with Copy and Download actions",
  props: CounterEmailSchema,
  component: ({ props }) => {
    const triggerAction = useTriggerAction();
    const isStreaming = useIsStreaming();
    const [copied, setCopied] = useState(false);

    const activeClauses = useMemo(
      () => (Array.isArray(props.clauses) ? props.clauses : []),
      [props.clauses]
    );

    const generatedEmail = useMemo(() => {
      const tone = props.tone === "firm" || props.tone === "collaborative" ? props.tone : "balanced";
      const opening =
        tone === "collaborative"
          ? `Hi ${props.counterparty} team,\n\nThank you for sending over the ${props.documentTitle}—I'm excited to move forward and get this finalized smoothly. After reviewing the draft, I have ${activeClauses.length || "a few"} quick, market-standard adjustments so we can sign right away:`
          : tone === "firm"
            ? `Hi ${props.counterparty} team,\n\nI have completed a thorough review of the ${props.documentTitle}. Before I can execute the agreement, the following ${activeClauses.length || "key"} terms need to be revised to align with standard market protections:`
            : `Hi ${props.counterparty} team,\n\nThanks for sending over the ${props.documentTitle}. Everything looks very close to final—before signing, I'd like to align on ${activeClauses.length || "a few"} targeted redlines (with proposed drop-in language below for a fast turnaround):`;

      const items =
        activeClauses.length > 0
          ? activeClauses
              .map((c, idx) => {
                const wording = c.redlines?.[tone] ?? c.redlines?.balanced ?? "";
                return `${idx + 1}. ${c.section} — ${c.title}\n   Proposed revision: ${wording}\n   Context: ${c.talkingPoint}`;
              })
              .join("\n\n")
          : "All clauses are currently marked Accepted. Return to Triage or Redlines to flag any clause for Push Back.";

      const closing =
        tone === "collaborative"
          ? `Happy to jump on a 10-minute call if helpful—once these updates are reflected in the clean execution copy, I'm ready to sign today.\n\nBest regards,`
          : tone === "firm"
            ? `Please send over an updated draft incorporating these revisions so we can proceed to signature.\n\nRegards,`
            : `If these adjustments look good on your end, feel free to send an updated execution copy and I will sign promptly.\n\nBest regards,`;

      return `${opening}\n\n${items}\n\n${closing}`;
    }, [props.counterparty, props.documentTitle, props.tone, activeClauses]);

    const generatedSubject = useMemo(() => {
      if (props.tone === "firm") return `Required Revisions Prior to Signature — ${props.documentTitle}`;
      if (props.tone === "collaborative") return `Quick Notes Before Signing — ${props.documentTitle}`;
      return `Targeted Redlines for Fast Sign-Off — ${props.documentTitle}`;
    }, [props.tone, props.documentTitle]);

    const [subject, setSubject] = useState(generatedSubject);
    const [body, setBody] = useState(generatedEmail);
    const [manuallyEdited, setManuallyEdited] = useState(false);

    useEffect(() => {
      if (!manuallyEdited) {
        setSubject(generatedSubject);
        setBody(generatedEmail);
      }
    }, [generatedSubject, generatedEmail, manuallyEdited]);

    const fullPacketMarkdown = useMemo(() => {
      return [
        `# Fineprint Redline & Counter-Offer Packet`,
        `**Document:** ${props.documentTitle}`,
        `**Counterparty:** ${props.counterparty} (${props.recipient})`,
        `**Posture:** ${props.tone.toUpperCase()} · **Target Value Protected:** ${props.activeSavingsFormatted}`,
        ``,
        `## Email Subject`,
        subject,
        ``,
        `## Counter-Offer Email`,
        body,
      ].join("\n");
    }, [props.documentTitle, props.counterparty, props.recipient, props.tone, props.activeSavingsFormatted, subject, body]);

    const handleCopy = () => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
      triggerAction("Copy counter-offer email", undefined, {
        steps: [
          {
            type: "custom_action",
            name: "CopyToClipboard",
            params: {
              content: `To: ${props.recipient}\nSubject: ${subject}\n\n${body}`,
              label: "Counter-offer email copied to clipboard",
            },
          },
        ],
      });
    };

    const handleDownload = () => {
      const safeName = props.documentTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      triggerAction("Download redline packet", undefined, {
        steps: [
          {
            type: "custom_action",
            name: "DownloadRedline",
            params: {
              filename: `${safeName || "fineprint"}-redline-packet.md`,
              content: fullPacketMarkdown,
            },
          },
        ],
      });
    };

    return (
      <section className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#131518]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] bg-white/[0.02] px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#F97316]">
              Send-Ready Counter-Offer
            </span>
            <span className="rounded-full border border-[#10B981]/30 bg-[#10B981]/10 px-2.5 py-0.5 font-mono text-[11px] text-[#6EE7B7]">
              {activeClauses.length} redlines · {props.activeSavingsFormatted}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {manuallyEdited ? (
              <button
                type="button"
                onClick={() => {
                  setManuallyEdited(false);
                  setSubject(generatedSubject);
                  setBody(generatedEmail);
                }}
                className="cursor-pointer font-mono text-[11px] text-[#9CA0AA] underline hover:text-[#F5F4F0]"
              >
                Re-sync with {props.tone} tone
              </button>
            ) : null}
            <button
              type="button"
              disabled={isStreaming}
              onClick={handleDownload}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/12 bg-[#1A1D21] px-3 py-1.5 text-xs font-medium text-[#F5F4F0] transition-colors hover:border-white/25 hover:bg-[#23272E]"
            >
              <Download className="h-3.5 w-3.5" />
              Download .md
            </button>
            <button
              type="button"
              disabled={isStreaming}
              onClick={handleCopy}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#10B981] px-3.5 py-1.5 text-xs font-semibold text-[#0B0C0E] transition-colors hover:bg-[#34D399]"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied Email" : "Copy Email"}
            </button>
          </div>
        </div>

        <div className="space-y-3 p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-white/[0.07] bg-[#0B0C0E] px-3.5 py-2">
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7D828E]">
                To
              </div>
              <div className="mt-0.5 font-mono text-xs text-[#F5F4F0]">{props.recipient}</div>
            </div>
            <div className="rounded-lg border border-white/[0.07] bg-[#0B0C0E] px-3.5 py-2">
              <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#7D828E]">
                Subject
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => {
                  setManuallyEdited(true);
                  setSubject(e.target.value);
                }}
                className="mt-0.5 w-full bg-transparent text-xs font-medium text-[#F5F4F0] focus:outline-none"
              />
            </div>
          </div>

          <textarea
            rows={14}
            value={body}
            onChange={(e) => {
              setManuallyEdited(true);
              setBody(e.target.value);
            }}
            className="w-full resize-y rounded-xl border border-white/[0.08] bg-[#0B0C0E] p-4 font-mono text-xs leading-relaxed text-[#E5E4DE] focus:border-[#F97316]/50 focus:outline-none"
          />
        </div>
      </section>
    );
  },
});

const ActionDock = defineComponent({
  name: "ActionDock",
  description: "Sticky bottom decision bar with one-tap screen transition buttons",
  props: ActionDockSchema,
  component: ({ props, renderNode }) => (
    <div className="sticky bottom-3 z-20 mt-5 rounded-2xl border border-white/[0.12] bg-[#131518]/94 px-4 py-2.5 shadow-[0_12px_40px_rgba(0,0,0,0.6)] backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="h-2 w-2 rounded-full bg-[#10B981] shadow-[0_0_8px_#10B981]" />
          <span className="font-mono text-xs text-[#D8D6CF]">{props.statusText}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {renderChildList(props.actions, renderNode)}
        </div>
      </div>
    </div>
  ),
});

const Workspace = defineComponent({
  name: "Workspace",
  description: "Root Fineprint workspace screen container",
  props: WorkspaceSchema,
  component: ({ props, renderNode }) => (
    <div className="mx-auto w-full max-w-5xl pb-6">
      <header className="mb-4 border-b border-white/[0.08] pb-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F97316]/35 bg-[#F97316]/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#FB923C]">
            <AlertTriangle className="h-3 w-3" />
            {props.modeBadge}
          </span>
          <span className="font-mono text-[11px] tracking-wide text-[#7D828E]">
            {props.breadcrumb}
          </span>
        </div>
        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h1 className="font-serif text-3xl tracking-tight text-[#F5F4F0] sm:text-[34px] sm:leading-tight">
            {props.title}
          </h1>
          <p className="font-mono text-xs text-[#9CA0AA]">{props.subtitle}</p>
        </div>
      </header>

      <div className="space-y-4">{renderChildList(props.children, renderNode)}</div>
    </div>
  ),
});

export const fineprintLibrary = createLibrary({
  id: "fineprint-v1",
  root: "Workspace",
  components: [
    TextContent,
    Tag,
    Callout,
    Button,
    Col,
    Table,
    Stack,
    Card,
    RiskRadar,
    ExposureStrip,
    FilterBar,
    ClauseCard,
    RedlineDiff,
    LeverageDial,
    ScenarioControls,
    ScenarioChart,
    CounterEmail,
    ActionDock,
    Workspace,
  ],
  componentGroups: [
    {
      name: "Root & Layout",
      components: ["Workspace", "Stack", "Card", "ActionDock"],
    },
    {
      name: "Risk & Audit",
      components: ["RiskRadar", "ExposureStrip", "FilterBar", "ClauseCard"],
    },
    {
      name: "Negotiation & Modeling",
      components: ["LeverageDial", "RedlineDiff", "ScenarioControls", "ScenarioChart", "CounterEmail"],
    },
    {
      name: "Primitives",
      components: ["TextContent", "Tag", "Callout", "Button", "Table", "Col"],
    },
  ],
  functions: FINEPRINT_FUNCTIONS,
  actions: FINEPRINT_ACTIONS,
});
