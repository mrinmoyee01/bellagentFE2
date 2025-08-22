// src/components/SubscriptionPage.tsx
import React from "react";
import { Card, CardContent, Button } from "@mui/material";
import { Check } from "lucide-react";

import { useGetSubscriptionQuery } from "@/store/api/subscriptionApi";

const plans = [
  {
    name: "Free Plan",
    desc: "Basic features for personal use",
    price: "$0/month",
    current: true,
    features: [
      "Limited AI Agents",
      "5,000 Credits",
      "Basic Templates",
      "Community Support",
    ],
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
    const { data: plansRes } = useGetSubscriptionQuery();
    console.log(plansRes)
  return (
    <div className="p-6">
      <h2 className="text-2xl font-semibold mb-6 text-center">
        Subscription Plans
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <Card
            key={plan.name}
            className="rounded-2xl shadow-lg border border-gray-200 hover:shadow-xl transition"
          >
            <CardContent className="p-6 flex flex-col text-center">
              {/* Title & Description */}
              <h3 className="text-xl font-semibold mb-2">{plan.name}</h3>
              <p className="text-gray-500 mb-4">{plan.desc}</p>

              {/* Price */}
              <p className="text-3xl font-bold mb-6">{plan.price}</p>

              {/* Features */}
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4 text-sm text-gray-700 mb-6 text-left">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2">
                    <Check className="text-green-500 w-4 h-4" /> {feature}
                  </li>
                ))}
              </ul>

              {/* Button */}
              <Button
                variant={plan.current ? "outlined" : "contained"}
                color={plan.current ? "inherit" : "primary"}
                disabled={plan.current}
                className="rounded-lg px-6 py-2 normal-case font-semibold"
              >
                {plan.current ? "Current Plan" : "Upgrade"}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default SubscriptionPage;
