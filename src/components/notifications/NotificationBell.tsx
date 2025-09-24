import { useEffect, useMemo, useRef, useState } from "react";
import Badge from "@mui/material/Badge";
import IconButton from "@mui/material/IconButton";
import Popover from "@mui/material/Popover";
import CircularProgress from "@mui/material/CircularProgress";
import Button from "@mui/material/Button";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";

import {
	useGetUnreadCountQuery,
	useLazyGetAllNotificationsQuery,
	useMarkAllAsReadMutation,
	useMarkOneAsReadMutation,
} from "@/store/api/notificationsApi";
import { markAllRead, setUnreadCount } from "@/store/slices/notificationsSlice";

export default function NotificationBell() {
	const dispatch = useDispatch();
	const navigate = useNavigate();
	const { data: unread = 0, refetch: refetchUnread } = useGetUnreadCountQuery();
	const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

	// lazy pagination
	const [trigger, { data, isFetching }] = useLazyGetAllNotificationsQuery();
	const [page, setPage] = useState(1);
	const [markAll, { isLoading: markingAll }] = useMarkAllAsReadMutation();
	const [markOne] = useMarkOneAsReadMutation();

	const open = Boolean(anchorEl);
	const sentinelRef = useRef<HTMLDivElement | null>(null);

	useEffect(() => {
		dispatch(setUnreadCount(unread));
	}, [unread, dispatch]);

	const handleOpen = (e: React.MouseEvent<HTMLElement>) => {
		setAnchorEl(e.currentTarget);
		setPage(1);
		trigger({ page: 1, limit: 20 });
	};
	const handleClose = () => setAnchorEl(null);

	// infinite scroll via IntersectionObserver
	useEffect(() => {
		if (!open || !sentinelRef.current) return;
		const el = sentinelRef.current;
		const io = new IntersectionObserver((entries) => {
			const first = entries[0];
			if (first.isIntersecting && !isFetching) {
				// next page if more left
				const total = data?.total ?? 0;
				const pageSize = data?.limit ?? 20;
				const loaded = data?.items?.length ?? 0;
				if (loaded < total) {
					const next = page + 1;
					setPage(next);
					trigger({ page: next, limit: pageSize });
				}
			}
		});
		io.observe(el);
		return () => io.disconnect();
	}, [open, data, isFetching, page, trigger]);

	const onMarkAll = async () => {
		await markAll().unwrap();
		dispatch(markAllRead());
		await refetchUnread();
	};

	const onClickItem = async (notificationId: string, link?: string | null) => {
		await markOne({ notificationId }).unwrap();
		refetchUnread();
		if (link) navigate(link);
	};

	const items = useMemo(
		() =>
			(data?.items ?? []).map((n) => ({
				...n,
				read: n.read ?? n.deliveries.every((delivery) => Boolean(delivery.readAt)),
			})),
		[data]
	);

	return (
		<>
			<IconButton onClick={handleOpen} aria-label="Notifications">
				<Badge badgeContent={unread} color="error">
					<NotificationsNoneIcon className="text-gray-500 dark:text-gray-300" />
				</Badge>
			</IconButton>

			<Popover
				open={open}
				anchorEl={anchorEl}
				onClose={handleClose}
				anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
				transformOrigin={{ vertical: "top", horizontal: "right" }}
				PaperProps={{ sx: { width: 400, maxHeight: 520, borderRadius: "8px" } }}
				className="[&>.MuiPaper-root]:!bg-white dark:[&>.MuiPaper-root]:!bg-gray-700"
			>
				<div className="flex items-center justify-between p-3">
					<Typography variant="subtitle1" className="!font-bold !text-[18px] dark:text-white">
						Notifications
					</Typography>
					<Button
						size="small"
						onClick={onMarkAll}
						disabled={markingAll || unread === 0}
						className="!text-[var(--brand-600)] dark:!text-[var(--brand-400)]"
					>
						Mark all as read
					</Button>
				</div>
				<Divider className="dark:!border-gray-500" />
				<div className="overflow-auto" style={{ maxHeight: 460 }}>
					<List sx={{ py: 0 }}>
						{items.map((n) => (
							<ListItem key={n.id} disablePadding>
								<ListItemButton
									onClick={() => onClickItem(n.id, n.link)}
									sx={{ opacity: n.read ? 0.6 : 1 }}
								>
									<ListItemText
										className="!m-0"
										primary={
											<div className="flex items-start justify-between">
												<Typography
													variant="subtitle2"
													sx={{ fontWeight: n.read ? 400 : 600 }}
													className="!text-[13.5px] text-brand-700 dark:text-[var(--brand-400)]"
												>
													{n.title}
												</Typography>
												{!n.read && <span className="mt-1 h-2 w-2 rounded-full bg-brand-500" />}
											</div>
										}
										secondary={
											<>
												<Typography
													variant="body2"
													component="span"
													className="block !text-[13px] leading-[15px] text-gray-700 dark:text-gray-50 !mt-1"
												>
													{n.description}
												</Typography>
												{n.createdAt && (
													<Typography
														variant="caption"
														component="span"
														className="block text-right !text-[10px] !leading-[12px] !font-semibold !text-gray-500 dark:!text-gray-300"
													>
														{new Date(n.createdAt).toLocaleString()}
													</Typography>
												)}
											</>
										}
									/>
								</ListItemButton>
							</ListItem>
						))}
						{isFetching && (
							<div className="flex items-center justify-center py-3">
								<CircularProgress size={20} />
							</div>
						)}
						{/* sentinel for infinite scroll */}
						<div ref={sentinelRef} />
						{items.length === 0 && !isFetching && (
							<Typography variant="body2" sx={{ p: 2, textAlign: "center" }}>
								No notifications
							</Typography>
						)}
					</List>
				</div>
			</Popover>
		</>
	);
}
