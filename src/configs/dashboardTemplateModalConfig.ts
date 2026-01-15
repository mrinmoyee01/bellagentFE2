import type React from "react";

/* ---------- Types ---------- */

export type ModalColumnConfig = {
	header: string;
	align?: "left" | "right" | "center";
	value: (agent: any) => React.ReactNode;
};

export type DashboardTemplateModalConfig = {
	templateSlug: string;
	columns: ModalColumnConfig[];
	showTotalRow?: boolean;
};

/* ---------- Config ---------- */

export const DASHBOARD_TEMPLATE_MODAL_CONFIG: DashboardTemplateModalConfig[] = [
	/* ================= TEMPLATE 3 ================= */
	{
		templateSlug: "template-3",
		showTotalRow: true,
		columns: [
			{
				header: "Agent Name",
				value: (a) => a.agentName,
			},
			{
				header: "Total Leads",
				align: "right",
				value: (a) => a.totalLeads ?? 0,
			},
			{
				header: "Qualified",
				align: "right",
				value: (a) => a.qualified ?? 0,
			},
			{
				header: "Unqualified",
				align: "right",
				value: (a) => a.unqualified ?? 0,
			},
			{
				header: "Qualification Rate",
				align: "right",
				value: (a) => a.qualificationRate ?? 0,
			},
			{
				header: "CRM Sync",
				align: "right",
				value: (a) => a.crmSync ?? "",
			},
		],
	},

	/* ================= CHATBOT ================= */
	{
		templateSlug: "template-1-chatbot",
		showTotalRow: true,
		columns: [
			{
				header: "Agent Name",
				value: (a) => a.agentName,
			},
			{
				header: "Total Leads",
				align: "right",
				value: (a) => a.totalLeads ?? 0,
			},
			{
				header: "Low",
				align: "right",
				value: (a) => a.low ?? 0,
			},
			{
				header: "Medium",
				align: "right",
				value: (a) => a.medium ?? 0,
			},
			{
				header: "High",
				align: "right",
				value: (a) => a.high ?? 0,
			},
			{
				header: "High Score Breakdown",
				align: "right",
				value: (a) => {
					const b = a.highScoreBreakdown;
					if (!b || typeof b !== "object") return [];

					// return array of strings
					return Object.entries(b).map(([range, count]) => `${range}: ${count}`);
				},
			},
		],
	},

	{
		templateSlug: "template-1-chatbot-v2",
		showTotalRow: true,
		columns: [
			{
				header: "Agent Name",
				value: (a) => a.agentName,
			},
			{
				header: "Total Leads",
				align: "right",
				value: (a) => a.totalLeads ?? 0,
			},
			{
				header: "Low",
				align: "right",
				value: (a) => a.low ?? 0,
			},
			{
				header: "Medium",
				align: "right",
				value: (a) => a.medium ?? 0,
			},
			{
				header: "High",
				align: "right",
				value: (a) => a.high ?? 0,
			},
			{
				header: "High Score Breakdown",
				align: "right",
				value: (a) => {
					const b = a.highScoreBreakdown;
					if (!b || typeof b !== "object") return [];

					// return array of strings
					return Object.entries(b).map(([range, count]) => `${range}: ${count}`);
				},
			},
		],
	},

	/* ================= EMAIL ================= */
	{
		templateSlug: "template-1-email",
		columns: [
			{
				header: "Agent Name",
				value: (a) => a.agentName,
			},
			{
				header: "Emails Sent",
				align: "right",
				value: (a) => a.emailsSent ?? 0,
			},
			{
				header: "Qualified",
				align: "right",
				value: (a) => a.qualified ?? 0,
			},
			{
				header: "Email Conversions",
				align: "right",
				value: (a) => a.emailConversions ?? 0,
			},
		],
	},

	/* ================= MEETING PREP ================= */
	{
		templateSlug: "meeting-prep",
		columns: [
			{
				header: "Agent Name",
				value: (a) => a.agentName,
			},
			{
				header: "Meeting Preps Completed",
				align: "right",
				value: (a) =>
					a.completed !== undefined && a.total !== undefined ? `${a.completed} / ${a.total}` : "—",
			},
			{
				header: "Notes Added",
				align: "right",
				value: (a) => a.notesAdded ?? 0,
			},
		],
	},

	/* ================= SUPPORT ================= */
	{
		templateSlug: "template-5",
		showTotalRow: true,
		columns: [
			{
				header: "Agent Name",
				value: (a) => a.agentName,
			},
			{
				header: "Conversations",
				align: "right",
				value: (a) => a.totalConversations ?? 0,
			},
			{
				header: "Standard",
				align: "right",
				value: (a) => a.standardConversations ?? "No data yet",
			},
			{
				header: "Advanced",
				align: "right",
				value: (a) => a.completedConversations ?? "No data yet",
			},
			{
				header: "Auto-Resolved",
				align: "right",
				value: (a) => a.autoResolved ?? 0,
			},
			{
				header: "CRM Sync",
				align: "right",
				value: (a) => {
					const count = a.crmSyncCount;

					if (!count || count === 0) {
						return "";
					}

					return "successful";
				},
			},
		],
	},
];
