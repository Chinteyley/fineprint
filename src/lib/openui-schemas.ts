import { action, createLibrary, defineComponent, type LibrarySpec } from "@openuidev/lang-core";
import { reactive } from "@openuidev/lang-core/runtime";
import { z } from "zod/v4";
import { FINEPRINT_ACTIONS, FINEPRINT_FUNCTIONS } from "./openui-functions";

export const TextContentSchema = z.object({
  text: z.string().describe("Body copy or editorial note"),
  variant: z
    .enum(["body", "muted", "lead", "mono", "eyebrow"])
    .optional()
    .describe("Typography treatment"),
});

export const TagSchema = z.object({
  label: z.string().describe("Short badge label"),
  tone: z
    .enum(["neutral", "ember", "crimson", "emerald", "amber"])
    .optional()
    .describe("Semantic color tone"),
});

export const CalloutSchema = z.object({
  title: z.string().describe("Callout heading"),
  body: z.string().describe("Concise explanation or tactical guidance"),
  tone: z.enum(["ember", "crimson", "emerald", "neutral"]).optional().describe("Callout accent"),
});

export const ButtonSchema = z.object({
  label: z.string().describe("Button label"),
  action: action().optional().describe("Action step or Action([...]) sequence fired on click"),
  variant: z
    .enum(["primary", "secondary", "ghost", "danger", "emerald"])
    .optional()
    .describe("Button visual style"),
});

export const ColSchema = z.object({
  label: z.string().describe("Column header label"),
  data: z.array(z.union([z.string(), z.number(), z.boolean(), z.null()])).describe("Column values"),
  align: z.enum(["left", "right"]).optional().describe("Cell alignment"),
});

export const TableSchema = z.object({
  columns: z.array(z.any()).describe("Array of Col components"),
  caption: z.string().optional().describe("Optional table caption"),
});

export const StackSchema = z.object({
  children: z.array(z.any()).describe("Child components to stack"),
  direction: z.enum(["column", "row"]).optional().describe("Flex direction"),
  gap: z.enum(["sm", "md", "lg"]).optional().describe("Spacing scale"),
});

export const CardSchema = z.object({
  title: z.string().describe("Card title"),
  subtitle: z.string().optional().describe("Optional secondary caption"),
  children: z.array(z.any()).describe("Child components inside card"),
});

export const RiskRadarSchema = z.object({
  score: z.number().describe("Overall contract risk score from 0 to 100"),
  grade: z.string().describe("Letter grade A through F"),
  riskLabel: z.string().describe("Human risk classification from @RiskLabel"),
  financial: z.number().describe("Financial risk score 0-100"),
  legal: z.number().describe("Legal risk score 0-100"),
  flexibility: z.number().describe("Flexibility & lock-in risk score 0-100"),
  ip: z.number().describe("Intellectual property risk score 0-100"),
  summary: z.string().describe("One-sentence executive diagnosis"),
});

export const ExposureStripSchema = z.object({
  totalAtRisk: z.string().describe("Formatted total dollar exposure from @FormatUSD"),
  negotiableSavings: z.string().describe("Formatted active negotiable savings from @FormatUSD"),
  criticalCount: z.number().describe("Count of critical severity clauses"),
  leverageScore: z.number().describe("Negotiation leverage index 0-100"),
  pushbackCount: z.number().optional().describe("Number of clauses currently marked Push Back"),
});

export const FilterBarSchema = z.object({
  activeSeverity: reactive(z.string().describe("Reactive $severity filter variable")),
  totalCount: z.number().describe("Total clause count"),
  criticalCount: z.number().describe("Critical clause count"),
  negotiateCount: z.number().describe("Negotiate clause count"),
  standardCount: z.number().describe("Standard clause count"),
  onAll: action().optional().describe("Action setting $severity to all"),
  onCritical: action().optional().describe("Action setting $severity to critical"),
  onNegotiate: action().optional().describe("Action setting $severity to negotiate"),
  onStandard: action().optional().describe("Action setting $severity to standard"),
});

export const ClauseCardSchema = z.object({
  id: z.string().describe("Unique clause ID"),
  section: z.string().describe("Contract section reference like § 8.1"),
  title: z.string().describe("Short punchy clause risk headline"),
  severity: z.enum(["critical", "negotiate", "standard"]).describe("Risk severity"),
  category: z.string().describe("Risk category: financial, legal, flexibility, or ip"),
  excerpt: z.string().describe("Exact contract excerpt"),
  explanation: z.string().describe("Plain-English trap explanation"),
  dollarImpactFormatted: z.string().describe("Formatted dollar impact from @FormatUSD"),
  stance: z.enum(["pushback", "accepted", "rewrite"]).describe("Current negotiation stance"),
  marketNorm: z.string().describe("What fair market standard looks like"),
  onPushBack: action().optional().describe("Action executed when user taps Push Back"),
  onAccept: action().optional().describe("Action executed when user taps Accept"),
  onRewrite: action().optional().describe("Action executed when user taps Ask Rewrite"),
});

