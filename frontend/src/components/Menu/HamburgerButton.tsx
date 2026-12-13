import type { ButtonHTMLAttributes, Dispatch, SetStateAction } from "react";

interface HamburgerButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "onChange"
> {
  isOpen: boolean;
  onChange: ((isOpen: boolean) => void) | Dispatch<SetStateAction<boolean>>;
  className?: string;
  hamburgerTransform?: boolean;
  ariaLabel?: string;
}

export default function HamburgerButton({
  isOpen,
  onChange,
  className = "",
  ariaLabel = "Toggle menu",
  hamburgerTransform = true,
  ...props
}: HamburgerButtonProps) {
  const shouldTransform = hamburgerTransform && isOpen;

  return (
    <button
      type="button"
      aria-label={ariaLabel}
      aria-expanded={isOpen}
      onClick={() => onChange(!isOpen)}
      className={`group p-2 lg:p-0 cursor-pointer text-text hover:text-heading ${className}`.trim()}
      {...props}
    >
      {/* Below lg: the old site's spacing (8px padding around a 24×16 icon,
          lines 8px apart). lg and up: unchanged. */}
      <span className="relative h-4 lg:h-6 w-6 lg:w-7 flex flex-col justify-between items-start">
        <span
          className={`block h-[0.5px] w-full bg-current transition-all duration-300 ${
            shouldTransform ? "absolute top-1/2 -translate-y-1/2 rotate-45" : ""
          }`}
        />
        <span
          className={`block h-[0.5px] bg-current transition-all duration-300 ${
            shouldTransform
              ? "opacity-0 w-full"
              : "opacity-100 w-5 group-hover:w-full"
          }`}
        />
        <span
          className={`block h-[0.5px] w-full bg-current transition-all duration-300 ${
            shouldTransform
              ? "absolute top-1/2 -translate-y-1/2 -rotate-45"
              : ""
          }`}
        />
      </span>
    </button>
  );
}
