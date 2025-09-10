import { useMemo, useState } from "react";
import {
	Dialog,
	DialogTitle,
	DialogContent,
	DialogActions,
	Button,
	List,
	ListItem,
	ListItemIcon,
	ListItemText,
	Checkbox,
	Chip,
	Stack,
	Typography,
	CircularProgress,
	Alert,
	Divider,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { toast } from "react-toastify";

import {
	useGetSubscriberActiveAddonsQuery,
	useCancelSubscriberAddonsMutation,
	useGetCurrentSubscriptionQuery,
	type ActiveAddon,
} from "@/store/api/subscriptionApi";

type Props = { open: boolean; onClose: () => void };

const formatDate = (iso?: string | null) => {
	if (!iso) return "-";
	try {
		return new Date(iso).toLocaleString();
	} catch {
		return iso ?? "-";
	}
};

export default function ManageAddonsModal({ open, onClose }: Props) {
	const {
		data: addons = [],
		isFetching,
		isLoading,
		refetch,
	} = useGetSubscriberActiveAddonsQuery(undefined, { skip: !open });

	const { refetch: refetchSub } = useGetCurrentSubscriptionQuery();
	const [cancelAddons, { isLoading: isCancelling }] = useCancelSubscriberAddonsMutation();

	const [selected, setSelected] = useState<Set<string>>(new Set());
	const [serverMsg, setServerMsg] = useState<string | null>(null);

	const toggle = (id: string) => {
		setSelected((prev) => {
			const copy = new Set(prev);
			if (copy.has(id)) {
				copy.delete(id);
			} else {
				copy.add(id);
			}
			return copy;
		});
	};

	const allChecked = useMemo(() => addons.length > 0 && addons.every((a) => selected.has(a.id)), [addons, selected]);

	const toggleAll = () => {
		setSelected((prev) => {
			if (addons.length === 0) return prev;
			if (addons.every((a) => prev.has(a.id))) return new Set(); // clear
			return new Set(addons.map((a) => a.id));
		});
	};

	const handleCancelSelected = async () => {
		setServerMsg(null);
		if (selected.size === 0) {
			toast.warn("Please select at least one add-on.");
			return;
		}
		try {
			const res = await cancelAddons({ ids: Array.from(selected) }).unwrap();
			const canceledCount = res.canceled?.length ?? 0;
			const rejectedCount = res.rejected?.length ?? 0;
			toast.success(`Canceled ${canceledCount} add-on(s).${rejectedCount ? ` ${rejectedCount} rejected.` : ""}`);
			setServerMsg(`Canceled ${canceledCount} add-on(s).${rejectedCount ? ` ${rejectedCount} rejected.` : ""}`);
			setSelected(new Set());
			await Promise.all([refetch(), refetchSub()]);
		} catch (e: any) {
			toast.error(e?.message || "Failed to cancel add-ons.");
			setServerMsg(e?.message || "Failed to cancel add-ons.");
		}
	};

	return (
		<Dialog open={open} onClose={onClose} PaperProps={{ sx: { width: "100%", maxWidth: 720, borderRadius: 2 } }}>
			<DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
				<Stack direction="row" spacing={1} alignItems="center">
					<Typography variant="h6">Manage Add-ons</Typography>
					{addons.length > 0 ? (
						<Chip label={`${addons.length} active`} size="small" variant="outlined" />
					) : null}
				</Stack>
				<Button onClick={onClose} size="small" startIcon={<CloseIcon />}>
					Close
				</Button>
			</DialogTitle>

			<DialogContent dividers>
				{serverMsg && (
					<Alert severity="info" sx={{ mb: 2 }}>
						{serverMsg}
					</Alert>
				)}

				{isLoading || isFetching ? (
					<Stack alignItems="center" py={4}>
						<CircularProgress />
						<Typography variant="body2" sx={{ mt: 1, opacity: 0.7 }}>
							Loading active add-ons…
						</Typography>
					</Stack>
				) : addons.length === 0 ? (
					<Alert severity="info">No active add-ons found.</Alert>
				) : (
					<>
						<Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
							<Stack direction="row" spacing={1} alignItems="center">
								<Checkbox
									checked={allChecked}
									indeterminate={selected.size > 0 && !allChecked}
									onChange={toggleAll}
								/>
								<Typography variant="body2">Select all</Typography>
							</Stack>
							<Typography variant="caption" sx={{ opacity: 0.8 }}>
								Tip: You can cancel multiple add-ons in one go.
							</Typography>
						</Stack>
						<Divider sx={{ mb: 1 }} />
						<List sx={{ maxHeight: 360, overflowY: "auto" }}>
							{addons.map((a: ActiveAddon) => (
								<ListItem
									key={a.id}
									secondaryAction={
										<Stack alignItems="flex-end" spacing={0.5}>
											<Chip label={`Qty: ${a.quantity}`} size="small" />
											<Typography variant="caption" sx={{ opacity: 0.7 }}>
												Next renewal: {formatDate(a.nextRenewalDate)}
											</Typography>
										</Stack>
									}
								>
									<ListItemIcon>
										<Checkbox
											edge="start"
											checked={selected.has(a.id)}
											onChange={() => toggle(a.id)}
										/>
									</ListItemIcon>
									<ListItemText
										primary={a.name}
										secondary={`Purchased at: ${formatDate(a.purchasedAt)}`}
									/>
								</ListItem>
							))}
						</List>
					</>
				)}
			</DialogContent>

			<DialogActions sx={{ px: 3, py: 2 }}>
				<Button onClick={onClose} color="inherit">
					Close
				</Button>
				<Button
					variant="contained"
					color="error"
					disabled={isCancelling || selected.size === 0}
					onClick={handleCancelSelected}
				>
					{isCancelling ? "Cancelling…" : `Cancel selected (${selected.size})`}
				</Button>
			</DialogActions>
		</Dialog>
	);
}
