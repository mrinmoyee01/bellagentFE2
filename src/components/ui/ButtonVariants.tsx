// import { cva } from "class-variance-authority"

// // Define button variants properly
// export const buttonVariants = cva(
//     "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus:outline-none disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
//     {
//         variants: {
//             variant: {
//                 default: "bg-[#0077E5] text-white hover:bg-[#005bb5]",
//                 ghost: "bg-transparent text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800",
//                 outline:
//                     "border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800",
//                 native: "", // Browser default, no additional styling
//             },
//             size: {
//                 sm: "px-3 py-1.5 text-sm",
//                 md: "px-4 py-2",
//                 lg: "px-6 py-3 text-lg",
//             },
//         },
//         defaultVariants: {
//             variant: "default",
//             size: "md",
//         },
//         compoundVariants: [
//             // Optionally: prevent `size` from applying when variant is `native`
//             {
//                 variant: "native",
//                 size: "sm",
//                 class: "",
//             },
//             {
//                 variant: "native",
//                 size: "md",
//                 class: "",
//             },
//             {
//                 variant: "native",
//                 size: "lg",
//                 class: "",
//             },
//         ],
//     }
// );

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";


export const buttonVariants = cva(
    "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus:outline-none disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
    {
        variants: {
            variant: {
                default: "bg-[#0077E5] text-white hover:bg-[#005bb5]",
                ghost: "bg-transparent text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800",
                outline:
                    "border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800",
                native: "", // Browser default, no additional styling
            },
            size: {
                sm: "px-3 py-1.5 text-sm",
                md: "px-4 py-2",
                lg: "px-6 py-3 text-lg",
            },
        },
        defaultVariants: {
            variant: "default",
            size: "md",
        },
        compoundVariants: [
            // Optionally: prevent `size` from applying when variant is `native`
            {
                variant: "native",
                size: "sm",
                class: "",
            },
            {
                variant: "native",
                size: "md",
                class: "",
            },
            {
                variant: "native",
                size: "lg",
                class: "",
            },
        ],
    }
);

export interface ButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
    asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant, size, asChild = false, ...props }, ref) => {
        const Comp = asChild ? Slot : "button";
        return (
            <Comp
                className={buttonVariants({ variant, size, className })}
                ref={ref}
                {...props}
            />
        );
    }
);

Button.displayName = "Button";
