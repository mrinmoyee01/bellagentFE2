import {motion, AnimatePresence, type Easing} from "framer-motion";
import { useLocation } from "react-router-dom";
import { type ReactNode, Suspense } from "react";

import PageLoader from "@/components/PageLoader";

const variants = {
    initial: {
        opacity: 0,
        filter: "blur(0px)",
    },
    animate: {
        opacity: 1,
        filter: "blur(0px)",
        transition: {
            duration: 0.5,
            ease: [0.42, 0, 1, 1] as Easing, // 👈 cast here
        },
    },
    exit: {
        opacity: 0,
        filter: "blur(2px)",
        transition: {
            duration: 0.9,
            ease: [0.42, 0, 1, 1] as Easing, // 👈 cast here too
        },
    },
};

export const PageTransition = ({ children }: { children: ReactNode }) => {
    const location = useLocation();

    return (
        <AnimatePresence mode="wait">
            <Suspense fallback={<PageLoader />}>
                <motion.div
                    key={location.pathname}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    variants={variants}
                    style={{ width: "100%", height: "100%" }}
                >
                    {children}
                </motion.div>
            </Suspense>
        </AnimatePresence>
    );
};