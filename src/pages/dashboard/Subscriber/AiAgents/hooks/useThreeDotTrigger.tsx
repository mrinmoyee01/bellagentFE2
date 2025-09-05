import "@xyflow/react/dist/style.css";
import { MoreVertical } from "lucide-react";

export function useThreeDotTrigger(onClick: () => void) {
	return (
		<MoreVertical
			size={16}
			onClick={(e) => {
				e.stopPropagation();
				onClick();
			}}
			style={{ cursor: "pointer" }}
		/>
	);
}
