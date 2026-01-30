import React from "react";
import { Box, Paper, Typography, Button, Stack } from "@mui/material";
import { Refresh as RefreshIcon, Home as HomeIcon, Replay as ReplayIcon } from "@mui/icons-material";

import { useTheme } from "@/hooks/useTheme";

interface GlobalErrorProps {
	error: unknown;
	reset?: () => void;
	className?: string;
}

export const GlobalError: React.FC<GlobalErrorProps> = ({ error, reset, className }) => {
	const { isDark } = useTheme();

	const isChunkLoadError = (error: unknown): boolean => {
		if (!error) return false;
		const msg = (error instanceof Error ? error.message : String(error)).toLowerCase();
		return (
			msg.includes("loading chunk") ||
			msg.includes("dynamically imported module") ||
			msg.includes("importing a module")
		);
	};

	const isChunkError = isChunkLoadError(error);

	const handleRefresh = () => {
		// Hard reload to clear cache and get fresh assets
		window.location.reload();
	};

	const handleReset = () => {
		if (reset) {
			reset();
		} else {
			handleRefresh();
		}
	};

	return (
		<Box
			className={className}
			sx={{
				display: "flex",
				flexDirection: "column",
				alignItems: "center",
				justifyContent: "center",
				minHeight: "60vh",
				p: 3,
				textAlign: "center",
			}}
			role="alert"
			aria-live="assertive"
		>
			<Paper
				elevation={0}
				variant="outlined"
				sx={{
					maxWidth: 480,
					width: "100%",
					p: 4,
					borderRadius: 4,

					borderColor: isDark ? "grey.800" : "grey.200",
					bgcolor: isDark ? "grey.900" : "background.paper",
				}}
			>
				{isChunkError ? (
					<>
						<Typography
							variant="h5"
							component="h2"
							gutterBottom
							fontWeight="bold"
							sx={{ color: isDark ? "common.white" : "text.primary" }}
						>
							Update Available
						</Typography>
						<Typography variant="body1" sx={{ mb: 3, color: isDark ? "grey.300" : "text.secondary" }}>
							We've updated the application to improve your experience. Please refresh the page to get the
							latest version.
						</Typography>
						<Button
							fullWidth
							variant="contained"
							size="large"
							onClick={handleRefresh}
							startIcon={<RefreshIcon />}
							sx={{
								borderRadius: 3,
								textTransform: "none",
								fontWeight: "medium",
								py: 1.5,
							}}
						>
							Refresh Now
						</Button>
					</>
				) : (
					<>
						<Typography
							variant="h5"
							component="h2"
							gutterBottom
							fontWeight="bold"
							sx={{ color: isDark ? "common.white" : "text.primary" }}
						>
							Something went wrong
						</Typography>
						<Box
							sx={{
								fontFamily: "monospace",
								fontSize: "0.875rem",
								bgcolor: isDark ? "grey.900" : "grey.50",
								p: 2,
								borderRadius: 2,
								mb: 3,
								textAlign: "left",
								wordBreak: "break-word",
								color: isDark ? "grey.300" : "text.secondary",
							}}
						>
							{error instanceof Error ? error.message : "An unexpected error occurred"}
						</Box>
						<Stack direction="row" spacing={2}>
							<Button
								fullWidth
								variant="outlined"
								size="large"
								onClick={() => (window.location.href = window.location.origin)}
								startIcon={<HomeIcon />}
								sx={{
									borderRadius: 3,
									textTransform: "none",
									fontWeight: "medium",
									borderColor: isDark ? "grey.700" : "grey.300",
									color: isDark ? "common.white" : "text.primary",
									"&:hover": {
										borderColor: isDark ? "grey.600" : "grey.400",
										bgcolor: isDark ? "action.hover" : "grey.50",
									},
								}}
							>
								Go Home
							</Button>
							<Button
								fullWidth
								variant="contained"
								size="large"
								onClick={handleReset}
								startIcon={<ReplayIcon />}
								sx={{
									borderRadius: 3,
									textTransform: "none",
									fontWeight: "medium",
									py: 1.5,
								}}
							>
								Try Again
							</Button>
						</Stack>
					</>
				)}
			</Paper>
		</Box>
	);
};
