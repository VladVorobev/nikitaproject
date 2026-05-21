import { AnimatePresence, motion } from "framer-motion";
import type { ReactNode } from "react";

export function TabPanel({ active, children }: { active: boolean; children: ReactNode }) {
  return (
    <AnimatePresence mode="wait">
      {active && (
        <motion.div
          key="panel"
          initial={{ opacity: 0, y: 12, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
