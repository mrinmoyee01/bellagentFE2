import React, { useEffect, useState } from "react";
import { Card, CardContent, CardMedia, Typography, Skeleton, Box } from "@mui/material";

interface LinkPreviewProps {
	url: string;
	fallbackNode?: React.ReactNode;
}

interface MicrolinkData {
	title?: string;
	description?: string;
	image?: { url: string };
	logo?: { url: string };
	publisher?: string;
}

interface MicrolinkResponse {
	status: string;
	data?: MicrolinkData;
}

export const LinkPreview: React.FC<LinkPreviewProps> = ({ url, fallbackNode }) => {
	const [data, setData] = useState<MicrolinkData | null>(null);
	const [loading, setLoading] = useState<boolean>(true);
	const [error, setError] = useState<boolean>(false);

	useEffect(() => {
		const fetchMetadata = async () => {
			if (!url) {
				setError(true);
				setLoading(false);
				return;
			}
			try {
				const response = await fetch(`https://api.microlink.io?url=${encodeURIComponent(url)}`);
				if (!response.ok) {
					throw new Error("Failed to fetch metadata");
				}
				const result: MicrolinkResponse = await response.json();
				if (result.status === "success" && result.data) {
					setData(result.data);
				} else {
					setError(true);
				}
			} catch (err) {
				console.error("Link preview error:", err);
				setError(true);
			} finally {
				setLoading(false);
			}
		};

		fetchMetadata();
	}, [url]);

	// Always fallback gracefully if there's an error fetching the preview
	if (error || (!loading && !data)) {
		return fallbackNode ? (
			<>{fallbackNode}</>
		) : (
			<a
				href={url}
				target="_blank"
				rel="noopener noreferrer"
				className="text-[var(--brand-600)] dark:text-[var(--brand-400)] hover:underline"
			>
				{url}
			</a>
		);
	}

	if (loading) {
		return (
			<Box component="span" sx={{ mt: 1, display: "block" }}>
				{fallbackNode ? (
					<Box component="span" sx={{ mb: 1, display: "block" }}>
						{fallbackNode}
					</Box>
				) : (
					<a
						href={url}
						target="_blank"
						rel="noopener noreferrer"
						className="text-[var(--brand-600)] dark:text-[var(--brand-400)] hover:underline block mb-2"
					>
						{url}
					</a>
				)}
				<Card
					component="span"
					sx={{
						display: "flex",
						flexDirection: "row",
						maxWidth: 450,
						height: 100,
						textDecoration: "none",
						boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
						borderRadius: 2,
						border: "1px solid var(--gray-200)",
						borderColor: "var(--gray-200)",
					}}
					className="dark:border-gray-700 dark:bg-gray-800"
				>
					<Skeleton
						variant="rectangular"
						component="span"
						width={100}
						height="100%"
						sx={{ bgcolor: "var(--gray-200)" }}
						className="dark:bg-gray-700"
					/>
					<CardContent
						component="span"
						sx={{ flex: 1, p: 1.5, display: "flex", flexDirection: "column", gap: 0.5 }}
					>
						<Skeleton
							variant="text"
							component="span"
							width="80%"
							height={24}
							sx={{ bgcolor: "var(--gray-200)" }}
							className="dark:bg-gray-700"
						/>
						<Skeleton
							variant="text"
							component="span"
							width="100%"
							height={20}
							sx={{ bgcolor: "var(--gray-200)" }}
							className="dark:bg-gray-700"
						/>
						<Skeleton
							variant="text"
							component="span"
							width="40%"
							height={16}
							sx={{ mt: "auto", bgcolor: "var(--gray-200)" }}
							className="dark:bg-gray-700"
						/>
					</CardContent>
				</Card>
			</Box>
		);
	}

	// Safe to use data here
	const title = data?.title || url;
	const description = data?.description || "";
	const image = data?.image?.url || data?.logo?.url;
	const hostname = data?.publisher || new URL(url).hostname;

	return (
		<Box component="span" sx={{ mt: 1, display: "block" }}>
			{fallbackNode ? (
				<Box component="span" sx={{ mb: 1, display: "block" }}>
					{fallbackNode}
				</Box>
			) : (
				<a
					href={url}
					target="_blank"
					rel="noopener noreferrer"
					className="text-[var(--brand-600)] dark:text-[var(--brand-400)] hover:underline block mb-2"
				>
					{url}
				</a>
			)}
			<a
				href={url}
				target="_blank"
				rel="noopener noreferrer"
				style={{ textDecoration: "none", display: "inline-block" }}
			>
				<Card
					component="span"
					sx={{
						display: "flex",
						flexDirection: "row",
						maxWidth: 450,
						height: 100,
						cursor: "pointer",
						transition: "transform 0.15s ease-in-out, box-shadow 0.15s ease-in-out",
						"&:hover": {
							transform: "translateY(-2px)",
							boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
						},
						boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
						borderRadius: 2,
						border: "1px solid var(--gray-200)",
						overflow: "hidden",
						backgroundColor: "var(--background)",
					}}
					className="dark:border-gray-700 dark:bg-gray-800 dark:hover:shadow-[0_4px_12px_rgba(0,0,0,0.4)]"
				>
					{image && (
						<CardMedia
							component="img"
							sx={{
								width: 100,
								objectFit: "cover",
								flexShrink: 0,
								borderRight: "1px solid var(--gray-100)",
							}}
							className="dark:border-gray-700"
							image={image}
							alt={title}
						/>
					)}
					<CardContent
						component="span"
						sx={{
							flex: 1,
							p: 1.5,
							"&:last-child": { pb: 1.5 },
							display: "flex",
							flexDirection: "column",
							justifyContent: "space-between",
							overflow: "hidden",
						}}
					>
						<Box component="span">
							<Typography
								variant="body2"
								component="span"
								sx={{
									fontWeight: 600,
									color: "var(--gray-900)",
									display: "-webkit-box",
									overflow: "hidden",
									WebkitBoxOrient: "vertical",
									WebkitLineClamp: 1,
									lineHeight: 1.2,
									mb: 0.5,
								}}
								className="dark:text-gray-100"
							>
								{title}
							</Typography>
							{description && (
								<Typography
									variant="caption"
									component="span"
									sx={{
										display: "-webkit-box",
										overflow: "hidden",
										WebkitBoxOrient: "vertical",
										WebkitLineClamp: 2,
										lineHeight: 1.2,
										color: "text.secondary",
									}}
									className="dark:text-gray-400"
								>
									{description}
								</Typography>
							)}
						</Box>
						<Typography
							variant="caption"
							component="span"
							sx={{
								color: "var(--gray-500)",
								mt: 0.5,
								display: "-webkit-box",
								overflow: "hidden",
								WebkitBoxOrient: "vertical",
								WebkitLineClamp: 1,
								textTransform: "lowercase",
							}}
							className="dark:text-gray-500"
						>
							{hostname}
						</Typography>
					</CardContent>
				</Card>
			</a>
		</Box>
	);
};
