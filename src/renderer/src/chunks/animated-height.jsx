import { useReducedMotion, m as m2 } from "motion/react";
import React from "react";
import jsxRuntime from "react/jsx-runtime";
import { popupSpringTransition } from "../main.jsx";
const INSTANT_TRANSITION = {
  duration: 0,
};
function AnimatedHeight({ children, className }) {
  const t = React.useRef(null),
    [a, c] = React.useState("auto"),
    u = useReducedMotion();
  return (
    React.useLayoutEffect(() => {
      const s = t.current;
      if (!s) return;
      const n = new ResizeObserver(([d]) => {
        c(d.borderBoxSize[0].blockSize);
      });
      return (n.observe(s), () => n.disconnect());
    }, []),
    (
      <m2.div
        initial={false}
        animate={{
          height: a,
        }}
        transition={u ? INSTANT_TRANSITION : popupSpringTransition}
        style={{
          overflow: "clip",
        }}
        className={className}
      >
        <div ref={t} className="relative">
          {children}
        </div>
      </m2.div>
    )
  );
}
export { AnimatedHeight };
