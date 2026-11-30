import { ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { m, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { smoothScrollTo } from "@/lib/lenis";

export const ScrollToTop = () => {
  const [isVisible, setIsVisible] = useState(false);
  const visibleRef = useRef(false);

  useEffect(() => {
    // Only touches React when the 300px threshold is actually crossed
    const toggleVisibility = () => {
      const next = window.scrollY > 300;
      if (next !== visibleRef.current) {
        visibleRef.current = next;
        setIsVisible(next);
      }
    };

    toggleVisibility();
    window.addEventListener("scroll", toggleVisibility, { passive: true });
    return () => window.removeEventListener("scroll", toggleVisibility);
  }, []);

  return (
    <AnimatePresence>
      {isVisible && (
        <m.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.5 }}
          className="fixed bottom-8 right-8 z-50"
        >
          <Button
            onClick={() => smoothScrollTo(0)}
            variant="ghost"
            size="icon"
            aria-label="Scroll to top"
            className="glass glass-btn rounded-full w-11 h-11 text-foreground hover:text-primary"
          >
            <ArrowUp className="h-6 w-6" />
          </Button>
        </m.div>
      )}
    </AnimatePresence>
  );
};
