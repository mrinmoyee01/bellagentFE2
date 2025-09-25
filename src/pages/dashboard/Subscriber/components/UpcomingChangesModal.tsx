import { useState } from "react";
import { Dialog, DialogTitle, DialogContent, IconButton, Chip, Tooltip, CircularProgress } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import InfoOutlined from "@mui/icons-material/InfoOutlined";
import EventOutlined from "@mui/icons-material/EventOutlined";
import CancelScheduleSendOutlined from "@mui/icons-material/CancelScheduleSendOutlined";
import { toast } from "react-toastify";

import { ConfirmationModal } from "@/components/ConfirmationModal";
import { useCancelUpcomingEventMutation } from "@/store/api/subscriptionApi";

// Types kept inline for local clarity. Prefer importing from central types if available.
type Draft = {
	id: string;
	action: string; // e.g. "switch" | "addons" | "cancel"
	targetPlanKey?: string | null;
	effectiveAt: string | null;
	note?: string | null;
};

type UpcomingShape = {
	cancelAtPeriodEnd?: boolean;
	cancellationEffectiveAt?: string | null;
	drafts?: Draft[];
};

interface Props {
	open: boolean;
	onClose: () => void;
	upcoming: UpcomingShape | null | undefined;
	formatDate: (iso: string) => string; // reuse page util
}

// Small helpers
function getActionChipColor(action: string) {
	const a = action?.toLowerCase();
	if (a === "switch") return "warning";
	if (a === "addons") return "info";
	if (a === "cancel") return "error";
	return "default";
}

const EmptyState = () => (
	<div className="text-center py-10">
		<div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gray-100 dark:bg-neutral-700 mb-3">
			<InfoOutlined fontSize="small" className="text-gray-500 dark:text-gray-300" />
		</div>
		<p className="text-gray-600 dark:text-gray-300 text-sm">No upcoming changes are scheduled.</p>
	</div>
);

