import React, { useEffect } from "react";
import {
	Dialog,
	DialogTitle,
	DialogContent,
	DialogActions,
	TextField,
	FormControl,
	Select,
	MenuItem,
	FormHelperText,
} from "@mui/material";
import { X } from "lucide-react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, Controller, FormProvider } from "react-hook-form";

import type { CreateSubUserRequest, UpdateSubUserRequest, SubUserRow } from "@/types/userDataTypes";

type RoleSlim = { id: string; name: string; slug?: string };

interface Props {
	open: boolean;
	onClose: () => void;
	initial?: SubUserRow | null;
	roles: RoleSlim[];
	loading?: boolean;
	onSave: (
		payload: (CreateSubUserRequest & { id?: string }) | (UpdateSubUserRequest & { id?: string })
	) => void | Promise<void>;
}

// Validation Schema
const subUserSchema = z.object({
	fullName: z.string().min(1, "Full name is required"),
	email: z.string().email("Invalid email address"),
	roleId: z.string().optional(),
});

type SubUserFormValues = z.infer<typeof subUserSchema>;

const CreateOrUpdateSubUserModal: React.FC<Props> = ({ open, onClose, initial, roles, loading, onSave }) => {
	const isEdit = Boolean(initial?.profileId);

	const methods = useForm<SubUserFormValues>({
		resolver: zodResolver(subUserSchema),
		defaultValues: {
			fullName: "",
			email: "",
			roleId: "",
		},
	});

	const {
		control,
		handleSubmit,
		reset,
		formState: { isValid, errors },
	} = methods;

	useEffect(() => {
		if (open) {
			if (initial) {
				reset({
					fullName: initial.user?.fullName || "",
					email: initial.user?.email || "",
					roleId: initial.role?.id || "",
				});
			} else {
				reset({
					fullName: "",
					email: "",
					roleId: "",
				});
			}
		}
	}, [open, initial, reset]);

	const onSubmit = async (data: SubUserFormValues) => {
		if (isEdit && initial) {
			const payload: UpdateSubUserRequest & { id: string } = {
				id: initial.profileId,
				fullName: data.fullName,
				email: data.email,
				roleId: data.roleId || undefined,
			};
			await onSave(payload);
			onClose();
			return;
		}

		const payload: CreateSubUserRequest = {
			fullName: data.fullName,
			email: data.email,
			roleId: data.roleId || undefined,
		};
		await onSave(payload);
		onClose();
	};

	return (
		<Dialog
			open={open}
			onClose={onClose}
			fullWidth
			PaperProps={{
				sx: {
					width: "100%",
					maxWidth: "560px",
					borderRadius: "10px",
				},
			}}
		>
			<DialogTitle className="flex items-center justify-between">
				{isEdit ? "Update Team Member" : "Invite Team Member"}
				<button
					onClick={onClose}
					className="w-8 h-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center transition-colors cursor-pointer"
				>
					<X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
				</button>
			</DialogTitle>
			<FormProvider {...methods}>
				<form onSubmit={handleSubmit(onSubmit)}>
					<DialogContent dividers>
						<div className="grid grid-cols-1 gap-4 py-1">
							<div>
								<label htmlFor="fullName" className="field-label required">
									Full name
								</label>
								<Controller
									name="fullName"
									control={control}
									render={({ field }) => (
										<TextField
											{...field}
											placeholder="Full name"
											fullWidth
											className="field"
											error={!!errors.fullName}
											helperText={errors.fullName?.message}
										/>
									)}
								/>
							</div>
							<div>
								<label htmlFor="email" className="field-label required">
									Company Email
								</label>
								<Controller
									name="email"
									control={control}
									render={({ field }) => (
										<TextField
											{...field}
											placeholder="Email"
											fullWidth
											className="field"
											// disabled={isEdit}
											error={!!errors.email}
											helperText={errors.email?.message}
										/>
									)}
								/>
							</div>

							{/* Removed Password and Phone fields */}

							<div>
								<label htmlFor="role-label" className="field-label">
									Role (Optional)
								</label>
								<FormControl fullWidth error={!!errors.roleId}>
									<Controller
										name="roleId"
										control={control}
										render={({ field }) => (
											<Select
												{...field}
												labelId="role-label"
												displayEmpty
												className="field"
												value={field.value || ""}
											>
												<MenuItem value="">
													<em>None</em>
												</MenuItem>
												{roles.map((r) => (
													<MenuItem key={r.id} value={r.id}>
														{r.name}
													</MenuItem>
												))}
											</Select>
										)}
									/>
									{errors.roleId && <FormHelperText>{errors.roleId.message}</FormHelperText>}
								</FormControl>
							</div>
						</div>
					</DialogContent>
					<DialogActions className="!px-6 !py-3">
						<div className="flex flex-wrap gap-3 justify-end items-center w-full">
							<button
								type="button"
								className="site-btn border-btn gray v2"
								onClick={onClose}
								disabled={!!loading}
							>
								Cancel
							</button>
							<button type="submit" className="site-btn" disabled={!isValid || !!loading}>
								{loading ? "Saving…" : "Save"}
							</button>
						</div>
					</DialogActions>
				</form>
			</FormProvider>
		</Dialog>
	);
};

export default CreateOrUpdateSubUserModal;
