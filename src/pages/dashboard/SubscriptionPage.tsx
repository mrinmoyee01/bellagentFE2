// src/components/SubscriptionPage.tsx
import React from "react";
import { Card, CardContent, Button } from "@mui/material";
import { Check } from "lucide-react";

const plans = [
	{
		name: "Free Plan",
		desc: "Basic features for personal use",
		price: "$0/month",
		current: true,
		features: ["Limited AI Agents", "5,000 Credits", "Basic Templates", "Community Support"],
	},
	{
		name: "Pro Plan",
		desc: "Advanced features for professionals",
		price: "$19/month",
		current: false,
		features: [
			"10 Premium AI Agents",
			"30,000 Credits",
			"Knowledge Templates",
			"Access Integrations",
			"Email Support",
		],
	},
	{
		name: "Enterprise",
		desc: "Full access with priority support",
		price: "$49/month",
		current: false,
		features: [
			"Unlimited Premium AI Agents",
			"70,000 Credits",
			"Knowledge Templates",
			"Access Integrations",
			"Audit Logs & Reporting",
			"Admin Controls",
			"5 users (can add more at checkout)",
			"Dedicated support team",
		],
	},
];

const SubscriptionPage: React.FC = () => {
	return (
		<div className="py-6">
			<h2 className="text-2xl font-semibold mb-6 text-center">Subscription Plans</h2>

			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
				{plans.map((plan) => (
					<div key={plan.name} className="wh-box">
						<div className="py-6 flex flex-col text-center min-h-full">
							{/* Title & Description */}
							<h3 className="text-xl font-semibold mb-2">{plan.name}</h3>
							<p className="text-gray-500 dark:text-gray-400 mb-4">{plan.desc}</p>

							{/* Price */}
							<p className="text-3xl font-bold mb-6">{plan.price}</p>

							{/* Features */}
							<ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 xl:grid-cols-2 gap-y-2 gap-x-4 text-sm text-gray-700 mb-6 text-left">
								{plan.features.map((feature) => (
									<li key={feature} className="flex items-center gap-2 dark:text-gray-200">
										<Check className="text-green-500 w-4 h-4" /> {feature}
									</li>
								))}
							</ul>

							{/* Button */}
							<button
								// variant={plan.current ? "outlined" : "contained"}
								// color={plan.current ? "inherit" : "primary"}
								disabled={plan.current}
								className="inline-flex items-center justify-center text-center gap-1.5 py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none sm:min-w-22 whitespace-nowrap disabled:bg-gray-200 disabled:text-gray-600 dark:disabled:bg-gray-700 dark:disabled:text-gray-300 disabled:cursor-not-allowed mt-auto"
							>
								{plan.current ? "Current Plan" : "Upgrade"}
							</button>
						</div>
					</div>
				))}
			</div>
		</div>
	);
};

export default SubscriptionPage;
