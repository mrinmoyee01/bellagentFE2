import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";

import { performLogout } from "@/store/authHelpers";

export default function PublicSuccess() {
	const dispatch = useDispatch();
	const navigate = useNavigate();

	const [searchParams] = useSearchParams();

	useEffect(() => {
		const doLogout = async () => {
			try {
				const successTitle = searchParams.get("successTitle") ?? "Your Payment was Successful!";

				const successDescription = searchParams.get("successDescription") ?? "Your account is now confirmed.";

				// clear tokens, redux user, cookies etc.
				await performLogout(dispatch, navigate, {
					fromPaymentSuccess: true,
					successTitle,
					successDescription,
				});
			} catch (err) {
				console.log(err);
				// If logout fails, still redirect for safety
				navigate("/", { replace: true });
			}
		};

		doLogout();
	}, [dispatch, navigate, searchParams]);

	// Optional: simple minimal UI (won't flash long due to redirect)
	return (
		<div className="flex items-center justify-center h-screen text-gray-700">
			<p>Redirecting...</p>
		</div>
	);
}
