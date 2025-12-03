import { Dialog, DialogTitle, DialogContent, IconButton } from "@mui/material";
import { Plus, Trash2, Pencil, Check, X } from "lucide-react";
import { useState, type FC } from "react";

// ✔ NORMAL URL VALIDATOR
const isValidUrl = (url: string) => {
	try {
		new URL(url.trim());
		return true;
	} catch {
		return false;
	}
};

interface ManualRow {
	company_name: string;
	link: string;

	_editing?: boolean;

	// backup for cancel
	_backupCompany?: string;
	_backupLink?: string;

	// validation error fields
	_errorName?: string;
	_errorLink?: string;

	[key: string]: string | boolean | undefined;
}

interface ModalProps {
	open: boolean;
	onClose: () => void;
	onSubmit: (rows: ManualRow[]) => void;
}

export const MannualEntryModal: FC<ModalProps> = ({ open, onClose, onSubmit }) => {
	const emptyRow: ManualRow = {
		company_name: "",
		link: "",
		_editing: true,
		_errorName: "", // no error by default
		_errorLink: "",
	};

	const [rows, setRows] = useState<ManualRow[]>([emptyRow]);

	// ➕ ADD ROW
	const addNewRow = () => {
		setRows([...rows, { ...emptyRow }]);
	};

	// 🗑 Delete row
	const deleteRow = (index: number) => {
		const updated = rows.filter((_, i) => i !== index);
		setRows(updated.length ? updated : [emptyRow]);
	};

	// ✏ Start Edit Mode
	const toggleEdit = (index: number, makeEdit: boolean) => {
		const updated = [...rows];

		if (makeEdit) {
			updated[index]._backupCompany = updated[index].company_name;
			updated[index]._backupLink = updated[index].link;
		}

		updated[index]._editing = makeEdit;
		setRows(updated);
	};

	// ❌ Cancel Edit → restore backup values
	const cancelEdit = (index: number) => {
		const updated = [...rows];
		updated[index].company_name = updated[index]._backupCompany || "";
		updated[index].link = updated[index]._backupLink || "";
		updated[index]._editing = false;

		updated[index]._errorName = "";
		updated[index]._errorLink = "";

		setRows(updated);
	};

	// 🔄 Update Input Field
	const updateField = (index: number, field: keyof ManualRow, value: string) => {
		const updated = [...rows];
		updated[index][field] = value;
		setRows(updated);
	};

	// ✔ SAVE button inside row (✓ icon)
	const handleSaveEdit = (index: number) => {
		const updated = [...rows];
		const row = updated[index];

		// Run validation
		row._errorName = row.company_name.trim() ? "" : "Name is required";
		row._errorLink = isValidUrl(row.link) ? "" : "Enter a valid URL";

		// ❌ Fail → stay in edit mode
		if (row._errorName || row._errorLink) {
			row._editing = true;
			setRows(updated);
			return;
		}

		// ✔ Success → exit edit mode + store backup
		row._editing = false;
		row._backupCompany = row.company_name;
		row._backupLink = row.link;

		setRows(updated);
	};

	// CHECK if global Save button should be disabled
	const isSaveDisabled = rows.some(
		(row) =>
			row._editing || // can't save if any row still being edited
			!row.company_name.trim() ||
			!row.link.trim() ||
			row._errorName ||
			row._errorLink
	);

	// SAVE ALL
	const saveAll = () => {
		const finalRows = rows.map((row) => {
			const cleanRow = { ...row };
			delete cleanRow._editing;
			delete cleanRow._backupCompany;
			delete cleanRow._backupLink;
			delete cleanRow._errorName;
			delete cleanRow._errorLink;
			return cleanRow;
		});

		onSubmit(finalRows);
		onClose();
	};

	return (
		<Dialog
			open={open}
			onClose={onClose}
			PaperProps={{ sx: { width: "100%", maxWidth: "900px", borderRadius: "10px" } }}
		>
			<DialogTitle className="flex justify-between items-center">
				Manual Entry
				<button
					onClick={addNewRow}
					className="px-4 py-2 bg-brand-600 text-white rounded-md flex items-center gap-2"
				>
					<Plus size={18} /> Add New Row
				</button>
			</DialogTitle>

			<DialogContent>
				<div className="overflow-x-auto bg-white rounded-lg border p-4">
					<table className="min-w-full border-collapse text-sm">
						<thead>
							<tr className="bg-gray-100">
								<th className="py-2 px-3 border-b text-left font-semibold">Name</th>
								<th className="py-2 px-3 border-b text-left font-semibold">URL</th>
								<th className="py-2 px-3 border-b text-center font-semibold">Action</th>
							</tr>
						</thead>

						<tbody>
							{rows.map((row, index) => (
								<tr key={index} className="border-b">
									{/* NAME CELL */}
									<td className="px-2 py-2">
										{row._editing ? (
											<>
												<input
													type="text"
													value={row.company_name}
													onChange={(e) => updateField(index, "company_name", e.target.value)}
													className="w-full px-2 py-1 border rounded"
													placeholder="Enter name"
												/>
												{row._errorName && (
													<p className="text-red-500 text-xs mt-1">{row._errorName}</p>
												)}
											</>
										) : (
											row.company_name || "-"
										)}
									</td>

									{/* URL CELL */}
									<td className="px-2 py-2">
										{row._editing ? (
											<>
												<input
													type="text"
													value={row.link}
													onChange={(e) => updateField(index, "link", e.target.value)}
													className="w-full px-2 py-1 border rounded"
													placeholder="Enter a valid URL"
												/>
												{row._errorLink && (
													<p className="text-red-500 text-xs mt-1">{row._errorLink}</p>
												)}
											</>
										) : (
											row.link || "-"
										)}
									</td>

									{/* ACTIONS */}
									<td className="text-center flex justify-center gap-2 py-2">
										{row._editing ? (
											<>
												{/* SAVE ✓ */}
												<IconButton onClick={() => handleSaveEdit(index)}>
													<Check size={18} className="text-green-600" />
												</IconButton>

												{/* CANCEL X */}
												<IconButton onClick={() => cancelEdit(index)}>
													<X size={18} className="text-gray-600" />
												</IconButton>
											</>
										) : (
											<IconButton onClick={() => toggleEdit(index, true)}>
												<Pencil size={18} />
											</IconButton>
										)}

										{/* DELETE */}
										<IconButton onClick={() => deleteRow(index)}>
											<Trash2 size={18} className="text-red-500" />
										</IconButton>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>

				{/* SAVE BUTTON */}
				<div className="flex justify-end mt-6">
					<button
						onClick={saveAll}
						disabled={isSaveDisabled}
						className={`px-6 py-2 rounded-lg text-white 
                            ${isSaveDisabled ? "bg-gray-300 cursor-not-allowed" : "bg-brand-600 hover:bg-brand-500"}`}
					>
						Save
					</button>
				</div>
			</DialogContent>
		</Dialog>
	);
};
