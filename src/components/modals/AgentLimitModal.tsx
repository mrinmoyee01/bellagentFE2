import { useEffect, type FC } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Sparkles, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

export type AgentLimitModalProps = {
	open: boolean;
	used: number;
	limit: number;
	onClose: () => void;
	onUpgrade: () => void;
};

export const AgentLimitModal: FC<AgentLimitModalProps> = ({ open, used, limit, onClose, onUpgrade }) => {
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
					className="fixed inset-0 z-[1200] block bg-slate-950/70 backdrop-blur-sm p-4 overflow-auto"
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					exit={{ opacity: 0 }}
					onClick={onClose}
				>
					<div className="flex min-h-screen items-center">
						<motion.div
							className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-white/95 p-10 text-center shadow-[0_30px_80px_rgba(15,23,42,0.2)] backdrop-blur-xl dark:bg-slate-900/95 transform translate-x-0 translate-y-0 mx-auto my-4"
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
								className="absolute right-5 top-5 inline-flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-gray-200 text-gray-700 transition dark:border-slate-700/70 dark:bg-slate-800/80 dark:text-slate-300 cursor-pointer outline-none"
								aria-label="Close"
							>
								<X size={18} />
							</button>

							<div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-white dark:bg-gray-800 text-gray-600 dark:text-white shadow-lg shadow-brand-500/40">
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
										<span className="font-semibold text-slate-900 dark:text-white">
											{limitSummary}
										</span>
										AI Agents on your current plan. Upgrade to keep scaling your automation without
										dropping momentum.
									</p>
								</div>

								<div className="rounded-2xl border border-slate-100 bg-gradient-to-br from-white to-slate-50/60 px-6 py-5 text-left shadow-inner dark:border-slate-700/70 dark:from-slate-900/40 dark:to-slate-900/10">
									<p className="text-xs uppercase tracking-[0.28em] text-slate-500 dark:text-slate-500">
										Current usage
									</p>
									<div className="mt-2 flex items-center justify-between">
										<span className="text-3xl font-semibold text-slate-900 dark:text-white">
											{limitSummary}
										</span>
										<span className="rounded-full bg-brand-100 px-3 py-1 text-xs font-medium text-brand-700 dark:bg-[var(--brand-500)]/15 dark:text-[var(--brand-300)]">
											Plan limit
										</span>
									</div>
								</div>

								<div className="space-y-3">
									<button
										type="button"
										onClick={onUpgrade}
										className="inline-flex items-center justify-center gap-1.5 w-full py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-full transition cursor-pointer outline-none"
									>
										Explore upgrade options
										<ArrowUpRight size={18} />
									</button>

									<div className="block text-center mt-2 mb-8">
										<button
											type="button"
											onClick={onClose}
											className="inline-flex items-center justify-center gap-1.5 text-brand-600 dark:text-[var(--brand-400)] font-semibold transition-all cursor-pointer hover:underline outline-none"
										>
											Maybe later
										</button>
									</div>
								</div>

								<p className="text-xs text-slate-400 dark:text-slate-500">
									<span
										role="button"
										tabIndex={0}
										onClick={() => {
											onClose();
											navigate("/dashboard/contact-sales");
										}}
										onKeyDown={(e) => {
											if (e.key === "Enter") {
												onClose();
												navigate("/dashboard/contact-sales");
											}
										}}
										className="cursor-pointer hover:underline"
									>
										Need a custom plan? Our team can help craft the right automation package for
										you.
									</span>
								</p>
							</div>
						</motion.div>
					</div>
				</motion.div>
			)}
		</AnimatePresence>
	);
};
