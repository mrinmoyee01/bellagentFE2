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
		<span className="flex flex-col items-start">
			{fallbackNode ? (
				<span className="inline-block">{fallbackNode}</span>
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
				className="inline-flex items-start max-w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 shadow-sm rounded-md p-3 mt-3 first:mt-0 !no-underline transition-all duration-300 hover:shadow-md"
			>
				{image && (
					<img
						src={image}
						alt={title}
						className="block w-25 h-auto rounded-md border border-gray-200 dark:border-gray-700"
					/>
				)}
				<span className="flex flex-col justify-center w-full max-w-[calc(100%-100px)] pl-4">
					<span className="text-gray-900 dark:text-white text-md font-semibold">{title}</span>
					{description && (
						<span className="text-sm leading-[16px] text-gray-600 dark:text-gray-300">{description}</span>
					)}
					<span className="mt-1.5 text-sm leading-[16px]">{hostname}</span>
				</span>
			</a>
		</span>
	);
};
