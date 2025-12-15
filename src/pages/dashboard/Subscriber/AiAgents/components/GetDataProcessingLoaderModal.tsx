import { Dialog, DialogContent, DialogTitle, LinearProgress } from "@mui/material";
import type { FC } from "react";

import type { CustomModalProps } from "@/types";

interface CustomProps extends CustomModalProps {
	title?: string;
	subTitle?: string;
	progress: number;
}

const GetDataProcessingLoaderModal: FC<CustomProps> = (props) => {
	const { open, onClose, progress } = props;
	return (
		<Dialog
			open={open}
			onClose={onClose}
			PaperProps={{
				sx: {
					width: "100%",
					maxWidth: "1000px",
					borderRadius: "10px",
				},
			}}
		>
			{/* <DialogTitle className="flex items-center justify-between">
				<span>Create Knowledge Base</span>
			</DialogTitle> */}
			<DialogContent>
				{/* <label className="field-label">
					Add documents, FAQs, or guides your agent can reference to answer questions accurately.
				</label> */}
				<div className="flex flex-col items-center py-8 sm:py-10">
					<div className="inline-flex justify-center items-center w-25 sm:w-30 lg:w-40 h-25 sm:h-30 lg:h-40 rounded-full bg-[#E4E0FF]">
						<img src="/images/icons/progress-icon.svg" alt="progress" className="w-12 sm:w-16 h-auto" />
					</div>
					<div className="upload-progress-box text-center max-w-[784px]">
						<div className="progress-bar-box text-left mb-6">
							<span className="progress-tl">
								{" "}
								{"Progress : "}
								{progress}%
							</span>
							<LinearProgress
								variant="determinate"
								value={Number(progress)}
								className="!h-2 rounded-full !bg-[#D9D9D9] [&>.MuiLinearProgress-bar]:rounded-full  [&>.MuiLinearProgress-bar]:!bg-[#9747FF]"
							/>
						</div>
						<h3>Processing</h3>
						<p>Hold tight-we're getting everything set up for you.</p>
					</div>
				</div>
				{/* <div className="flex justify-center pt-6 pb-10">
					<div className="w-193 max-w-full">
						<div className="flex flex-col items-center">
							<span className="flex justify-center items-center bg-[#E5DDFF] w-24 md:w-31 h-24 md:h-31 rounded-full">
								<img
									src="/images/icons/sand-clock-icon.svg"
									alt=""
									className="block max-w-12 md:max-w-14 h-auto animate-spin"
								/>
							</span>
						</div>
						<h2 className="text-gray-900 dark:text-gray-100 text-[20px] sm:text-[22px] md:text-[28px] font-semibold text-center mt-8">
							{title || `Processing`}
						</h2>
						<span className="block text-sm text-[#8E8E8E] dark:text-gray-200 text-center mt-3">
							{subTitle || `Hold tight — we’re getting everything set up for you.`}
						</span>
					</div>
				</div> */}
			</DialogContent>
		</Dialog>
	);
};

export default GetDataProcessingLoaderModal;
