import { useEffect, type FC } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Users, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

export type TeamSeatLimitModalProps = {
	open: boolean;
	used: number;
	limit: number;
	onClose: () => void;
	onUpgrade: () => void;
};

export const TeamSeatLimitModal: FC<TeamSeatLimitModalProps> = ({ open, used, limit, onClose, onUpgrade }) => {
	const navigate = useNavigate();

	useEffect(() => {
		if (!open) return;

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") onClose();
		};

		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [open, onClose]);

	const limitSummary = limit > 0 ? `${used} / ${limit}` : `${used}`;

	return (
		<AnimatePresence>
			{open && (
				<motion.div
					className="fixed inset-0 z-[1200] bg-slate-950/70 backdrop-blur-sm p-4 overflow-auto"
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					exit={{ opacity: 0 }}
					onClick={onClose}
				>
					<div className="flex min-h-screen items-center">
						<motion.div
							className="relative w-full max-w-lg rounded-3xl bg-white/95 p-10 text-center shadow-xl dark:bg-slate-900/95 mx-auto"
							initial={{ opacity: 0, scale: 0.92, y: 12 }}
							animate={{ opacity: 1, scale: 1, y: 0 }}
							exit={{ opacity: 0, scale: 0.92, y: 12 }}
							onClick={(e) => e.stopPropagation()}
						>
							<button
								onClick={onClose}
								className="absolute right-5 top-5 w-9 h-9 flex items-center justify-center rounded-full bg-gray-200 dark:bg-slate-800 cursor-pointer"
							>
								<X size={18} />
							</button>

							<div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-white dark:bg-gray-800 shadow">
								<Users size={28} />
							</div>

							<h2 className="text-2xl font-semibold text-slate-900 dark:text-white">
								Team member limit reached
							</h2>

							<p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
								You've used <span className="font-semibold">{limitSummary}</span> seats on your current
								plan. Upgrade to invite more team members.
							</p>

							<div className="mt-6 p-5 rounded-xl bg-slate-50 dark:bg-slate-800 text-left">
								<p className="text-xs text-slate-500">Current usage</p>
								<div className="flex justify-between items-center mt-2">
									<span className="text-2xl font-semibold">{limitSummary}</span>
									<span className="text-xs bg-brand-100 px-3 py-1 rounded-full">Seat limit</span>
								</div>
							</div>

							<div className="mt-6 space-y-3">
								<button
									onClick={onUpgrade}
									className="w-full py-2 bg-brand-600 text-white rounded-full flex items-center justify-center gap-1 cursor-pointer"
								>
									Explore upgrade options
									<ArrowUpRight size={18} />
								</button>

								<button
									onClick={onClose}
									className="text-brand-600 font-semibold hover:underline cursor-pointer"
								>
									Maybe later
								</button>
							</div>

							<p className="text-xs text-slate-400 mt-6">
								<span
									className="cursor-pointer hover:underline"
									onClick={() => {
										onClose();
										navigate("/dashboard/contact-sales");
									}}
								>
									Need more seats? Contact sales
								</span>
							</p>
						</motion.div>
					</div>
				</motion.div>
			)}
		</AnimatePresence>
	);
};
