import { useEffect, type FC } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Sparkles, X } from "lucide-react";

export type AgentLimitModalProps = {
	open: boolean;
	used: number;
	limit: number;
	onClose: () => void;
	onUpgrade: () => void;
};

export const AgentLimitModal: FC<AgentLimitModalProps> = ({ open, used, limit, onClose, onUpgrade }) => {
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
					className="fixed inset-0 z-[1200] flex items-center justify-center bg-slate-950/70 backdrop-blur-sm px-4"
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					exit={{ opacity: 0 }}
					onClick={onClose}
				>
					<motion.div
						className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-white/95 p-10 text-center shadow-[0_30px_80px_rgba(15,23,42,0.2)] backdrop-blur-xl dark:bg-slate-900/95"
						initial={{ opacity: 0, scale: 0.92, y: 12 }}
						animate={{ opacity: 1, scale: 1, y: 0 }}
						exit={{ opacity: 0, scale: 0.92, y: 12 }}
						onClick={(event) => event.stopPropagation()}
						role="dialog"
						aria-modal="true"
						aria-labelledby="agent-limit-modal-title"
					>
						<div
							className="absolute inset-x-0 -top-36 h-72 bg-gradient-to-br from-brand-500/25 via-brand-500/15 to-brand-500/5 blur-3xl"
							aria-hidden
						/>

						<button
							type="button"
							onClick={onClose}
							className="absolute right-5 top-5 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/60 bg-white/90 text-slate-500 transition hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-700/70 dark:bg-slate-800/80 dark:text-slate-300"
							aria-label="Close"
						>
							<X size={18} />
						</button>

						<div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 via-brand-600 to-brand-700 text-white shadow-lg shadow-brand-500/40">
							<Sparkles size={28} />
						</div>

						<div className="space-y-4">
							<div className="space-y-2">
								<h2
									id="agent-limit-modal-title"
									className="text-2xl font-semibold text-slate-900 dark:text-white"
								>
									You've reached your agent limit
								</h2>
								<p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
									You've created{" "}
									<span className="font-semibold text-slate-900 dark:text-white">{limitSummary}</span>
									AI agents on your current plan. Upgrade to keep scaling your automation without
									dropping momentum.
								</p>
							</div>

							<div className="rounded-2xl border border-slate-100 bg-gradient-to-br from-white to-slate-50/60 px-6 py-5 text-left shadow-inner dark:border-slate-700/70 dark:from-slate-900/40 dark:to-slate-900/10">
								<p className="text-xs uppercase tracking-[0.28em] text-slate-400 dark:text-slate-500">
									Current usage
								</p>
								<div className="mt-2 flex items-center justify-between">
									<span className="text-3xl font-semibold text-slate-900 dark:text-white">
										{limitSummary}
									</span>
									<span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
										Plan limit
									</span>
								</div>
							</div>

							<div className="space-y-3">
								<button
									type="button"
									onClick={onUpgrade}
									className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-brand-500 via-brand-600 to-brand-700 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-500/30 transition hover:from-brand-600 hover:to-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-brand-500 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-900"
								>
									Explore upgrade options
									<ArrowUpRight size={18} />
								</button>

								<button
									type="button"
									onClick={onClose}
									className="flex w-full items-center justify-center rounded-full border border-slate-200 px-6 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:focus-visible:ring-offset-slate-900"
								>
									Maybe later
								</button>
							</div>

							<p className="text-xs text-slate-400 dark:text-slate-500">
								Need a custom plan? Our team can help craft the right automation package for you.
							</p>
						</div>
					</motion.div>
				</motion.div>
			)}
		</AnimatePresence>
	);
};
