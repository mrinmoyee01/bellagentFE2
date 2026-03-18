import { useNavigate } from "react-router-dom";

type Props = {
	className?: string;
	label?: string;
};

export default function BackButton({ className = "", label = "Back" }: Props) {
	const navigate = useNavigate();
	return (
		// <div style={{ width: '100%' }}>
		<button
			type="button"
			onClick={() => navigate(-1)}
			className={[
				"inline-flex items-center justify-center p-1.5 cursor-pointer outline-none absolute -top-1 left-0",
				className,
			].join(" ")}
			aria-label={label}
		>
			<img
				src="/images/icons/arrow-left.svg"
				alt="Arrow Left"
				className="w-4 h-auto dark:filter dark:brightness-0 dark:invert"
			/>
			{/* <ArrowLeft className="w-auto h-4 mr-0.5" /> */}
			{/* <span className="text-sm font-medium">{label}</span> */}
		</button>
		// </div>
	);
}
