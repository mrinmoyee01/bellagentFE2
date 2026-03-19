import { Dialog, DialogContent, DialogTitle, DialogActions, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useState } from "react";

import type { RenewalRow } from "../mySettings/BillingTab";

import type { SubscriptionDetailsResponse } from "@/store/api/subscriptionApi";
import { useGetAiAgentsQuery } from "@/store/api/aiAgentApi";

type Props = {
	open: boolean;
	onClose: () => void;
	onConfirm: () => void;
	renewalInfo: RenewalRow | null;
	renewalDetails: SubscriptionDetailsResponse | null;
};

const ConfirmTurnOffModal = ({ open, onClose, onConfirm, renewalInfo, renewalDetails }: Props) => {
	const { data: allAgentsPaged, isLoading } = useGetAiAgentsQuery({ page: 1, limit: 100 });
	const [isProcessing, setIsProcessing] = useState(false);

	const formatDate = (date?: string | null) => {
		if (!date) return "N/A";

		return new Date(date).toLocaleDateString("en-US", {
			year: "numeric",
			month: "long",
			day: "numeric",
		});
	};

	const handleConfirm = async () => {
		try {
			setIsProcessing(true);
			await onConfirm();
		} catch (err) {
			console.error(err);
		} finally {
			setIsProcessing(false);
		}
	};

	return (
		<Dialog
			open={open}
			onClose={onClose}
			PaperProps={{
				sx: {
					width: "100%",
					maxWidth: "544px",
					borderRadius: "10px",
				},
			}}
		>
			<DialogTitle>
				<div className="relative pr-10">
					<div className="configure-text !py-0 !gap-1.5">
						<h6>Turn off auto-renew?</h6>
						<p>
							If you proceed, this renewal will not be charged on{" "}
							<strong>
								{formatDate(renewalDetails?.account.billingCycleEnd)}
								{!renewalInfo?.isBasePlan && "."}
							</strong>
							{renewalInfo?.isBasePlan && " and you will lose access to the following"}
						</p>
					</div>

					<IconButton onClick={onClose} className="!absolute -top-2 -right-1">
						<CloseIcon />
					</IconButton>
				</div>
			</DialogTitle>

			<DialogContent className="!pb-0">
				{renewalInfo?.isBasePlan && (
					<div className="configure-text with-border !border-b-0 !pb-8">
						<ul>
							{isLoading && <li>Loading agents...</li>}
							{/* AI Agents */}
							{!isLoading &&
								(allAgentsPaged?.data?.length ?? 0) > 0 &&
								allAgentsPaged?.data?.map((agent) => (
									<li key={agent.id}>
										<strong>{agent?.name ?? "--"}:</strong> {agent?.template?.name ?? "No Template"}
									</li>
								))}

							{/* Add-ons */}
							{renewalDetails?.addOns &&
								(Array.isArray(renewalDetails.addOns) ? (
									renewalDetails.addOns.length > 0 &&
									renewalDetails.addOns.map((addon) => (
										<li key={addon.id}>
											<strong>Add-on:</strong> {addon.addonname} ({addon.totalQuantity})
										</li>
									))
								) : (
									<li>
										<strong>Add-on:</strong> {renewalDetails.account.plan} (
										{renewalDetails.addOns.quantity})
									</li>
								))}
						</ul>
					</div>
				)}

				<div className="configure-text !pt-0">
					<p>
						Access will end on <strong>{formatDate(renewalDetails?.account.billingCycleEnd)}</strong>.
					</p>
				</div>

				<div className="configure-text !pt-1.5">
					<p>To avoid disruption to your team and workflows, keep auto-renew enabled.</p>
				</div>
			</DialogContent>

			<DialogActions className="!py-5">
				<div className="flex flex-wrap justify-center sm:justify-end gap-3">
					<button className="site-btn border-btn md gray" disabled={isProcessing} onClick={onClose}>
						Keep Auto-Renew On
					</button>

					<button className="site-btn md" onClick={handleConfirm} disabled={isProcessing}>
						Confirm Turn Off
					</button>
				</div>
			</DialogActions>
		</Dialog>
	);
};

export default ConfirmTurnOffModal;
