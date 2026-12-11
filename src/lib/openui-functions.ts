import { defineAction, defineFunction } from "@openuidev/lang-core";
import { z } from "zod/v4";

export const formatUsdFn = defineFunction({
  name: "FormatUSD",
  description: "Format a numeric dollar amount as compact US currency (e.g. $18,420).",
  params: z.object({
    amount: z.number().describe("Dollar value to format"),
  }),
  returns: z.string(),
  fn: ({ amount }) => {
    if (!Number.isFinite(amount)) return "$0";
    const sign = amount < 0 ? "-" : "";
    return `${sign}$${Math.round(Math.abs(amount)).toLocaleString("en-US")}`;
  },
});

export const calcSavingsFn = defineFunction({
  name: "CalcSavings",
  description:
    "Compute total negotiable dollar savings across clauses currently marked for pushback or rewrite.",
  params: z.object({
    clauses: z
      .array(
        z.object({
          dollarImpact: z.number().optional(),
          stance: z.string().optional(),
        })
      )
      .describe("Array of clause objects with dollarImpact and stance"),
    mode: z
      .string()
      .optional()
      .describe("active (only pushback/rewrite clauses) or total (all clauses)"),
  }),
  returns: z.number(),
  fn: ({ clauses, mode }) => {
    if (!Array.isArray(clauses)) return 0;
    const onlyActive = mode !== "total";
    return clauses.reduce((sum, item) => {
      const impact = typeof item?.dollarImpact === "number" ? item.dollarImpact : 0;
      if (!onlyActive) return sum + impact;
      return item?.stance === "pushback" || item?.stance === "rewrite" ? sum + impact : sum;
    }, 0);
  },
});

export const riskLabelFn = defineFunction({
  name: "RiskLabel",
  description: "Convert a 0–100 numeric risk score into a concise risk classification label.",
  params: z.object({
    score: z.number().describe("Numeric risk score from 0 to 100"),
  }),
  returns: z.string(),
  fn: ({ score }) => {
    if (score >= 80) return "Severe Exposure";
    if (score >= 65) return "High Risk";
    if (score >= 45) return "Moderate Risk";
    return "Low Risk";
  },
});

export const copyToClipboardAction = defineAction({
  name: "CopyToClipboard",
  description: "Copy the counter-offer email or redline text directly to the user's clipboard.",
  params: z.object({
    content: z.string().describe("Exact text to copy"),
    label: z.string().optional().describe("Toast label shown to the user"),
  }),
});

export const downloadRedlineAction = defineAction({
  name: "DownloadRedline",
  description: "Download a formatted Markdown redline negotiation brief and counter-offer packet.",
  params: z.object({
    filename: z.string().describe("Suggested download filename"),
    content: z.string().describe("Markdown packet content"),
  }),
});

export const toggleClauseAction = defineAction({
  name: "ToggleClause",
  description: "Toggle a clause stance between pushback, accepted, or rewrite in live document state.",
  params: z.object({
    clauseId: z.string().describe("Unique clause identifier"),
    stance: z.enum(["pushback", "accepted", "rewrite"]).describe("New negotiation stance"),
  }),
});

export const switchViewAction = defineAction({
  name: "SwitchView",
  description: "Morph the workspace into another Fineprint decision screen.",
  params: z.object({
    view: z
      .enum(["triage", "redline", "scenarios", "email", "followup"])
      .describe("Target decision screen"),
    focusClauseId: z.string().optional().describe("Optional clause ID for focused follow-up"),
  }),
});

export const FINEPRINT_FUNCTIONS = [formatUsdFn, calcSavingsFn, riskLabelFn];
export const FINEPRINT_ACTIONS = [
  copyToClipboardAction,
  downloadRedlineAction,
  toggleClauseAction,
  switchViewAction,
];