export const RedlineDiffSchema = z.object({
  id: z.string().describe("Clause ID"),
  section: z.string().describe("Section reference"),
  title: z.string().describe("Clause headline"),
  severity: z.enum(["critical", "negotiate", "standard"]).describe("Severity level"),
  originalExcerpt: z.string().describe("Original unfavorable text shown with crimson strikethrough"),
  counterLanguage: z.string().describe("Proposed favorable redline shown in emerald"),
  talkingPoint: z.string().describe("Concise rationale to cite during negotiation"),
  dollarImpactFormatted: z.string().describe("Formatted dollar impact saved"),
  included: z.boolean().describe("Whether clause is toggled into the counter-offer package"),
  tone: z.string().describe("Active firmness tone"),
  onToggle: action().optional().describe("Action to toggle inclusion in the negotiation packet"),
});

export const LeverageDialSchema = z.object({
  tone: reactive(z.string().describe("Reactive $tone variable: collaborative, balanced, or firm")),
  leverageScore: z.number().describe("Negotiation leverage score 0-100"),
  onCollaborative: action().optional().describe("Action setting $tone to collaborative"),
  onBalanced: action().optional().describe("Action setting $tone to balanced"),
  onFirm: action().optional().describe("Action setting $tone to firm"),
});

export const ScenarioControlsSchema = z.object({
  category: z.enum(["lease", "offer", "msa", "custom"]).describe("Contract category"),
  exitMultiple: reactive(z.number().describe("Reactive $exitMultiple slider/preset")),
  tenureMonths: reactive(z.number().describe("Reactive $tenureMonths slider")),
  earlyExitMonth: reactive(z.number().describe("Reactive $earlyExitMonth slider")),
  rentBump: reactive(z.number().describe("Reactive $rentBump percentage slider")),
});

export const ScenarioChartSchema = z.object({
  category: z.enum(["lease", "offer", "msa", "custom"]).describe("Contract category"),
  contractValue: z.number().describe("Base contract value"),
  activeSavings: z.number().describe("Active redline savings"),
  exitMultiple: z.number().describe("Current exit multiple / multiplier"),
  tenureMonths: z.number().describe("Current tenure or duration in months"),
  earlyExitMonth: z.number().describe("Current early exit month"),
  rentBump: z.number().describe("Current renewal escalation percentage"),
});

export const CounterEmailSchema = z.object({
  recipient: z.string().describe("Counterparty email address"),
  counterparty: z.string().describe("Counterparty name"),
  documentTitle: z.string().describe("Contract title"),
  tone: z.string().describe("Negotiation tone: collaborative, balanced, or firm"),
  activeSavingsFormatted: z.string().describe("Formatted total savings being requested"),
  clauses: z
    .array(
      z.object({
        id: z.string(),
        section: z.string(),
        title: z.string(),
        dollarImpact: z.number(),
        stance: z.string(),
        talkingPoint: z.string(),
        redlines: z.object({
          collaborative: z.string(),
          balanced: z.string(),
          firm: z.string(),
        }),
      })
    )
    .describe("Clauses currently marked for pushback"),
  onCopy: action().optional().describe("Fallback @CopyToClipboard action"),
  onDownload: action().optional().describe("Fallback @DownloadRedline action"),
});

export const ActionDockSchema = z.object({
  statusText: z.string().describe("Compact status readout in the sticky dock"),
  actions: z.array(z.any()).describe("Primary and secondary Button components"),
});

export const WorkspaceSchema = z.object({
  title: z.string().describe("Document title"),
  subtitle: z.string().describe("Document metadata subtitle"),
  modeBadge: z.string().describe("Current screen mode label (e.g. TRIAGE · RISK RADAR)"),
  breadcrumb: z.string().describe("Workflow step indicator"),
  children: z.array(z.any()).describe("Ordered screen components"),
});

const noop = () => null;

/**
 * Pure framework-agnostic Fineprint OpenUI library for server prompt generation
 * and unit-test parser validation without importing React DOM client hooks.
 */
