import { Dialog, DialogContent, DialogTitle, DialogActions, IconButton, Switch, Tooltip } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useEffect, useState } from "react";

import type { RenewalRow } from "../mySettings/BillingTab";

import {
	useGetSubscriptionDetailsQuery,
	type DefaultCardResponse,
	type SubscriptionDetailsResponse,
} from "@/store/api/subscriptionApi";

type Props = {
	open: boolean;
	renewalInfo: RenewalRow | null;
	defaultCard?: DefaultCardResponse;
	onClose: () => void;
	onSave: (details: SubscriptionDetailsResponse) => void;
};

const ConfigureRenewalModal = ({ open, renewalInfo, defaultCard, onClose, onSave }: Props) => {
	const { data, isLoading } = useGetSubscriptionDetailsQuery(
		{
			accountId: renewalInfo?.id ?? "",
			subscriptionType: renewalInfo?.isBasePlan ? "all" : "addons",
		},
		{
			skip: !open || !renewalInfo,
		}
	);
	const formatDate = (date?: string | null) => {
		if (!date) return "N/A";

		return new Date(date).toLocaleDateString("en-US", {
			year: "numeric",
			month: "long",
			day: "numeric",
		});
	};

	const addonQuantity = Array.isArray(data?.addOns) ? data?.addOns?.[0]?.quantity : data?.addOns?.quantity;

	const [autoRenew, setAutoRenew] = useState<boolean | null>(null);
	const [initialAutoRenew, setInitialAutoRenew] = useState<boolean | null>(null);
	const [showTooltip, setShowTooltip] = useState(false);

	useEffect(() => {
		if (open && data?.account) {
			const renewState = !data.account.cancelAtPeriodEnd;

			setAutoRenew(renewState);
			setInitialAutoRenew(renewState);
		}
	}, [open, data]);

	const handleToggle = (event: React.ChangeEvent<HTMLInputElement>) => {
		setAutoRenew(event.target.checked);
	};

	const handleSave = () => {
		if (!data) return;

		if (autoRenew === initialAutoRenew) {
			setShowTooltip(true);

			setTimeout(() => {
				setShowTooltip(false);
			}, 2000);

			return;
		}

		onSave(data);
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
						<h6>Configure {renewalInfo?.isBasePlan ? "Plan" : "Add-on"} Renewal</h6>
						<p>
							Review and update your {renewalInfo?.isBasePlan ? "base plan" : "add-on"} renewal settings.
						</p>
					</div>

					<IconButton onClick={onClose} className="!absolute -top-2 -right-1">
						<CloseIcon />
					</IconButton>
				</div>
			</DialogTitle>

			<DialogContent className="!pb-0">
				{(isLoading || !data) && (
					<div className="flex justify-center items-center py-10">Loading subscription details...</div>
				)}

				{!isLoading && data && (
					<>
						<div className="configure-text">
							<h6>Renewal Details</h6>

							<p>
								<strong>{renewalInfo?.isBasePlan ? "Plan" : "Add-on"}:</strong>{" "}
								{renewalInfo?.isBasePlan
									? renewalInfo?.name
									: `${addonQuantity} ${data?.account?.plan}`}
							</p>

							<p>
								<strong>Next Payment Date:</strong> {formatDate(data?.account?.billingCycleEnd)}
							</p>

							<p>
								<strong>Amount:</strong> USD $
								{renewalInfo?.isBasePlan
									? Number(data?.account?.amount ?? 0).toFixed(2)
									: Number((data?.account?.amount ?? 0) * (addonQuantity ?? 1)).toFixed(2)}
							</p>
							<p>
								<strong>Payment Method:</strong> Default{" "}
								{defaultCard?.brand
									? defaultCard.brand.charAt(0).toUpperCase() + defaultCard.brand.slice(1)
									: ""}{" "}
								•••• {defaultCard?.last4}
							</p>
						</div>

						<div className="configure-text with-border">
							<p>
								<strong>Auto-Renew</strong>
							</p>

							<div className="flex items-start gap-4">
								<p>
									{renewalInfo?.isBasePlan
										? "Keep your base plan active to avoid interruption to your agents, seats, and add-ons."
										: "Keep this renewal active to avoid interruption"}
								</p>

								{autoRenew !== null && (
									<Switch
										checked={autoRenew}
										disabled={data?.account?.cancelAtPeriodEnd}
										onChange={handleToggle}
										className="md-circle ml-auto"
									/>
								)}
							</div>
						</div>
					</>
				)}
			</DialogContent>

			<DialogActions className="!py-5">
				<button className="site-btn border-btn md gray" onClick={onClose} disabled={isLoading}>
					Cancel
				</button>

				{/* <button className="site-btn md" onClick={() => {
                if (data) onSave(data);
            }}
             disabled={isLoading || !data || data.account.cancelAtPeriodEnd}
        >
          Save Changes
        </button> */}
				<Tooltip open={showTooltip} title="Please change auto-renew setting before saving" arrow>
					<span>
						<button
							className="site-btn md"
							onClick={handleSave}
							disabled={isLoading || !data || data.account.cancelAtPeriodEnd}
						>
							Save Changes
						</button>
					</span>
				</Tooltip>
			</DialogActions>
		</Dialog>
	);
};

export default ConfigureRenewalModal;
