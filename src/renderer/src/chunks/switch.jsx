import { Switch as SwitchPrimitive } from "radix-ui";
import jsxRuntime from "react/jsx-runtime";
import { ad as O } from "../main.jsx";
const SwitchRoot = SwitchPrimitive.Root;
const SwitchThumb = SwitchPrimitive.SwitchThumb;
function Switch({ className, ...o }) {
  return (
    <SwitchRoot
      data-slot="switch"
      className={O(
        "group/switch pressable peer inline-flex h-[22px] w-10 shrink-0 cursor-pointer items-center rounded-full border border-transparent p-0.5 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=unchecked]:bg-input",
        className,
      )}
      {...o}
    >
      <SwitchThumb
        data-slot="switch-thumb"
        className="switch-thumb pointer-events-none block size-4 origin-left rounded-full bg-white shadow-[0_1px_3px_hsl(var(--shadow-color)/0.3)] transition-[translate,scale] duration-[280ms] ease-pop group-active/switch:scale-x-125 data-[state=checked]:origin-right data-[state=checked]:translate-x-[18px]"
      />
    </SwitchRoot>
  );
}
export { Switch };
