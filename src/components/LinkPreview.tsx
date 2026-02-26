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

export const LinkPreview: React.FC<LinkPreviewProps> = ({ url, fallbackNode }) => {
	const [data, setData] = useState<MicrolinkData | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(false);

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
				const result = await response.json();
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
			<a href={url} target="_blank" rel="noopener noreferrer" className="text-[var(--brand-600)] hover:underline">
				{url}
			</a>
		);
	}

	if (loading) {
		return (
			<Card
				sx={{
					display: "flex",
					flexDirection: "row",
					maxWidth: 450,
					height: 100,
					my: 1,
					textDecoration: "none",
					boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
					borderRadius: 2,
					border: "1px solid var(--gray-200)",
				}}
			>
				<Skeleton variant="rectangular" width={100} height="100%" />
				<CardContent sx={{ flex: 1, p: 1.5, display: "flex", flexDirection: "column", gap: 0.5 }}>
					<Skeleton variant="text" width="80%" height={24} />
					<Skeleton variant="text" width="100%" height={20} />
					<Skeleton variant="text" width="40%" height={16} sx={{ mt: "auto" }} />
				</CardContent>
			</Card>
		);
	}

	// Safe to use data here
	const title = data?.title || url;
	const description = data?.description || "";
	const image = data?.image?.url || data?.logo?.url;
	const hostname = data?.publisher || new URL(url).hostname;

	return (
		<a href={url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
			<Card
				sx={{
					display: "flex",
					flexDirection: "row",
					maxWidth: 450,
					height: 100,
					my: 1,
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
			>
				{image && (
					<CardMedia
						component="img"
						sx={{ width: 100, objectFit: "cover", flexShrink: 0, borderRight: "1px solid var(--gray-100)" }}
						image={image}
						alt={title}
					/>
				)}
				<CardContent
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
					<Box>
						<Typography
							variant="body2"
							component="div"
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
						>
							{title}
						</Typography>
						{description && (
							<Typography
								variant="caption"
								color="text.secondary"
								sx={{
									display: "-webkit-box",
									overflow: "hidden",
									WebkitBoxOrient: "vertical",
									WebkitLineClamp: 2,
									lineHeight: 1.2,
								}}
							>
								{description}
							</Typography>
						)}
					</Box>
					<Typography
						variant="caption"
						sx={{
							color: "var(--gray-500)",
							mt: 0.5,
							display: "-webkit-box",
							overflow: "hidden",
							WebkitBoxOrient: "vertical",
							WebkitLineClamp: 1,
							textTransform: "lowercase",
						}}
					>
						{hostname}
					</Typography>
				</CardContent>
			</Card>
		</a>
	);
};
