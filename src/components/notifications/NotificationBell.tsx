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

import {
	useGetUnreadCountQuery,
	useLazyGetAllNotificationsQuery,
	useMarkAllAsReadMutation,
	useMarkOneAsReadMutation,
} from "@/store/api/notificationsApi";
import { useDispatch, useSelector } from "react-redux";
import { markAllRead, setUnreadCount } from "@/store/slices/notificationsSlice";
import type { RootState } from "@/store/store";

export default function NotificationBell() {
	const dispatch = useDispatch();
	const unreadCount = useSelector((s: RootState) => s.notifications.unreadCount);
	const { data: unread = 0, refetch: refetchUnread } = useGetUnreadCountQuery();
	const derivedUnread = Math.max(unreadCount ?? 0, unread ?? 0);
	const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

	// lazy pagination
	const [trigger, { data, isFetching }] = useLazyGetAllNotificationsQuery();
	const [page, setPage] = useState(1);
	const [markAll, { isLoading: markingAll }] = useMarkAllAsReadMutation();
	const [markOne] = useMarkOneAsReadMutation();

	const open = Boolean(anchorEl);
	const sentinelRef = useRef<HTMLDivElement | null>(null);

	useEffect(() => {
		dispatch(setUnreadCount(unread ?? 0));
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
		const nextCount = Math.max(0, (unreadCount ?? 0) - 1);
		dispatch(setUnreadCount(nextCount));
		await refetchUnread();
		if (link) window.location.href = link;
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
				<Badge badgeContent={derivedUnread} color="error">
					<NotificationsNoneIcon />
				</Badge>
			</IconButton>

			<Popover
				open={open}
				anchorEl={anchorEl}
				onClose={handleClose}
				anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
				transformOrigin={{ vertical: "top", horizontal: "right" }}
				PaperProps={{ sx: { width: 400, maxHeight: 520 } }}
			>
				<div className="flex items-center justify-between p-3">
					<Typography variant="subtitle1">Notifications</Typography>
					<Button size="small" onClick={onMarkAll} disabled={markingAll || derivedUnread === 0}>
						Mark all as read
					</Button>
				</div>
				<Divider />
				<div className="overflow-auto" style={{ maxHeight: 460 }}>
					<List sx={{ py: 0 }}>
						{items.map((n) => (
							<ListItem key={n.id} disablePadding>
								<ListItemButton
									onClick={() => onClickItem(n.id, n.link)}
									sx={{ opacity: n.read ? 0.6 : 1 }}
								>
									<ListItemText
										primary={
											<div className="flex items-start justify-between">
												<Typography variant="subtitle2" sx={{ fontWeight: n.read ? 400 : 600 }}>
													{n.title}
												</Typography>
												{!n.read && <span className="mt-1 h-2 w-2 rounded-full bg-blue-500" />}
											</div>
										}
										secondary={
											<>
												<Typography variant="body2" component="span" sx={{ display: "block" }}>
													{n.description}
												</Typography>
												{n.createdAt && (
													<Typography
														variant="caption"
														component="span"
														sx={{ display: "block", mt: 0.5 }}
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
