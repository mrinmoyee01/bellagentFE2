// src/components/TypingIndicator.tsx
import { Avatar } from "@mui/material";

const dot = (delay: number) => ({
	width: 8,
	height: 8,
	borderRadius: "50%",
	backgroundColor: "#fff",
	display: "inline-block",
	animation: `typing-dot 1s ${delay}s infinite`,
});

export default function TypingIndicator() {
	return (
		<div className="chat-list justify-start pl-14">
			<Avatar
				src="/images/bellagent-logo-icon2.svg"
				sx={{ width: 40, height: 40 }}
				className="chat-avatar left-0"
			/>

			<style>
				{`
					@keyframes typing-dot {
						0% { transform: translateY(0); opacity: .3; }
						50% { transform: translateY(-6px); opacity: 1; }
						100% { transform: translateY(0); opacity: .3; }
					}
				`}
			</style>

			<div className="message-area max-w-[760px] w-full">
				<div className="message-top">
					<span className="nm">Bellagent</span>
				</div>

				<div className="message-box ai flex items-center gap-3 py-3">
					<div className="flex gap-2">
						<span style={dot(0)} />
						<span style={dot(0.15)} />
						<span style={dot(0.3)} />
					</div>
					<span className="opacity-80 text-sm">Thinking…</span>
				</div>
			</div>
		</div>
	);
}