export default function UpcomingChangesModal({ open, onClose, upcoming, formatDate }: Props) {
	const drafts = upcoming?.drafts ?? [];
	const hasCancelAtPeriodEnd = !!upcoming?.cancelAtPeriodEnd;
	const cancellationAt = upcoming?.cancellationEffectiveAt ?? null;

	const showNothing = !hasCancelAtPeriodEnd && drafts.length === 0;

	// 🔴 cancel upcoming event state & mutation
	const [confirmId, setConfirmId] = useState<string | null>(null);
	const [cancelUpcoming, { isLoading: isCancelLoading }] = useCancelUpcomingEventMutation();

	const onAskCancel = (id: string) => setConfirmId(id);
	const onCloseConfirm = () => setConfirmId(null);
	const onConfirmCancel = async () => {
		if (!confirmId) return;
		try {
			await cancelUpcoming(confirmId).unwrap();
			toast.success("Upcoming change canceled");
			setConfirmId(null);
		} catch (err: any) {
			const msg = err?.data?.message || err?.message || "Failed to cancel";
			toast.error(msg);
		}
	};

	return (
		<>
			<Dialog
				open={open}
				onClose={onClose}
				maxWidth="md"
				fullWidth
				PaperProps={{
					className: "!bg-white dark:!bg-neutral-800 !rounded-2xl !shadow-2xl",
				}}
			>
				<DialogTitle className="!p-0 !bg-white dark:!bg-neutral-800">
					<div className="flex items-center justify-between p-6 pb-4">
						<div className="flex items-center gap-2">
							<EventOutlined className="text-brand-600 dark:text-brand-400" />
							<h2 className="text-xl font-semibold text-gray-900 dark:text-white">Upcoming Changes</h2>
						</div>
						<IconButton
							onClick={onClose}
							className="!absolute !top-4 !right-4 !bg-gray-100 hover:!bg-gray-200 dark:!bg-neutral-700 dark:hover:!bg-neutral-600 !text-gray-600 dark:!text-gray-300 !w-8 !h-8"
						>
							<CloseIcon fontSize="small" />
						</IconButton>
					</div>
				</DialogTitle>
				<DialogContent className="!p-6 !pt-0">
					{showNothing ? (
						<EmptyState />
					) : (
						<div className="space-y-4">
							{hasCancelAtPeriodEnd && (
								<div className="wh-box !p-4 border border-red-200 dark:border-red-900/30 bg-red-50 dark:bg-red-900/10 rounded-xl">
									<div className="flex items-center justify-between gap-3">
										<div className="flex items-center gap-2">
											<Chip label="Cancellation Scheduled" color="error" size="small" />
											<Tooltip title="Your subscription is set to cancel at the end of the current period.">
												<InfoOutlined
													className="text-red-600 dark:text-red-400"
													fontSize="small"
												/>
											</Tooltip>
										</div>
									</div>
									<div className="mt-2 text-sm text-gray-700 dark:text-gray-200">
										Effective at: <b>{cancellationAt && formatDate(cancellationAt)}</b>
									</div>
								</div>
							)}

							{drafts.length > 0 && (
								<div className="overflow-hidden border border-gray-200 dark:border-neutral-700 rounded-xl">
									<table className="w-full border-collapse">
										<thead className="bg-gray-50 dark:bg-neutral-900/40">
											<tr className="text-left text-sm text-gray-600 dark:text-gray-300">
												<th className="p-3 font-medium">Action</th>
												<th className="p-3 font-medium">Target</th>
												<th className="p-3 font-medium">Effective at</th>
												<th className="p-3 font-medium">Note</th>
												<th className="p-3 font-medium text-right">Actions</th>
											</tr>
										</thead>
										<tbody>
											{drafts
												?.filter((d) => d.action === "switch")
												.map((d) => (
													<tr
														key={d.id}
														className="border-t border-gray-100 dark:border-neutral-700 text-sm"
													>
														<td className="p-3">
															<Chip
																label={d.action}
																size="small"
																color={getActionChipColor(d.action) as any}
																variant="outlined"
															/>
														</td>
														<td className="p-3">
															{d.targetPlanKey ? (
																<span className="inline-flex items-center gap-1.5">
																	<span className="font-medium text-gray-900 dark:text-white">
																		{d.targetPlanKey}
																	</span>
																</span>
															) : (
																<span className="text-gray-500 dark:text-gray-400">
																	—
																</span>
															)}
														</td>
														<td className="p-3">
															{d?.effectiveAt && formatDate(d.effectiveAt)}
														</td>
														<td className="p-3">
															{d.note ? (
																<span className="text-gray-700 dark:text-gray-200">
																	{d.note}
																</span>
															) : (
																<span className="text-gray-500 dark:text-gray-400">
																	—
																</span>
															)}
														</td>
														<td className="p-3 text-right">
															<Tooltip title="Cancel this scheduled change">
																<span>
																	<button
																		type="button"
																		onClick={() => onAskCancel(d.id)}
																		disabled={isCancelLoading && confirmId === d.id}
																		className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium border border-red-600 text-red-700 hover:bg-red-50 dark:text-red-300 dark:border-red-500 dark:hover:bg-red-900/20 disabled:opacity-60"
																	>
																		{isCancelLoading && confirmId === d.id ? (
																			<CircularProgress size={16} />
																		) : (
																			<CancelScheduleSendOutlined fontSize="small" />
																		)}
																		Cancel
																	</button>
																</span>
															</Tooltip>
														</td>
													</tr>
												))}
										</tbody>
									</table>
								</div>
							)}
						</div>
					)}
				</DialogContent>
			</Dialog>

			{/* Confirmation for cancelling an upcoming scheduled change */}
			<ConfirmationModal
				open={!!confirmId}
				title="Cancel scheduled change?"
				description={
					<div className="space-y-2">
						<p>This will remove the change scheduled for your next renewal.</p>
						<p className="text-sm opacity-80">
							You can always re-schedule a change later from the Plans page.
						</p>
					</div>
				}
				confirmText="Yes, cancel it"
				cancelText="Keep"
				loading={isCancelLoading}
				onConfirm={onConfirmCancel}
				onCancel={onCloseConfirm}
			/>
		</>
	);
}
