// import { useState } from "react";
import { Avatar, CircularProgress } from "@mui/material";
import { useLocation, useParams } from "react-router-dom";
import dayjs from "dayjs";
import { useSelector } from "react-redux";
import { useEffect, useRef, useState } from "react";

import { useGetHelpByIdQuery, useMarkTicketAsReadMutation, useSendMessageMutation } from "@/store/api/helpCenterApi";
import { usePermissions } from "@/hooks/usePermissions";
import BackButton from "@/components/ui/BackButton";
import type { RootState } from "@/store/store";

const HelpCenterChatPage = () => {
	const { id } = useParams();
	const location = useLocation();
	const referenceNumber = location.state?.ref;

	const [markTicketAsRead] = useMarkTicketAsReadMutation();
	const messagesEndRef = useRef<HTMLDivElement | null>(null);
	const { getResourcePermissions } = usePermissions();
	const { data: helpData, isLoading, isError, error } = useGetHelpByIdQuery(id || "");
	const [sendMessage, { isLoading: isSending }] = useSendMessageMutation();
	const [inputValue, setInputValue] = useState("");
	const user = useSelector((state: RootState) => state.auth.user);

	// Mark as read

	const hasMarkedRead = useRef(false);

	useEffect(() => {
		if (!id || hasMarkedRead.current) return;

		markTicketAsRead(id);
		hasMarkedRead.current = true;
	}, [id, markTicketAsRead]);

	// Get help center permissions
	const helpCenterPermissions = getResourcePermissions("help-center");
	const loggedInUserId = user?.sub;

	useEffect(() => {
		if (!helpData?.messages?.length) return;

		messagesEndRef.current?.scrollIntoView({
			behavior: "smooth",
		});
	}, [helpData?.messages]);

	// Check if user has view permissions
	if (!helpCenterPermissions.canView) {
		return (
			<div className="flex items-center justify-center min-h-[400px]">
				<div className="text-center">
					<div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
						<svg
							className="w-8 h-8 text-red-600 dark:text-red-400"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={2}
								d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
							/>
						</svg>
					</div>
					<h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Access Denied</h3>
					<p className="text-sm text-gray-600 dark:text-gray-400">
						You don&apos;t have permission to view help center conversations.
					</p>
				</div>
			</div>
		);
	}

	if (isLoading) {
		return (
			<div className="flex justify-center mt-10">
				<CircularProgress />
			</div>
		);
	}

	if (isError || !helpData || !loggedInUserId) {
		return (
			<div className="text-center mt-10">
				<p className="text-red-500">Failed to load help request.</p>
				<p className="text-xs">{(error as any)?.message}</p>
			</div>
		);
	}

	const handleSend = async () => {
		if (!inputValue.trim()) return;
		try {
			await sendMessage({ ticketId: id!, message: inputValue }).unwrap();
			setInputValue("");
		} catch (err) {
			console.error("Failed to send message", err);
		}
	};

	return (
		<>
			<div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-700 pb-5">
				<h2 className="text-gray-900 dark:text-white text-[24px] leading-[32px] font-semibold inline-flex items-center">
					<BackButton className="!static" /> Help
				</h2>
			</div>
			<div className="flex flex-wrap gap-4 items-center text-[16px] leading-[20px] text-gray-900 dark:text-white font-normal py-4">
				<span className="inline-flex gap-1 mr-auto">
					<span className="font-semibold">Subject: </span> {helpData.subject}
				</span>
				<span className="inline-flex gap-0.25 ">
					<span className="font-semibold">Reference:</span> {referenceNumber}
				</span>
			</div>

			<div className="n-border-box !mt-0 flex-1">
				<div className="ai-chat-container min-h-30 h-full flex-1">
					{(helpData.messages || []).map((msg: any) => {
						const isMe = msg.userId === loggedInUserId;
						const user = msg.user;
						// const avatarSrc = user?.avatarUrl || "/images/bellagent-logo-icon2.svg";
						const avatarSrc = "/images/bellagent-logo-icon2.svg";
						const altText = user?.fullName || "Admin";
						return (
							<div key={msg.id} className={`chat-list ${isMe ? "justify-end" : "pl-14"}`}>
								<Avatar
									alt={altText}
									src={avatarSrc}
									sx={{ width: 40, height: 40 }}
									className={`chat-avatar ${isMe ? "!hidden" : "left-0"}`}
								/>
								<span className="nm sm-view">{isMe ? "You" : "Support: Kiel M."}</span>
								<span className={`time ml-auto sm:!hidden self-center mb-2`}>
									{dayjs(msg.createdAt).format("dddd h:mm A")}
								</span>
								<div className="message-area max-w-[760px] w-full">
									<div className={`message-top !hidden sm:!flex`}>
										<span className="nm">{isMe ? "You" : "Support: Kiel M."}</span>
										{/* ai-nm */}
										<span className="time">{dayjs(msg.createdAt).format("dddd h:mma")}</span>
									</div>
									<div className={`message-box !px-3 !py-2 ${isMe ? "" : "ai"}`}>{msg.message}</div>
								</div>
							</div>
						);
					})}
				</div>

				<div ref={messagesEndRef} />
				{helpCenterPermissions.canManage ? (
					<div className="w-full relative mt-8">
						<textarea
							className="block field !pb-13 sm:!pb-0 sm:!pr-30 !h-[104px] !min-h-[104px]"
							placeholder="Send a message"
							value={inputValue}
							onChange={(e) => setInputValue(e.target.value)}
							onKeyDown={(e) => {
								if (e.key === "Enter") {
									e.preventDefault();
									handleSend();
								}
							}}
						></textarea>
						<button
							className={`site-btn absolute bottom-2 right-2 ${
								isSending || inputValue.trim().length === 0 ? "disabled" : ""
							}`}
							onClick={handleSend}
							disabled={isSending || inputValue.trim().length === 0}
						>
							{isSending ? (
								<svg
									className="animate-spin h-5 w-5 text-white"
									xmlns="http://www.w3.org/2000/svg"
									fill="none"
									viewBox="0 0 24 24"
								>
									<circle
										className="opacity-25"
										cx="12"
										cy="12"
										r="10"
										stroke="currentColor"
										strokeWidth="4"
									/>
									<path
										className="opacity-75"
										fill="currentColor"
										d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
									/>
								</svg>
							) : (
								"Send"
							)}
						</button>
					</div>
				) : (
					<div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
						<div className="flex items-center gap-2">
							<svg
								className="w-5 h-5 text-blue-600 dark:text-blue-400"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
								/>
							</svg>
							<h4 className="font-medium text-blue-900 dark:text-blue-100">View-Only Mode</h4>
						</div>
						<p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
							You can view this conversation but cannot send messages. Contact your administrator for help
							center management permissions.
						</p>
					</div>
				)}
			</div>
		</>
	);
};

export default HelpCenterChatPage;
