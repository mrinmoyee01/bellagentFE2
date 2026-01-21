import { Dialog, DialogTitle, DialogContent, IconButton } from "@mui/material";
import { Plus } from "lucide-react";
import { useState, type FC } from "react";

// URL Validation
const isValidUrl = (url: string) => {
	if (!url.trim()) return false;
	try {
		new URL(url.trim());
		return true;
	} catch {
		return false;
	}
};

interface ManualRow {
	[key: string]: any;
	_editing?: boolean;
	_backup?: Record<string, string>;
	_errors?: Record<string, string>;
}

interface ModalProps {
	open: boolean;
	onClose: () => void;
	onSubmit: (rows: ManualRow[]) => void;
}

export const MannualEntryModal: FC<ModalProps> = ({ open, onClose, onSubmit }) => {
	// ⬇️ Dynamic Header State
	const [headers, setHeaders] = useState<string[]>(["company_name", "link"]);

	// ⬇️ Empty Row তৈরি
	const createEmptyRow = () => {
		const obj: ManualRow = { _editing: true, _backup: {}, _errors: {} };
		headers.forEach((h) => (obj[h] = ""));
		return obj;
	};

	const [rows, setRows] = useState<ManualRow[]>([createEmptyRow()]);

	// ---------------------------
	// HEADER CONTROL SECTION
	// ---------------------------

	// Header Add
	const addHeader = () => {
		const newKey = `column_${headers.length + 1}`;
		const updatedHeaders = [...headers, newKey];

		// প্রত্যেক row তে নতুন column add করতে হবে
		const updatedRows = rows.map((r) => ({
			...r,
			[newKey]: "",
		}));

		setHeaders(updatedHeaders);
		setRows(updatedRows);
	};

	// Header Rename
	const renameHeader = (index: number, newName: string) => {
		const oldName = headers[index];
		const updatedHeaders = [...headers];
		updatedHeaders[index] = newName;

		const updatedRows = rows.map((row) => {
			const newRow = { ...row };
			newRow[newName] = newRow[oldName];
			delete newRow[oldName];
			return newRow;
		});

		setHeaders(updatedHeaders);
		setRows(updatedRows);
	};

	// Header Delete
	const deleteHeader = (index: number) => {
		if (headers.length <= 1) return;

		const key = headers[index];
		const updatedHeaders = headers.filter((_, i) => i !== index);

		const updatedRows = rows.map((row) => {
			const newRow = { ...row };
			delete newRow[key];
			return newRow;
		});

		setHeaders(updatedHeaders);
		setRows(updatedRows);
	};

	// ---------------------------
	// ROW ACTIONS
	// ---------------------------

	const addNewRow = () => {
		setRows([...rows, createEmptyRow()]);
	};

	const deleteRow = (index: number) => {
		const updated = rows.filter((_, i) => i !== index);
		setRows(updated.length ? updated : [createEmptyRow()]);
	};

	const toggleEdit = (index: number, edit: boolean) => {
		const updated = [...rows];
		if (edit) {
			updated[index]._backup = {};
			headers.forEach((h) => {
				updated[index]._backup![h] = updated[index][h];
			});
		}
		updated[index]._editing = edit;
		setRows(updated);
	};

	const cancelEdit = (index: number) => {
		const updated = [...rows];
		headers.forEach((h) => {
			updated[index][h] = updated[index]._backup?.[h] || "";
		});
		updated[index]._errors = {};
		updated[index]._editing = false;
		setRows(updated);
	};

	const updateField = (rowIndex: number, field: string, value: string) => {
		const updated = [...rows];
		updated[rowIndex][field] = value;
		setRows(updated);
	};

	const handleSaveEdit = (index: number) => {
		const updated = [...rows];
		const row = updated[index];
		row._errors = {};

		// প্রতিটি header ভিত্তিক validation
		headers.forEach((col) => {
			const value = row[col]?.trim();

			if (!value) {
				row._errors![col] = "This field is required";
			} else if (col.toLowerCase().includes("url") || col === "link") {
				if (!isValidUrl(value)) {
					row._errors![col] = "Enter a valid URL";
				}
			}
		});

		if (Object.keys(row._errors).length > 0) {
			setRows(updated);
			return;
		}

		row._editing = false;
		setRows(updated);
	};

	// Global Save Disable Logic
	const isSaveDisabled = rows.some((r) => r._editing || Object.keys(r._errors || {}).length > 0);

	// Final Save
	const saveAll = () => {
		const cleaned = rows.map((row) => {
			const obj: any = {};
			headers.forEach((h) => (obj[h] = row[h]));
			return obj;
		});

		onSubmit(cleaned);
		onClose();
	};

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
			<DialogTitle className="flex flex-wrap items-center gap-4 justify-between">
				Manual Entry
				<button onClick={addNewRow} className="site-btn">
					<Plus size={18} /> Add Row
				</button>
			</DialogTitle>

			<DialogContent>
				{/* HEADER BUILDER UI */}
				<div className="mb-8">
					<h3 className="font-semibold mb-3">Table Headers</h3>
					<div className="overflow-auto site-table-c">
						<table className="site-table">
							<tbody>
								<tr>
									{headers.map((h, i) => (
										<td key={i} className="!border-t-0">
											<div className="w-full relative pr-9">
												<input
													type="text"
													value={h}
													onChange={(e) => renameHeader(i, e.target.value)}
													className="field !px-2 min-w-30"
												/>

												{headers.length > 1 && (
													<button
														onClick={() => deleteHeader(i)}
														className="icon-btn absolute top-1.5 right-1"
													>
														<img src="/images/icons/delete-icon-3.svg" alt="" />
													</button>
												)}
											</div>
										</td>
									))}
									<td className="!border-t-0">
										<button onClick={addHeader} className="site-btn sm">
											Add
										</button>
									</td>
								</tr>
							</tbody>
						</table>
					</div>
				</div>

				{/* TABLE */}

				<div className="overflow-auto site-table-c">
					<table className="site-table">
						<thead>
							{/* <tr>
								{headers.map((h, i) => (
									<th key={i}>
										<input
											type="text"
											value={h}
											onChange={(e) => renameHeader(i, e.target.value)}
											className="border px-2 py-1 rounded w-60"
										/>

										{headers.length > 1 && (
											<IconButton onClick={() => deleteHeader(i)} className="icon-btn">
												<img src="/images/icons/cross-icon-2.svg" alt="" className="filter brightness-0 invert"/>
											</IconButton>
										)}
									</th>
								))}
								<th>Action</th>
							</tr> */}

							<tr>
								{headers.map((h, i) => (
									<th key={i}>{h}</th>
								))}
								<th>Action</th>
							</tr>
						</thead>

						<tbody>
							{rows.map((row, rowIndex) => (
								<tr key={rowIndex}>
									{headers.map((col, colIndex) => (
										<td key={colIndex} className="text-center">
											{row._editing ? (
												<>
													<input
														value={row[col]}
														onChange={(e) => updateField(rowIndex, col, e.target.value)}
														className="field !px-2 min-w-30"
													/>
													{row._errors?.[col] && (
														<p className="text-xs text-red-500 mt-1 text-left">
															{row._errors[col]}
														</p>
													)}
												</>
											) : (
												row[col] || "-"
											)}
										</td>
									))}

									<td>
										{row._editing ? (
											<div className="flex gap-3 w-full justify-center">
												<IconButton
													onClick={() => handleSaveEdit(rowIndex)}
													className="icon-btn update"
												>
													<img src="/images/icons/check-circle.svg" alt="" />
												</IconButton>

												<IconButton
													onClick={() => cancelEdit(rowIndex)}
													className="icon-btn update"
												>
													<img src="/images/icons/cross-circle.svg" alt="" />
												</IconButton>
											</div>
										) : (
											<div className="flex gap-3 w-full justify-center">
												<IconButton
													onClick={() => toggleEdit(rowIndex, true)}
													className="icon-btn"
												>
													<img src="/images/icons/edit-icon-3.svg" alt="" />
												</IconButton>
												<IconButton onClick={() => deleteRow(rowIndex)} className="icon-btn">
													<img src="/images/icons/delete-icon-3.svg" alt="" />
												</IconButton>
											</div>
										)}
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>

				{/* SAVE BUTTON */}
				<div className="flex flex-wrap gap-4 items-center justify-center sm:justify-end mt-4">
					<button className="site-btn border-btn gray v2 md" onClick={onClose}>
						Cancel
					</button>
					<button
						onClick={saveAll}
						disabled={isSaveDisabled}
						className={`site-btn md 
                        ${isSaveDisabled ? "disabled" : ""}`}
					>
						Save
					</button>
				</div>
			</DialogContent>
		</Dialog>
	);
};
