import type React from "react";

/* ---------- Types ---------- */

export type MetricRowConfig = {
	label: string;
	tooltip?: string;
	value: (summary: any) => React.ReactNode;
};

export type DashboardTemplateConfig = {
	templateSlug: string; // 👈 ONLY THIS MATTERS
	rows: MetricRowConfig[];
};

/* ---------- Config ---------- */

export const DASHBOARD_TEMPLATE_CONFIG: DashboardTemplateConfig[] = [
	{
		templateSlug: "template-3",
		rows: [
			{
				label: "Qualified Leads / Total Runs",
				tooltip: "Shows how many analyzed leads met your qualification criteria out of all runs.",
				value: (s) => `${s.qualifiedLeads ?? 0} / ${s.totalRuns ?? 0}`,
			},
			{
				label: "Qualified Leads Scored 80%+",
				tooltip: "Percentage of qualified leads that received a high confidence score.",
				value: (s) => (typeof s.qualifiedPercentage === "number" ? `${s.qualifiedPercentage}%` : "—"),
			},
		],
	},

	{
		templateSlug: "template-1-chatbot",
		rows: [
			{
				label: "Qualified Leads / Total Runs",
				tooltip: "Number of leads that qualified compared to all completed qualification runs.",
				value: (s) => `${s.qualifiedLeads ?? 0} / ${s.totalRuns ?? 0}`,
			},
			{
				label: "Conversions Started",
				tooltip: "Leads that completed qualification and clicked your call-to-action.",
				value: (s) => s.conversationsStarted ?? 0,
			},
			{
				label: "Retargetable Drop-Off Leads",
				tooltip: "Leads who exited early but shared contact details for follow-up.",
				value: (s) => s.retargetableLeads ?? "No data yet",
			},
		],
	},

	{
		templateSlug: "template-1-chatbot-v2",
		rows: [
			{
				label: "Qualified Leads / Total Runs",
				tooltip: "Number of leads that qualified compared to all completed qualification runs.",
				value: (s) => `${s.qualifiedLeads ?? 0} / ${s.totalRuns ?? 0}`,
			},
			{
				label: "Conversions Started",
				tooltip: "Leads that completed qualification and clicked your call-to-action.",
				value: (s) => s.conversationsStarted ?? 0,
			},
			{
				label: "Retargetable Drop-Off Leads",
				tooltip: "Leads who exited early but shared contact details for follow-up.",
				value: (s) => s.retargetableLeads ?? "No data yet",
			},
		],
	},

	{
		templateSlug: "template-1-email",
		rows: [
			{
				label: "Qualified Leads / Total Runs",
				tooltip: "Leads successfully qualified through email-based workflows.",
				value: (s) => `${s.qualifiedLeads ?? 0} / ${s.totalRuns ?? 0}`,
			},
			{
				label: "Email Conversions Started",
				tooltip: "Leads who clicked the email CTA and continued the conversation.",
				value: (s) => s.emailConversions ?? "—",
			},
			{
				label: "Retargetable Email Leads",
				tooltip: "Leads who dropped off but can be re-engaged via email.",
				value: (s) => s.retargetableEmails ?? "No data yet",
			},
		],
	},

	{
		templateSlug: "meeting-prep",
		rows: [
			{
				label: "Meeting Preps Completed",
				tooltip: "Shows how many target contacts have meeting prep completed.",
				value: (s) =>
					s.completed !== undefined && s.total !== undefined ? `${s.completed} / ${s.total}` : "—",
			},
			{
				label: "Total Meeting Notes Added",
				tooltip: "Total notes generated to support upcoming or past meetings.",
				value: (s) => s.notesAdded ?? "—",
			},
		],
	},

	{
		templateSlug: "template-5",
		rows: [
			{
				label: "Support Conversations Completed",
				tooltip: "Number of unique automated support workflows configured.",
				value: (s) => s.supportConversationsCompleted ?? 0,
			},
			{
				label: "Automatically Resolved Conversations",
				tooltip: "Support conversations fully handled without human involvement.",
				value: (s) => s.autoResolvedConversations ?? 0,
			},
			{
				label: "Escalated to Human Support",
				tooltip: "Conversations that required handoff to a support agent.",
				value: (s) => s.escalatedToHuman ?? 0,
			},
		],
	},
];
