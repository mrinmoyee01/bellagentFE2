import { useSelector } from "react-redux";

import OnBoardingPlans from "./OnBoardingPlans";
import FreePlanView from "./FreePlanView";

import type { RootState } from "@/store/store";

const SubscriberSubscriptionPlansPage = () => {
	const currentSubscription = useSelector((state: RootState) => state.auth.subscription);

	const currentPlanKey = currentSubscription?.planKey;
	const isFreePlan = currentPlanKey === "free";

	return (
		<>
			<div
				className="min-h-screen 
                px-3 md:px-9 pt-14 pb-3 md:pb-6 md:pt-6 
                -mx-3 md:-mx-9 -mt-14 -mb-3  md:-mb-6 md:-mt-6 
                 bg-[#FBFAFF] dark:bg-transparent"
			>
				<div className="w-full">
					<div className="flex flex-wrap -m-3">
						<div className="flex flex-col w-full p-3 gap-6 plane-c-full">
							{isFreePlan ? <FreePlanView /> : <OnBoardingPlans />}
						</div>
					</div>
				</div>
			</div>
		</>
	);
};

export default SubscriberSubscriptionPlansPage;
