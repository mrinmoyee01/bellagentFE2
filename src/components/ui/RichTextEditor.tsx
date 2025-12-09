import React, { useRef, useEffect } from "react";
import {
	Bold,
	Italic,
	Underline,
	List,
	ListOrdered,
	AlignLeft,
	AlignCenter,
	AlignRight,
	Link,
	Image,
	Undo,
	Redo,
} from "lucide-react";

interface RichTextEditorProps {
	value: string;
	onChange: (value: string) => void;
	placeholder?: string;
	minHeight?: number;
}

const RichTextEditor: React.FC<RichTextEditorProps> = ({
	value,
	onChange,
	placeholder = "Start writing...",
	minHeight = 300,
}) => {
	const editorRef = useRef<HTMLDivElement>(null);

	// Sync external value → editor HTML
	useEffect(() => {
		if (editorRef.current && editorRef.current.innerHTML !== value) {
			editorRef.current.innerHTML = value || "";
		}
	}, [value]);

	// Execute formatting commands
	const executeCommand = (command: string, val?: string) => {
		document.execCommand(command, false, val);
		if (editorRef.current) {
			onChange(editorRef.current.innerHTML);
		}
	};

	const handleInput = () => {
		if (editorRef.current) onChange(editorRef.current.innerHTML);
	};

	const insertLink = () => {
		const url = prompt("Enter URL:");
		if (url) executeCommand("createLink", url);
	};

	const insertImage = () => {
		const url = prompt("Enter image URL:");
		if (url) executeCommand("insertImage", url);
	};

	const formatHeading = (level: number) => {
		executeCommand("formatBlock", `h${level}`);
	};

	// -------- Nested bullet helper functions -------- //

	const getCurrentLI = (): HTMLLIElement | null => {
		const sel = window.getSelection();
		if (!sel || sel.rangeCount === 0) return null;

		let node = sel.getRangeAt(0).startContainer as HTMLElement;

		while (node && node.tagName !== "LI") {
			node = node.parentElement as HTMLElement;
			if (!node) return null;
		}
		return node as HTMLLIElement;
	};

	const indentListItem = () => {
		const li = getCurrentLI();
		if (!li) return;

		const prev = li.previousElementSibling as HTMLElement | null;
		if (!prev || prev.tagName !== "LI") return;

		let nestedUL = prev.querySelector("ul");
		if (!nestedUL) {
			nestedUL = document.createElement("ul");
			prev.appendChild(nestedUL);
		}

		nestedUL.appendChild(li);
	};

	const outdentListItem = () => {
		const li = getCurrentLI();
		if (!li) return;

		const parentUL = li.parentElement;
		const parentLI = parentUL?.parentElement;

		if (parentUL?.tagName === "UL" && parentLI?.tagName === "LI") {
			parentUL.parentElement?.after(li);
		}
	};

	useEffect(() => {
		const editor = editorRef.current;
		if (!editor) return;

		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Tab" && !e.shiftKey) {
				e.preventDefault();
				indentListItem();
				onChange(editor.innerHTML);
			}
			if (e.key === "Tab" && e.shiftKey) {
				e.preventDefault();
				outdentListItem();
				onChange(editor.innerHTML);
			}
		};

		editor.addEventListener("keydown", handleKeyDown);
		return () => editor.removeEventListener("keydown", handleKeyDown);
	}, [onChange]);

	// Toolbar setup
	const toolbarButtons = [
		{ icon: <Bold size={16} />, command: "bold", tooltip: "Bold" },
		{ icon: <Italic size={16} />, command: "italic", tooltip: "Italic" },
		{ icon: <Underline size={16} />, command: "underline", tooltip: "Underline" },
		{ divider: true },
		{ icon: <AlignLeft size={16} />, command: "justifyLeft", tooltip: "Align Left" },
		{ icon: <AlignCenter size={16} />, command: "justifyCenter", tooltip: "Align Center" },
		{ icon: <AlignRight size={16} />, command: "justifyRight", tooltip: "Align Right" },
		{ divider: true },
		{ icon: <List size={16} />, command: "insertUnorderedList", tooltip: "Bullet List" },
		{ icon: <ListOrdered size={16} />, command: "insertOrderedList", tooltip: "Numbered List" },
		{ divider: true },
		{ icon: <Link size={16} />, action: insertLink, tooltip: "Insert Link" },
		{ icon: <Image size={16} />, action: insertImage, tooltip: "Insert Image" },
		{ divider: true },
		{ icon: <Undo size={16} />, command: "undo", tooltip: "Undo" },
		{ icon: <Redo size={16} />, command: "redo", tooltip: "Redo" },
	];

	return (
		<div className="border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800">
			{/* Toolbar */}
			<div className="min-h-[48px] bg-gray-100 dark:bg-gray-700 border-b border-gray-300 dark:border-gray-600 px-4 py-2 flex items-center gap-2 flex-wrap">
				<select
					onChange={(e) => formatHeading(parseInt(e.target.value))}
					className="mr-2 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
					defaultValue=""
				>
					<option value="">Normal</option>
					<option value="1">Heading 1</option>
					<option value="2">Heading 2</option>
					<option value="3">Heading 3</option>
					<option value="4">Heading 4</option>
				</select>

				{toolbarButtons.map((btn, i) =>
					btn.divider ? (
						<div key={i} className="w-px h-6 bg-gray-300 dark:bg-gray-600 mx-2"></div>
					) : (
						<button
							key={i}
							onClick={btn.action ? btn.action : () => executeCommand(btn.command!)}
							title={btn.tooltip}
							className="p-2 hover:bg-gray-200 dark:hover:bg-gray-600 rounded text-gray-700 dark:text-gray-300"
						>
							{btn.icon}
						</button>
					)
				)}
			</div>

			{/* Editable Area */}
			<div
				ref={editorRef}
				contentEditable
				onInput={handleInput}
				suppressContentEditableWarning
				className="rich-text-editor"
				style={{
					minHeight: `${minHeight}px`,
					padding: "16px",
					outline: "none",
					lineHeight: 1.6,
					fontSize: "16px",
					color: "#000",
					backgroundColor: "var(--background)",
				}}
			/>

			{/* STYLE FIXES */}
			<style>{`
                .rich-text-editor:empty::before {
                    content: "${placeholder}";
                    color: #aaa;
                    font-style: italic;
                }

                /* LEVEL 1 */
                .rich-text-editor ul,
                .rich-text-editor ol {
                    margin: 1em 0;
                    padding-left: 24px;   /* ★ Proper clean indent */
                }

                /* LEVEL 2 */
                .rich-text-editor ul ul,
                .rich-text-editor ol ol {
                    padding-left: 32px;   /* ★ Sub-level spacing */
                }

                /* LEVEL 3 */
                .rich-text-editor ul ul ul,
                .rich-text-editor ol ol ol {
                    padding-left: 40px;   /* ★ Deep nested spacing */
                }

                /* BULLET TYPES */
                .rich-text-editor ul { list-style-type: disc; }
                .rich-text-editor ul ul { list-style-type: circle; }
                .rich-text-editor ul ul ul { list-style-type: square; }

                /* NUMBERING TYPES */
                .rich-text-editor ol { list-style-type: decimal; }
                .rich-text-editor ol ol { list-style-type: lower-alpha; }
                .rich-text-editor ol ol ol { list-style-type: lower-roman; }

                .rich-text-editor li {
                    margin: 0.4em 0;
                    color: #000;
                }

                /* Links */
                .rich-text-editor a {
                    color: #1976d2;
                    text-decoration: underline;
                }

                /* Images */
                .rich-text-editor img {
                    max-width: 100%;
                    display: block;
                    margin: 1em 0;
                }
            `}</style>
		</div>
	);
};

export default RichTextEditor;
