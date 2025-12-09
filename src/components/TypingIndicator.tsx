// src/components/TypingIndicator.tsx
export default function TypingIndicator() {
	return (
		<div className="flex justify-center py-3">
			<div className="w-6 h-6 border-[3.5px] border-[var(--brand-600)] border-t-transparent rounded-full animate-spin"></div>
		</div>
	);
}
