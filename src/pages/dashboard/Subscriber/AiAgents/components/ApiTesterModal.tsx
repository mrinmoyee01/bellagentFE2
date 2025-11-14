import { useEffect, useMemo, useState } from "react";
import {
	Dialog,
	DialogContent,
	DialogTitle,
	Button,
	TextField,
	MenuItem,
	Select,
	InputLabel,
	FormControl,
	Typography,
} from "@mui/material";

import { generateIdempotencyKey } from "@/utils/idempotency";

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface ApiRequestShape {
	method: HttpMethod;
	url: string;
}

interface ApiTesterModalProps {
	open: boolean;
	onClose: () => void;
	initialRequest?: ApiRequestShape;
	// persisted save for node
	onSubmit: () => Promise<void> | void;
}

function pretty(obj: any) {
	try {
		return JSON.stringify(obj, null, 2);
	} catch {
		return String(obj ?? "");
	}
}

const payloadString = `{
    "message": "hi",
    "user_id": 1234,
    "user_name": "John Doe"
}`;

export default function ApiTesterModal({ open, onClose, initialRequest, onSubmit }: ApiTesterModalProps) {
	const [method, setMethod] = useState<HttpMethod>("POST");
	const [url, setUrl] = useState("");
	const [bodyText, setBodyText] = useState(payloadString);

	const [sending, setSending] = useState(false);
	const [respMeta, setRespMeta] = useState<{ status?: number; ok?: boolean; timeMs?: number; sizeBytes?: number }>(
		{}
	);
	const [respBody, setRespBody] = useState<any>(null);

	useEffect(() => {
		if (!open) return;
		const req = initialRequest || {
			method: "POST" as const,
			url: "",
			headers: { "Content-Type": "application/json" },
			body: {},
		};
		setMethod(req.method);
		setUrl(req.url || "");
		setRespMeta({});
		setRespBody(null);
	}, [open, initialRequest]);

	const handleSubmit = async () => {
		//api call
		try {
			setSending(true); // ← loader ON
			await onSubmit();
		} finally {
			setSending(false); // ← loader OFF
		}
	};

	const parsedBody = useMemo(() => {
		try {
			return JSON.parse(bodyText || "{}");
		} catch {
			return bodyText;
		}
	}, [bodyText]);

	const humanSize = (n?: number) => {
		if (!n && n !== 0) return "";
		const kb = n / 1024;
		return kb < 1024 ? `${kb.toFixed(2)} KB` : `${(kb / 1024).toFixed(2)} MB`;
	};

	async function handleSend() {
		setSending(true);
		setRespMeta({});
		setRespBody(null);
		const t0 = performance.now();
		try {
			const headers: Record<string, string> = {};
			if (method !== "GET" && method !== "DELETE") {
				headers["Content-Type"] = "application/json";
				headers["Idempotency-Key"] = generateIdempotencyKey();
			}
			const init: RequestInit = {
				method,
				headers,
				body: method === "GET" || method === "DELETE" ? undefined : JSON.stringify(parsedBody),
			};
			const r = await fetch(url, init);
			const timeMs = performance.now() - t0;
			const ct = r.headers.get("content-type") || "";
			const text = await r.text();
			const sizeBytes = new TextEncoder().encode(text).length;
			const body = ct.includes("application/json")
				? (() => {
						try {
							return JSON.parse(text);
						} catch {
							return text;
						}
					})()
				: text;
			setRespMeta({ status: r.status, ok: r.ok, timeMs, sizeBytes });
			setRespBody(body);
		} catch (e: any) {
			const timeMs = performance.now() - t0;
			setRespMeta({ status: undefined, ok: false, timeMs, sizeBytes: undefined });
			setRespBody({ error: e?.message || String(e) });
		} finally {
			setSending(false);
		}
	}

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
			<DialogTitle>API Tester</DialogTitle>
			<DialogContent className="!pt-1.5">
				{/* Request */}
				<div className="space-y-3">
					<div className="flex gap-3 items-center">
						<FormControl size="small" sx={{ minWidth: 140 }}>
							{/* <InputLabel>Method</InputLabel> */}
							<TextField label="Method" value={method} disabled={true} fullWidth size="small" />
							{/* onChange={(e) => setMethod(e.target.value as HttpMethod)} */}
							{/* > */}
							{/* {["GET", "POST", "PUT", "PATCH", "DELETE"].map((m) => (
									<MenuItem key={m} value={m}>
										{m}
									</MenuItem>
								))} */}
							{/* </Select> */}
						</FormControl>
						<TextField
							fullWidth
							size="small"
							label="URL"
							value={url}
							disabled={true}
							onChange={(e) => setUrl(e.target.value)}
							placeholder="https://api.example.com/endpoint"
						/>
						{/* <Button variant="contained" onClick={handleSend} disabled={!url || sending}>
							Send
						</Button> */}
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-12">
						<div>
							{method !== "GET" && method !== "DELETE" && (
								<>
									<Typography variant="subtitle2" sx={{ mt: 0, mb: 1 }}>
										Body
									</Typography>
									<TextField
										multiline
										minRows={8}
										fullWidth
										value={bodyText}
										onChange={(e) => setBodyText(e.target.value)}
									/>
								</>
							)}
						</div>

						<div>
							<Typography variant="subtitle2" sx={{ mb: 1 }}>
								Response
							</Typography>
							<div className="rounded border p-2">
								<pre className="text-xs whitespace-pre-wrap break-words max-h-[360px] overflow-auto">
									{pretty(respBody)}
								</pre>
							</div>
							<div className="text-sm mb-2">
								{respMeta.status !== undefined ? (
									<strong>
										Status : {respMeta.status} {respMeta.ok ? "OK" : ""} <br />
										Size : {humanSize(respMeta.sizeBytes)} <br />
										Time : {(respMeta.timeMs ?? 0).toFixed(2)} ms <br />
									</strong>
								) : (
									<span className="text-xs text-gray-500 dark:text-gray-300">No response yet</span>
								)}
							</div>
						</div>
					</div>
					<div className="flex gap-4 items-center justify-between mt-4">
						<button onClick={handleSend} disabled={!url || sending} className="site-btn">
							Send
						</button>
						<div className="flex gap-4 items-center">
							<button type="button" className="site-btn border-btn gray v2 md danger" onClick={onClose}>
								Cancel
							</button>
							<button
								type="button"
								className="site-btn md flex items-center gap-2 relative min-h-[44px]"
								onClick={handleSubmit}
								disabled={sending}
							>
								{sending && <div className="btn-spin absolute left-3 top-1/2 -translate-y-1/2"></div>}
								{sending ? "Saving…" : "Save & Next"}
							</button>
						</div>
					</div>
				</div>
			</DialogContent>
		</Dialog>
	);
}
