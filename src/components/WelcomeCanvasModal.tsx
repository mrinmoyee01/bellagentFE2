export type WelcomeCanvasModalProps = {
	open: boolean;
	onClose: () => void;
	onPrimary?: () => void;
};

export default function WelcomeCanvasModal({ onClose }: WelcomeCanvasModalProps) {
	return (
		<>
			<div className="canvas-modal">
				<div className="canvas-modal-box">
					<div className="flex flex-wrap">
						<div className="w-full lg:w-[49%] lg:pr-8">
							<div className="welcome-modal-left">
								<h2>Welcome to the Bellagent Studio</h2>
								<p>This is where you’ll configure your AI agent’s workflow.</p>
								<p>Here’s how to get started:</p>
								<ul className="list-disc pl-5">
									<li>Click on any node to configure it.</li>
									<li>Adjust settings as needed.</li>
									<li>Preview your agent before going live.</li>
									<li>Click “Tour Guide” to see these tips again.</li>
								</ul>
							</div>
						</div>
						<div className="w-full lg:w-[51%] pt-8 lg:pt-0">
							<div className="welcome-modal-right">
								<div className="flex flex-col relative z-1">
									<div className="flex flex-wrap justify-end gap-4">
										<span className="tl-guide">
											See this screen anytime
											<span className="arrow">
												<img src="/images/icons/arrow-block.svg" alt="" />
											</span>
										</span>
										<span className="site-btn border-btn gray v2 view-only">
											<img src="/images/icons/help-circle.svg" alt="" />
											Tour Guide
										</span>
									</div>
									<div className="instruct-box-row">
										<div className="instruct-box-colm">
											<div className="instruct-box">
												<h2>Instruct AI Agent</h2>
												<span className="sm-txt">Define how your agent responds.</span>
												<span className="site-btn border-btn gray v2 view-only mt-auto">
													Configure
												</span>
											</div>
											<div className="flex flex-wrap justify-center gap-4">
												<span className="tl-guide">
													<span className="arrow">
														<img
															src="/images/icons/arrow-block.svg"
															alt=""
															className="transform -rotate-90"
														/>
													</span>
													Configure node
												</span>
											</div>
										</div>
										<div className="instruct-box-colm">
											<div className="instruct-box">
												<h2>Preview &amp; Test</h2>
												<span className="sm-txt">Try your setup before launch.</span>
												<span className="site-btn border-btn gray v2 view-only mt-auto">
													Preview
												</span>
											</div>
											<div className="flex flex-wrap justify-center gap-4">
												<span className="tl-guide">
													<span className="arrow">
														<img
															src="/images/icons/arrow-block.svg"
															alt=""
															className="transform -rotate-90"
														/>
													</span>
													Preview before launch
												</span>
											</div>
										</div>
									</div>
								</div>
							</div>
						</div>
						<div className="flex w-full justify-center sm:justify-items-start mt-4">
							<button className="site-btn border-btn gray v2" onClick={onClose}>
								I’m ready to build
							</button>
						</div>
					</div>
				</div>
			</div>
		</>
	);
}
