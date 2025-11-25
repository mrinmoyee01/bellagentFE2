import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";

import { performLogout } from "@/store/authHelpers";

export default function PublicSuccess() {
	const dispatch = useDispatch();
	const navigate = useNavigate();

	useEffect(() => {
		const doLogout = async () => {
			try {
				// clear tokens, redux user, cookies etc.
				await performLogout(dispatch, navigate, { fromPaymentSuccess: true });
				// redirect to home/login after forced logout
				// navigate("/", { replace: true, state: { fromPaymentSuccess: true } });
			} catch (err) {
				console.log(err);
				// If logout fails, still redirect for safety
				navigate("/", { replace: true });
			}
		};

		doLogout();
	}, [dispatch, navigate]);

	// Optional: simple minimal UI (won't flash long due to redirect)
	return (
		<div className="flex items-center justify-center h-screen text-gray-700">
			<p>Redirecting...</p>
		</div>
	);
}
