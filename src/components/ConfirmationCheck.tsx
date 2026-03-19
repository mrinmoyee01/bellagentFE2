import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";

export interface ConfirmedData {
	industry: string;
	sub_industry: string;
}

interface ConfirmationCheckProps {
	confirmedData: ConfirmedData | null;
	restartCount: number;
	maxRestarts: number | null;
	onConfirm: () => void;
	onRestart: () => void;
	disabled?: boolean;
}

export function ConfirmationCheck({
	confirmedData,
	restartCount,
	maxRestarts,
	onConfirm,
	onRestart,
	disabled = false,
}: ConfirmationCheckProps) {
	return (
		<div className="flex flex-col gap-4 w-full mt-6 bg-blue-50/50 dark:bg-gray-800/50 p-6 rounded-xl border border-blue-100 dark:border-gray-700 items-center justify-center text-center">
			<h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
				Are you good with your results?
			</h3>
			<div className="flex flex-col gap-2 mb-4 text-gray-700 dark:text-gray-300">
				<p>
					<strong>Industry:</strong> {confirmedData?.industry || "Not set"}
				</p>
				<p>
					<strong>Sub-industry:</strong> {confirmedData?.sub_industry || "Not set"}
				</p>
			</div>
			<div className="flex gap-4 w-full sm:w-auto">
				<button
					type="button"
					className={`site-btn w-full sm:w-auto ${disabled ? "opacity-60 cursor-not-allowed" : ""}`}
					onClick={onConfirm}
					disabled={disabled}
				>
					Yes, I'm good
				</button>
				{maxRestarts === null || restartCount < maxRestarts ? (
					<button
						type="button"
						className={`site-btn border-btn gray v2 w-full sm:w-auto ${
							disabled ? "opacity-60 cursor-not-allowed" : ""
						}`}
						onClick={onRestart}
						disabled={disabled}
					>
						No, Start Over
					</button>
				) : (
					<button
						type="button"
						className="site-btn border-btn gray v2 w-full sm:w-auto opacity-50 cursor-not-allowed"
						disabled
						title="Maximum restart attempts reached."
					>
						Max Restarts Reached
					</button>
				)}
			</div>
			<p className="text-xs text-gray-500 mt-4 flex items-center justify-center gap-1.5 italic font-medium">
				<InfoOutlinedIcon sx={{ fontSize: 14 }} className="text-gray-400" />
				Note: Maximum of 3 attempts allowed.
			</p>
		</div>
	);
}
