// src/pages/BlogCreatePage.tsx
import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Upload, Eye } from "lucide-react";
import { CardMedia } from "@mui/material";
import { toast } from "react-toastify";

import {
	useCreateBlogMutation,
	useUpdateBlogMutation,
	useGetBlogByIdQuery,
	type BlogFormData,
} from "@/store/api/blogApi";
import RichTextEditor from "@/components/ui/RichTextEditor";
import ImageUploader from "@/components/ui/ImageUploader";
import { usePermissions } from "@/hooks/usePermissions";
import { useGetPresignedS3UrlMutation } from "@/store/api/masterDataApi";

const BlogCreatePage = () => {
	const navigate = useNavigate();
	const [searchParams] = useSearchParams();
	const editId = searchParams.get("edit");
	const isEditMode = Boolean(editId);

	const [createBlog, { isLoading: isCreating, error: createError }] = useCreateBlogMutation();
	const [updateBlog, { isLoading: isUpdating, error: updateError }] = useUpdateBlogMutation();
	const {
		data: blogData,
		isLoading: isLoadingBlog,
		error: fetchError,
	} = useGetBlogByIdQuery(editId!, {
		skip: !editId,
	});
	const [originalData, setOriginalData] = useState<BlogFormData | null>(null);

	// presigned url mutation
	const [getUploadUrl] = useGetPresignedS3UrlMutation();

	const error = createError || updateError || fetchError;
	const isLoading = isCreating || isUpdating;

	// Permissions
	const { getResourcePermissions } = usePermissions();
	const blogPermissions = getResourcePermissions("admin-blog");

	const formatDate = (dateString: string) => {
		const date = new Date(dateString);
		return date.toLocaleDateString("en-US", {
			year: "numeric",
			month: "long",
			day: "numeric",
		});
	};

	const [formData, setFormData] = useState<BlogFormData>({
		title: "",
		subTitle: "",
		description: "",
		images: ["", ""],
		authorName: "",
		authorDesignation: "",
		authorImage: "",
		category: "",
		isActive: true,
		createdAt: "",
	});

	const [showPreview, setShowPreview] = useState(false);
	const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
	// states to manage upload-at-publish behaviour
	const [isUploadingImage, setIsUploadingImage] = useState(false);
	const [uploadProgress, setUploadProgress] = useState<number | null>(null);

	useEffect(() => {
		if (isEditMode && blogData?.data) {
			const blog = blogData.data;
			const loadedData: BlogFormData = {
				title: blog.title,
				subTitle: blog.subTitle,
				description: blog.description,
				images: ["", blog.images?.[0] || ""],
				authorName: blog.authorName,
				authorDesignation: blog.authorDesignation,
				authorImage: blog.authorImage || "",
				category: blog.category,
				isActive: blog.isActive ?? true,
				createdAt: blog.createdAt ?? "",
			};
			setFormData(loadedData);
			setOriginalData(loadedData); // 👈 original snapshot
		}
	}, [blogData, isEditMode]);

	// Redirect if user doesn't have permission
	useEffect(() => {
		if (isEditMode && !blogPermissions.canEdit) {
			navigate("/dashboard/blog");
		} else if (!isEditMode && !blogPermissions.canCreate) {
			navigate("/dashboard/blog");
		}
	}, [blogPermissions.canCreate, blogPermissions.canEdit, navigate, isEditMode]);

	// Single field validate (real-time)
	const validateField = (field: keyof BlogFormData, value: any) => {
		let errorMsg = "";

		if (field === "title" && !String(value).trim()) {
			errorMsg = "Title is required";
		}
		if (field === "subTitle" && !String(value).trim()) {
			errorMsg = "Sub Title is required";
		}
		if (field === "description" && (!String(value).trim() || value === "<br>" || value === "<p><br></p>")) {
			errorMsg = "Blog Content is required";
		}
		if (field === "authorName" && !String(value).trim()) {
			errorMsg = "Author name is required";
		}
		if (field === "authorDesignation" && !String(value).trim()) {
			errorMsg = "Author designation is required";
		}
		if (field === "category" && !String(value).trim()) {
			errorMsg = "Category is required";
		}

		if (field === "authorImage") {
			if (!value || !String(value).trim()) {
				setValidationErrors((prev) => ({
					...prev,
					authorImage: "Author image is required",
				}));
				return false;
			} else {
				setValidationErrors((prev) => {
					const rest = { ...prev };
					delete rest.authorImage;
					return rest;
				});
				return true;
			}
		}

		if (field === "images") {
			if (!value[1] || !String(value[1]).trim()) {
				setValidationErrors((prev) => ({ ...prev, thumbnailImage: "Thumbnail image is required" }));
				return false;
			} else {
				// Clear thumbnailImage error
				setValidationErrors((prev) => {
					const rest = { ...prev };
					delete (rest as Record<string, any>).thumbnailImage;
					return rest;
				});
				return true;
			}
		}

		setValidationErrors((prev) => ({ ...prev, [field]: errorMsg }));
		return errorMsg === "";
	};

	// Input change handler
	const handleFieldChange = (field: keyof BlogFormData, value: any) => {
		setFormData((prev) => ({ ...prev, [field]: value }));
		validateField(field, value);
	};

	// Full form validate
	const validateForm = () => {
		let valid = true;
		(Object.keys(formData) as (keyof BlogFormData)[]).forEach((field) => {
			const ok = validateField(field, formData[field]);
			if (!ok) valid = false;
		});
		return valid;
	};

	// ---------------- Upload helpers (used on Publish) ----------------
	// convert dataURL (base64) to Blob
	const dataURLToBlob = (dataurl: string): Blob => {
		const parts = dataurl.split(",");
		const meta = parts[0];
		const bstr = atob(parts[1]);
		let n = bstr.length;
		const u8arr = new Uint8Array(n);
		while (n--) u8arr[n] = bstr.charCodeAt(n);
		const mimeMatch = meta.match(/:(.*?);/);
		const mime = mimeMatch ? mimeMatch[1] : "image/jpeg";
		return new Blob([u8arr], { type: mime });
	};
	// perform PUT to presigned URL using XHR to enable progress
	const uploadBlobToS3 = async (fileNameFront: string, extension: string, blob: Blob, contentType: string) => {
		// request presigned url
		const resp = await getUploadUrl({
			filename_frontend: fileNameFront,
			extension,
		}).unwrap();

		// tolerate resp.data or resp direct
		const { presignedUrl, publicUrl } = (resp && (resp.data ?? resp)) || {};
		if (!presignedUrl || !publicUrl) throw new Error("Unable to obtain upload URL from server");

		await new Promise<void>((resolve, reject) => {
			const xhr = new XMLHttpRequest();
			xhr.open("PUT", presignedUrl, true);
			xhr.setRequestHeader("Content-Type", contentType);
			xhr.upload.onprogress = (e) => {
				if (e.lengthComputable) {
					const p = Math.round((e.loaded / e.total) * 100);
					setUploadProgress(p);
				}
			};
			xhr.onload = () => {
				if (xhr.status >= 200 && xhr.status < 300) resolve();
				else reject(new Error(`Upload failed with status ${xhr.status}`));
			};
			xhr.onerror = () => reject(new Error("Network error during upload"));
			xhr.send(blob);
		});

		return publicUrl;
	};

	// Accepts: public URL (return as-is), File (upload), dataURL (upload)
	const uploadFileIfNeeded = async (maybe: any): Promise<string> => {
		if (!maybe) throw new Error("No thumbnail provided");
		// already public URL
		if (typeof maybe === "string" && /^https?:\/\//i.test(maybe)) {
			return maybe;
		}

		let blob: Blob;
		let contentType = "image/jpeg";
		let filenameFront = `thumb-${Date.now()}`;
		let ext = "jpg";

		if (maybe instanceof File) {
			blob = maybe;
			contentType = maybe.type || contentType;
			const name = maybe.name || filenameFront;
			filenameFront = name.replace(/\.[^.]+$/, "");
			ext = (maybe.name.split(".").pop() || ext).replace(/[^a-zA-Z0-9]/g, "");
		} else if (typeof maybe === "string" && maybe.startsWith("data:")) {
			blob = dataURLToBlob(maybe);
			contentType = blob.type || contentType;
			ext = contentType.split("/")[1] || ext;
		} else {
			// unknown type
			throw new Error("Unsupported thumbnail format for upload");
		}

		return await uploadBlobToS3(filenameFront, ext, blob, contentType);
	};
	// ---------------- end upload helpers ----------------

	const isFormChanged = (a: BlogFormData, b: BlogFormData): boolean => {
		return JSON.stringify(a) !== JSON.stringify(b);
	};

	const handleSubmit = async () => {
		// validate fields
		if (!validateForm()) return;

		// 🔒 if edit mode then nothing to change
		if (isEditMode && originalData && !isFormChanged(originalData, formData)) {
			toast.error("No changes detected. Nothing to update.");
			return;
		}

		if (isUploadingImage) {
			setValidationErrors((prev) => ({ ...prev, thumbnailImage: "Please wait until image upload completes." }));
			return;
		}

		if (!formData.authorImage || !String(formData.authorImage).trim()) {
			setValidationErrors((prev) => ({
				...prev,
				authorImage: "Author image is required",
			}));
			return;
		} else {
			// clear authorImage error if exists
			setValidationErrors((prev) => {
				const rest = { ...prev };
				delete rest.authorImage;
				return rest;
			});
		}

		try {
			let authorAvatar = formData.authorImage;

			if (authorAvatar && !(typeof authorAvatar === "string" && /^https?:\/\//i.test(authorAvatar))) {
				try {
					const publicUrl = await uploadFileIfNeeded(authorAvatar);
					authorAvatar = publicUrl;
					setFormData((prev) => ({ ...prev, authorImage: publicUrl }));
				} catch (err: any) {
					setValidationErrors((prev) => ({
						...prev,
						authorImage: err?.message || "Author image upload failed",
					}));
					return;
				}
			}
			let thumbnail: any = formData.images[1];

			if (!thumbnail || !String(thumbnail).trim()) {
				setValidationErrors((prev) => ({ ...prev, thumbnailImage: "Thumbnail image is required" }));
				return;
			}

			if (!(typeof thumbnail === "string" && /^https?:\/\//i.test(thumbnail))) {
				setIsUploadingImage(true);
				setUploadProgress(0);
				try {
					const publicUrl = await uploadFileIfNeeded(thumbnail);
					thumbnail = publicUrl;
					setFormData((prev) => ({ ...prev, images: [prev.images[0], publicUrl] }));
					setValidationErrors((prev) => {
						const rest = { ...prev };
						delete (rest as Record<string, any>).thumbnailImage;
						return rest;
					});
				} catch (err: any) {
					console.error("upload failed", err);
					const msg = err?.message || "Image upload failed";
					setValidationErrors((prev) => ({ ...prev, thumbnailImage: msg }));
					setIsUploadingImage(false);
					setUploadProgress(null);
					return;
				} finally {
					setIsUploadingImage(false);
					setUploadProgress(null);
				}
			}

			// Build payload and always exclude createdAt
			// eslint-disable-next-line @typescript-eslint/no-unused-vars
			const { createdAt, ...rest } = formData;

			const blogDataToSubmit = {
				...rest,
				images: [thumbnail, thumbnail],
				authorImage: authorAvatar,
			};

			// console.log("Submitting blog payload:", blogDataToSubmit);

			if (isEditMode && editId) {
				await updateBlog({ id: editId, data: blogDataToSubmit }).unwrap();
			} else {
				await createBlog(blogDataToSubmit).unwrap();
			}

			navigate("/dashboard/blog");
		} catch (error) {
			console.error(`Error ${isEditMode ? "updating" : "creating"} blog:`, error);
		}
	};

	// helper used by ImageUploader callback
	// ImageUploader may return: public url (string) OR dataURL (string: data:) OR File
	// parent just stores whatever it returns; handleSubmit will upload if needed
	const handleImageUploaderChange = (urlOrFile: any, err?: string | null) => {
		if (err) {
			setValidationErrors((prev) => ({ ...prev, thumbnailImage: err }));
			return;
		}
		handleFieldChange("images", [formData.images[0], urlOrFile]);
		// clear error
		setValidationErrors((prev) => {
			const rest = { ...prev };
			delete (rest as Record<string, any>).thumbnailImage;
			return rest;
		});
	};

	const getBannerImage = () => formData.images[1] || "";

	const resizeAndCropImage = (file: File, targetWidth: number, targetHeight: number): Promise<File> => {
		return new Promise((resolve, reject) => {
			const img = new Image();
			const reader = new FileReader();

			reader.onload = () => {
				img.src = reader.result as string;
			};

			img.onload = () => {
				const canvas = document.createElement("canvas");
				canvas.width = targetWidth;
				canvas.height = targetHeight;

				const ctx = canvas.getContext("2d");
				if (!ctx) return reject("Canvas not supported");

				const srcRatio = img.width / img.height;
				const targetRatio = targetWidth / targetHeight;

				let drawWidth = 0;
				let drawHeight = 0;
				let offsetX = 0;
				let offsetY = 0;

				if (srcRatio > targetRatio) {
					// image is wider → crop sides
					drawHeight = targetHeight;
					drawWidth = targetHeight * srcRatio;
					offsetX = -(drawWidth - targetWidth) / 2;
				} else {
					// image is taller → crop top/bottom
					drawWidth = targetWidth;
					drawHeight = targetWidth / srcRatio;
					offsetY = -(drawHeight - targetHeight) / 2;
				}

				ctx.imageSmoothingEnabled = true;
				ctx.imageSmoothingQuality = "high";

				ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);

				canvas.toBlob(
					(blob) => {
						if (!blob) return reject("Resize failed");
						resolve(
							new File([blob], file.name, {
								type: file.type || "image/jpeg",
								lastModified: Date.now(),
							})
						);
					},
					file.type || "image/jpeg",
					0.9
				);
			};

			img.onerror = () => reject("Invalid image");
			reader.readAsDataURL(file);
		});
	};

	// --- JSX (kept same structure & UI as original, only submit logic changed) ---
	if (showPreview) {
		return (
			<>
				<div className="flex flex-wrap gap-3 items-center pb-4">
					<button
						onClick={() => setShowPreview(false)}
						className="inline-flex items-center justify-center p-1.5 cursor-pointer outline-none -mr-3"
					>
						<ArrowLeft className="w-auto h-6 mr-0.5" />
					</button>
					<h2 className="text-gray-900 dark:text-white text-[20px] md:text-[24px] leading-[26px] md:leading-[28px] font-semibold pr-4 inline-flex flex-col items-start">
						{isEditMode ? "Edit Preview" : "Preview"}
					</h2>
				</div>

				<div className="flex flex-col items-center w-[768px] max-w-full mx-auto">
					{formData.createdAt ? (
						<span className="inner-page-smtxt">Published {formatDate(formData.createdAt)}</span>
					) : (
						<span className="inner-page-smtxt text-gray-500">Draft (Not published yet)</span>
					)}
					<h2 className="inner-page-title !text-center">{formData.title || "Blog Title"}</h2>
					{formData.category && (
						<div className="flex flex-wrap justify-center mt-6 gap-2">
							<span className="c-tag">{formData.category}</span>
						</div>
					)}
				</div>

				<div className="pt-15 lg:pt-20 w-[720px] max-w-full mx-auto details-box">
					{getBannerImage() && (
						<>
							<CardMedia
								component="img"
								height={300}
								image={getBannerImage()}
								alt={formData.title}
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
							__html: formData.description,
						}}
					/>

					<div className="mt-8 pt-8 border-t-1 border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row gap-5 items-center">
						<div className="inline-flex items-center gap-3">
							<div className="w-12 h-12 bg-gradient-to-b from-[#7152E0] to-[#83B6D2] rounded-full flex items-center justify-center">
								<span className="text-white font-semibold text-sm">
									{formData.authorName.charAt(0).toUpperCase()}
								</span>
							</div>
							<div className="inline-flex flex-col">
								<span className="text-gray-900 dark:text-gray-100 text-[16px] leading-[24px] font-semibold">
									{formData.authorName || "Author Name"}
								</span>
								<span className="text-gray-600 dark:text-gray-300 text-[16px] leading-[24px]">
									Author
								</span>
							</div>
						</div>
					</div>
				</div>
			</>
		);
	}

	return (
		<>
			<div className="flex flex-wrap gap-3 items-center pb-4">
				<button
					onClick={() => navigate("/dashboard/blog")}
					className="inline-flex items-center justify-center p-1.5 cursor-pointer outline-none -mr-3"
				>
					<ArrowLeft className="w-auto h-6 mr-0.5" />
				</button>
				<h2 className="text-gray-900 dark:text-white text-[20px] md:text-[24px] leading-[26px] md:leading-[28px] font-semibold pr-4 inline-flex items-center">
					{isEditMode ? "Edit Blog" : "Create New Blog"}
				</h2>
				<div className="ml-auto flex flex-wrap items-center gap-2">
					<button
						onClick={() => setShowPreview(true)}
						className="inline-flex items-center gap-1.5 py-2 px-3 min-h-11 border-2 border-brand-600 text-brand-600 font-semibold rounded-[8px] hover:bg-[var(--brand-500)] hover:text-white transition cursor-pointer outline-none"
					>
						<Eye className="w-4 h-4 mr-2" />
						Preview
					</button>
					<button
						onClick={handleSubmit}
						disabled={isLoading || isLoadingBlog || isUploadingImage}
						className="inline-flex items-center gap-1.5 py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none disabled:opacity-60"
					>
						{isLoading || isUploadingImage ? (
							<div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
						) : (
							<Upload className="w-4 h-4 mr-2" />
						)}
						{isUploadingImage
							? "Uploading image..."
							: isLoading
								? isEditMode
									? "Updating..."
									: "Publishing..."
								: isEditMode
									? "Update"
									: "Publish"}
					</button>
				</div>
			</div>

			<div className="mt-4">
				{/* Main Content */}
				{error && (
					<div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-800 rounded-lg">
						Error {isEditMode ? "updating" : "creating"} blog. Please try again.
					</div>
				)}

				{isLoadingBlog && (
					<div className="flex items-center justify-center py-8">
						<div className="w-10 h-10 border-4 border-[var(--brand-600)] border-t-transparent rounded-full animate-spin"></div>
						<span className="ml-3 text-gray-600 dark:text-gray-300">Loading blog data...</span>
					</div>
				)}

				<div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
					{/* Main Editor */}
					<div className="lg:col-span-8">
						<div className="space-y-6">
							{/* Title */}
							<div className="wh-box">
								<div className="space-y-2">
									<label
										htmlFor="title"
										className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
									>
										Blog Title
									</label>
									<input
										id="title"
										type="text"
										placeholder="Enter an engaging title for your blog..."
										value={formData.title}
										onChange={(e) => handleFieldChange("title", e.target.value)}
										className={`w-full h-11 px-4 py-2 border rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${validationErrors.title ? "border-red-500" : "border-gray-300 dark:border-[#BABABA]"}`}
									/>
									{validationErrors.title && (
										<p className="text-red-600 text-sm">{validationErrors.title}</p>
									)}
								</div>
							</div>

							{/* Sub Title */}
							<div className="wh-box">
								<div className="space-y-2">
									<label
										htmlFor="title"
										className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
									>
										Blog Sub Title
									</label>
									<input
										id="subTitle"
										type="text"
										placeholder="Enter an engaging sub title for your blog..."
										value={formData.subTitle}
										onChange={(e) => handleFieldChange("subTitle", e.target.value)}
										className={`w-full h-11 px-4 py-2 border rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${validationErrors.title ? "border-red-500" : "border-gray-300 dark:border-[#BABABA]"}`}
									/>
									{validationErrors.subTitle && (
										<p className="text-red-600 text-sm">{validationErrors.subTitle}</p>
									)}
								</div>
							</div>

							{/* Rich Text Editor */}
							<div className="wh-box">
								<div className="p-4 border-b border-gray-200 dark:border-gray-700">
									<h3 className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[28px] md:leading-[30px] font-semibold mb-3">
										Content
									</h3>
									{validationErrors.description && (
										<p className="text-red-600 text-sm mt-1">{validationErrors.description}</p>
									)}
								</div>
								<RichTextEditor
									value={formData.description}
									onChange={(value) => handleFieldChange("description", value)}
									placeholder="Write your blog content here... Use the toolbar above to format your text."
									minHeight={400}
								/>
							</div>
						</div>
					</div>

					{/* Sidebar */}
					<div className="lg:col-span-4">
						<div className="space-y-6">
							{/* Author & Category */}
							<div className="wh-box">
								<h3 className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[28px] md:leading-[30px] font-semibold mb-3">
									{isEditMode ? "Update Blog Details" : "Blog Details"}
								</h3>
								<div className="space-y-4">
									<div>
										<label
											htmlFor="author"
											className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
										>
											Author Name
										</label>
										<input
											id="author"
											type="text"
											value={formData.authorName}
											onChange={(e) => handleFieldChange("authorName", e.target.value)}
											className={`w-full h-11 px-4 py-2 border rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${validationErrors.authorName ? "border-red-500" : "border-gray-300 dark:border-[#BABABA]"}`}
										/>
										{validationErrors.authorName && (
											<p className="text-red-600 text-sm mt-1">{validationErrors.authorName}</p>
										)}
									</div>

									{/* Author Designation */}
									<div>
										<label
											htmlFor="authorDesignation"
											className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
										>
											Author Designation
										</label>
										<input
											id="authorDesignation"
											type="text"
											value={formData.authorDesignation}
											onChange={(e) => handleFieldChange("authorDesignation", e.target.value)}
											className={`w-full h-11 px-4 py-2 border rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${validationErrors.authorDesignation ? "border-red-500" : "border-gray-300 dark:border-[#BABABA]"}`}
										/>
										{validationErrors.authorDesignation && (
											<p className="text-red-600 text-sm mt-1">
												{validationErrors.authorDesignation}
											</p>
										)}
									</div>

									{/* Author Avatar */}
									<div>
										<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
											Author Avatar
										</label>

										<div className="flex items-center gap-4">
											{/* Preview */}
											<div className="w-16 h-16 rounded-full overflow-hidden border border-gray-300">
												{formData.authorImage ? (
													<img
														src={
															typeof formData.authorImage === "string"
																? formData.authorImage
																: URL.createObjectURL(formData.authorImage)
														}
														alt="Author avatar"
														className="w-full h-full object-cover"
													/>
												) : (
													<div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
														No Image
													</div>
												)}
											</div>

											{/* Upload */}
											<ImageUploader
												label="Upload Avatar"
												value={formData.authorImage}
												onChange={(file: any, errorMsg: any) => {
													if (errorMsg) {
														setValidationErrors((prev) => ({
															...prev,
															authorImage: errorMsg,
														}));
													} else {
														setFormData((prev) => ({ ...prev, authorImage: file }));

														// ✅ ADD THIS — clear error immediately after upload
														setValidationErrors((prev) => {
															const rest = { ...prev };
															delete rest.authorImage;
															return rest;
														});
													}
												}}
												acceptedFormats={[
													"image/jpeg",
													"image/png",
													"image/webp",
													"image/svg+xml",
												]}
												maxSizeMB={2}
												autoResize
												maxWidth={200}
												maxHeight={200}
												quality={0.8}
												error={validationErrors.authorImage}
											/>
										</div>
									</div>

									<div>
										<label
											htmlFor="category"
											className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
										>
											Category
										</label>
										<input
											id="category"
											type="text"
											placeholder="Enter category (e.g., Frontend, Backend, DevOps...)"
											value={formData.category}
											onChange={(e) => handleFieldChange("category", e.target.value)}
											className={`w-full h-11 px-4 py-2 border rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${validationErrors.category ? "border-red-500" : "border-gray-300 dark:border-[#BABABA]"}`}
										/>
										{validationErrors.category && (
											<p className="text-red-600 text-sm mt-1">{validationErrors.category}</p>
										)}
									</div>

									{/* Status Toggle */}
									<div>
										<label className="flex items-center gap-3">
											<span className="text-sm font-medium text-gray-700 dark:text-gray-300">
												Status
											</span>
											<div className="relative inline-block w-12 h-6">
												<input
													type="checkbox"
													checked={formData.isActive}
													onChange={(e) =>
														setFormData({ ...formData, isActive: e.target.checked })
													}
													className="sr-only peer"
												/>
												<div
													className={`w-12 h-6 rounded-full peer transition-colors cursor-pointer ${formData.isActive ? "bg-green-500" : "bg-gray-300 dark:bg-gray-600"}`}
												></div>
												<div
													className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${formData.isActive ? "translate-x-6" : "translate-x-0"}`}
												></div>
											</div>
											<span
												className={`text-sm ${formData.isActive ? "text-green-600 dark:text-green-400" : "text-gray-600 dark:text-gray-400"}`}
											>
												{formData.isActive ? "Active" : "Inactive"}
											</span>
										</label>
										<p className="text-xs text-gray-500 dark:text-gray-300 mt-1">
											{formData.isActive
												? "Blog is visible to users"
												: "Blog is hidden from users"}
										</p>
									</div>
								</div>
							</div>

							{/* Images */}
							<div className="wh-box">
								<h3 className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[28px] md:leading-[30px] font-semibold mb-3">
									Images
								</h3>
								<div className="space-y-4">
									<ImageUploader
										label="Thumbnail Image *"
										value={formData.images[1]}
										onChange={async (file: any, errorMsg: any) => {
											if (errorMsg) {
												setValidationErrors((prev) => ({ ...prev, thumbnailImage: errorMsg }));
												return;
											}

											if (file instanceof File) {
												try {
													const processed = await resizeAndCropImage(file, 608, 405);
													handleImageUploaderChange(processed, null);
												} catch {
													handleImageUploaderChange(file, null); // fallback
												}
											} else {
												handleImageUploaderChange(file, null);
											}
										}}
										helperText="Auto cropped to 608 × 405"
										maxSizeMB={20}
										acceptedFormats={[
											"image/jpeg",
											"image/jpg",
											"image/png",
											"image/webp",
											"image/svg+xml",
										]}
										autoResize={true}
										maxWidth={400}
										maxHeight={300}
										quality={0.8}
										error={validationErrors.thumbnailImage}
									/>

									{/* upload progress / local-info */}
									{(isUploadingImage || uploadProgress !== null) && (
										<div className="text-sm">Uploading: {uploadProgress ?? 0}%</div>
									)}
									{formData.images[1] &&
										!(
											typeof formData.images[1] === "string" &&
											/^https?:\/\//i.test(formData.images[1])
										) && (
											<div className="text-sm text-yellow-600">
												Thumbnail present locally — will upload on Publish
											</div>
										)}
									{formData.images[1] &&
										typeof formData.images[1] === "string" &&
										/^https?:\/\//i.test(formData.images[1]) && (
											<div className="text-sm text-green-600">Thumbnail set</div>
										)}
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</>
	);
};

export default BlogCreatePage;
