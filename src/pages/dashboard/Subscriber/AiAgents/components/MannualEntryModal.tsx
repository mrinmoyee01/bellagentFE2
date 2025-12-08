import { Dialog, DialogTitle, DialogContent, IconButton } from "@mui/material";
import { Plus, Trash2, Pencil, Check, X } from "lucide-react";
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
			<DialogTitle className="!text-center">Manual Entry</DialogTitle>

			<DialogContent>
				<div className="flex flex-wrap justify-end mb-4">
					<button onClick={addNewRow} className="site-btn md">
						<Plus size={18} /> Add Row
					</button>
				</div>
				{/* HEADER BUILDER UI */}
				<div className="mb-5 p-4 border rounded bg-gray-50">
					<h3 className="font-semibold mb-3">Table Headers</h3>

					{headers.map((h, i) => (
						<div key={i} className="flex items-center gap-3 mb-2">
							<input
								type="text"
								value={h}
								onChange={(e) => renameHeader(i, e.target.value)}
								className="border px-2 py-1 rounded w-60"
							/>

							{headers.length > 1 && (
								<button onClick={() => deleteHeader(i)} className="text-red-500">
									Delete
								</button>
							)}
						</div>
					))}

					<button onClick={addHeader} className="mt-2 px-3 py-1 bg-brand-600 text-white rounded">
						+ Add Header
					</button>
				</div>

				{/* TABLE */}
				{/* <div className="overflow-x-auto border rounded">
					<table className="min-w-full text-sm">
						<thead>
							<tr className="bg-gray-100">
								{headers.map((h, i) => (
									<th key={i} className="px-3 py-2 border text-left font-semibold">
										{h}
									</th>
								))}
								<th className="px-3 py-2 border text-center font-semibold">Action</th>
							</tr>
						</thead>

						<tbody>
							{rows.map((row, rowIndex) => (
								<tr key={rowIndex} className="border-b">
									{headers.map((col, colIndex) => (
										<td key={colIndex} className="px-3 py-2">
											{row._editing ? (
												<>
													<input
														value={row[col]}
														onChange={(e) => updateField(rowIndex, col, e.target.value)}
														className="border px-2 py-1 rounded w-full"
													/>
													{row._errors?.[col] && (
														<p className="text-xs text-red-500 mt-1">{row._errors[col]}</p>
													)}
												</>
											) : (
												row[col] || "-"
											)}
										</td>
									))}

									<td className="text-center py-2 flex justify-center gap-2">
										{row._editing ? (
											<>
												<IconButton onClick={() => handleSaveEdit(rowIndex)}>
													<Check className="text-green-600" />
												</IconButton>

												<IconButton onClick={() => cancelEdit(rowIndex)}>
													<X className="text-gray-600" />
												</IconButton>
											</>
										) : (
											<IconButton onClick={() => toggleEdit(rowIndex, true)}>
												<Pencil />
											</IconButton>
										)}

										<IconButton onClick={() => deleteRow(rowIndex)}>
											<Trash2 className="text-red-500" />
										</IconButton>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div> */}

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
										<td key={colIndex}>
											{row._editing ? (
												<>
													<input
														value={row[col]}
														onChange={(e) => updateField(rowIndex, col, e.target.value)}
														className="field"
													/>
													{row._errors?.[col] && (
														<p className="text-xs text-red-500 mt-1">{row._errors[col]}</p>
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
				<div className="flex justify-end mt-5">
					<button
						onClick={saveAll}
						disabled={isSaveDisabled}
						className={`px-6 py-2 rounded text-white 
                        ${isSaveDisabled ? "bg-gray-300" : "bg-brand-600"}`}
					>
						Save
					</button>
				</div>
			</DialogContent>
		</Dialog>
	);
};