export const fineprintCoreLibrary = createLibrary({
  id: "fineprint-v1",
  root: "Workspace",
  components: [
    defineComponent({ name: "TextContent", props: TextContentSchema, description: "Editorial text block", component: noop }),
    defineComponent({ name: "Tag", props: TagSchema, description: "Semantic status badge", component: noop }),
    defineComponent({ name: "Callout", props: CalloutSchema, description: "Highlighted tactical legal callout", component: noop }),
    defineComponent({ name: "Button", props: ButtonSchema, description: "Interactive action trigger button", component: noop }),
    defineComponent({ name: "Col", props: ColSchema, description: "Typed column inside a Table", component: noop }),
    defineComponent({ name: "Table", props: TableSchema, description: "Structured financial or clause comparison table", component: noop }),
    defineComponent({ name: "Stack", props: StackSchema, description: "Vertical or horizontal layout stack", component: noop }),
    defineComponent({ name: "Card", props: CardSchema, description: "Elevated paper-charcoal panel", component: noop }),
    defineComponent({ name: "RiskRadar", props: RiskRadarSchema, description: "Radial 0-100 risk gauge with grade and 4 category bars", component: noop }),
    defineComponent({ name: "ExposureStrip", props: ExposureStripSchema, description: "4-metric KPI strip showing financial exposure, savings, critical count, and leverage", component: noop }),
    defineComponent({ name: "FilterBar", props: FilterBarSchema, description: "Interactive severity filter chips bound to $severity", component: noop }),
    defineComponent({ name: "ClauseCard", props: ClauseCardSchema, description: "Expandable clause audit card with Push Back / Accept / Rewrite triggers", component: noop }),
    defineComponent({ name: "RedlineDiff", props: RedlineDiffSchema, description: "Crimson strikethrough vs emerald counter-language redline card with toggle", component: noop }),
    defineComponent({ name: "LeverageDial", props: LeverageDialSchema, description: "3-stop Collaborative / Balanced / Firm tone selector bound to $tone", component: noop }),
    defineComponent({ name: "ScenarioControls", props: ScenarioControlsSchema, description: "Interactive sliders & presets driving live financial modeling", component: noop }),
    defineComponent({ name: "ScenarioChart", props: ScenarioChartSchema, description: "Live SVG comparison chart contrasting As-Written vs Redlined outcomes", component: noop }),
    defineComponent({ name: "CounterEmail", props: CounterEmailSchema, description: "Live editable counter-offer email composer with Copy and Download actions", component: noop }),
    defineComponent({ name: "ActionDock", props: ActionDockSchema, description: "Sticky bottom decision bar with one-tap screen transition buttons", component: noop }),
    defineComponent({ name: "Workspace", props: WorkspaceSchema, description: "Root Fineprint workspace screen container", component: noop }),
  ],
  componentGroups: [
    {
      name: "Root & Layout",
      components: ["Workspace", "Stack", "Card", "ActionDock"],
      notes: ["Always use Workspace as the root statement."],
    },
    {
      name: "Risk & Audit",
      components: ["RiskRadar", "ExposureStrip", "FilterBar", "ClauseCard"],
      notes: ["Drive ExposureStrip and ClauseCard from Query(\"get_document_state\", ...)."],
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

export const FINEPRINT_TOOL_SPECS = [
  {
    name: "get_document_state",
    description:
      "Read live contract state including clauses, pushbackClauses, totalAtRisk, negotiableSavings, activeSavings, criticalCount, pushbackCount, and leverageScore.",
    inputSchema: {
      type: "object",
      properties: {
        docId: { type: "string" },
        severity: { type: "string", enum: ["all", "critical", "negotiate", "standard"] },
      },
    },
    outputSchema: {
      type: "object",
      properties: {
        docId: { type: "string" },
        title: { type: "string" },
        counterparty: { type: "string" },
        counterpartyEmail: { type: "string" },
        category: { type: "string" },
        contractValue: { type: "number" },
        leverageScore: { type: "number" },
        clauses: { type: "array" },
        pushbackClauses: { type: "array" },
        totalAtRisk: { type: "number" },
        negotiableSavings: { type: "number" },
        activeSavings: { type: "number" },
        criticalCount: { type: "number" },
        pushbackCount: { type: "number" },
      },
    },
    annotations: { readOnlyHint: true },
  },
  {
    name: "toggle_clause_stance",
    description: "Update a clause stance (pushback, accepted, or rewrite) and recompute savings.",
    inputSchema: {
      type: "object",
      properties: {
        clauseId: { type: "string" },
        stance: { type: "string", enum: ["pushback", "accepted", "rewrite"] },
      },
      required: ["clauseId", "stance"],
    },
    outputSchema: {
      type: "object",
      properties: {
        ok: { type: "boolean" },
        clauseId: { type: "string" },
        stance: { type: "string" },
        activeSavings: { type: "number" },
      },
    },
  },
];

export function getFineprintLibrarySpec(): LibrarySpec {
  const spec = fineprintCoreLibrary.toSpec();
  return {
    id: spec.id,
    root: spec.root,
    components: spec.components,
    componentGroups: spec.componentGroups,
    functions: spec.functions,
    actions: spec.actions,
    schema: fineprintCoreLibrary.toJSONSchema(),
  };
}
