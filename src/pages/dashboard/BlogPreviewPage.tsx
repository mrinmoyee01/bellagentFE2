// import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Box, Typography, Card, CardMedia, Chip, Alert, CircularProgress } from "@mui/material";

import { useGetBlogByIdQuery } from "@/store/api/blogApi";

const BlogPreviewPage = () => {
	const navigate = useNavigate();
	const { id } = useParams<{ id: string }>();

	const {
		data: blogResponse,
		isLoading,
		error,
	} = useGetBlogByIdQuery(id!, {
		skip: !id,
	});

	const blog = blogResponse?.data;

	const formatDate = (dateString: string) => {
		const date = new Date(dateString);
		return date.toLocaleDateString("en-US", {
			year: "numeric",
			month: "long",
			day: "numeric",
		});
	};

	const getBannerImage = (images: string[]) => images[0] || "";

	if (isLoading) {
		return (
			<div className="min-h-screen bg-[var(--background)] dark:bg-[var(--background-dark)]">
				<div className="flex items-center justify-center py-20">
					<CircularProgress size={40} sx={{ color: "var(--brand-600)" }} />
					<Typography sx={{ ml: 2, color: "var(--gray-600)" }}>Loading blog preview...</Typography>
				</div>
			</div>
		);
	}

	if (error || !blog) {
		return (
			<div className="min-h-screen bg-[var(--background)] dark:bg-[var(--background-dark)]">
				<div className="max-w-4xl mx-auto px-6 py-8">
					<Alert
						severity="error"
						sx={{
							backgroundColor: "rgba(239, 68, 68, 0.1)",
							color: "#DC2626",
							border: "1px solid rgba(239, 68, 68, 0.2)",
							borderRadius: "8px",
						}}
					>
						Error loading blog. Please try again.
					</Alert>
				</div>
			</div>
		);
	}

	return (
		<>
			<div className="flex flex-wrap gap-3 items-center pb-4">
				<button
					onClick={() => navigate("/dashboard/blog")}
					className="inline-flex items-center justify-center p-1.5 cursor-pointer outline-none -mr-3"
					// className="inline-flex items-center justify-center p-1.5 cursor-pointer outline-none"
				>
					<ArrowLeft className="w-auto h-6 mr-0.5" />
				</button>
				<h2 className="text-gray-900 dark:text-white text-[20px] md:text-[24px] leading-[26px] md:leading-[28px] font-semibold pr-4 inline-flex flex-col items-start">
					Blog Preview
				</h2>
			</div>

			<div className="flex flex-col items-center w-[768px] max-w-full mx-auto">
				<span className="inner-page-smtxt">Published {formatDate(blog.createdAt)}</span>
				<h2 className="inner-page-title !text-center">{blog.title}</h2>
				<div className="flex flex-wrap justify-center mt-6 gap-2">
					<span className="c-tag">{blog.category}</span>
				</div>
			</div>
			<div className="pt-15 lg:pt-20 w-[720px] max-w-full mx-auto details-box">
				{getBannerImage(blog.images) && (
					<>
						<CardMedia
							component="img"
							height={300}
							image={getBannerImage(blog.images)}
							alt={blog.title}
							sx={{
								borderRadius: "12px 12px 0 0",
							}}
							onError={(e) => {
								const target = e.target as HTMLImageElement;
								target.src = "/images/placeholder-blog.jpg";
							}}
						/>
						<div className="link-text mb-8">
							<img src="/images/icons/link-icon-gray.svg" alt="" className="absolute top-0 left-0" />
							Featured image
						</div>
					</>
				)}

				<div
					className="prose prose-lg dark:prose-invert max-w-none"
					dangerouslySetInnerHTML={{
						__html: blog.description,
					}}
				/>

				<div className="mt-8 pt-8 border-t-1 border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row gap-5 items-center">
					<div className="inline-flex items-center gap-3">
						<div className="w-12 h-12 bg-gradient-to-b from-[#7152E0] to-[#83B6D2] rounded-full flex items-center justify-center">
							<span className="text-white font-semibold text-sm">
								{blog.authorName.charAt(0).toUpperCase()}
							</span>
						</div>
						<div className="inline-flex flex-col">
							<span className="text-gray-900 dark:text-gray-100 text-[16px] leading-[24px] font-semibold">
								{blog.authorName}
							</span>
							<span className="text-gray-600 dark:text-gray-300 text-[16px] leading-[24px]">Author</span>
						</div>
					</div>
				</div>
			</div>
		</>
	);
};

export default BlogPreviewPage;
