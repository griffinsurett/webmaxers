// src/components/Button/variants/PrimaryButton.tsx
/**
 * Primary Button Variant
 *
 * The Griffin's Web Services primary button: a pill filled with the brand
 * gradient (primary → primary-700) and a matching primary border. On hover the
 * gradient clears to show the border alone, the label turns to the heading
 * colour, the button lifts slightly and the arrow nudges up and right.
 * The default and most prominent button style — used for form submissions and
 * main CTAs.
 */

import { animationProps } from "@/integrations/scroll-animations";
import { ButtonBase, type ButtonProps } from "../Button";
import { getButtonBaseClasses, renderButtonIcon } from "../utils";

/**
 * Primary button with the brand gradient fill.
 */
export default function PrimaryButton({
  leftIcon,
  rightIcon,
  className = "",
  animated = true,
  buttonWrapperClasses,
  fullWidth = false,
  ...props
}: ButtonProps) {
  const baseShell = getButtonBaseClasses(props.size);
  const variantClasses = [
    baseShell,
    fullWidth ? "!w-full" : "",
    "primary-button-transition border-2 border-primary primary-gradient gradient-disappear-on-hover text-bg hover:text-heading [&_svg]:transition-transform [&_svg]:duration-200 hover:[&_svg]:translate-x-[0.16rem] hover:[&_svg]:-translate-y-[0.16rem]",
  ]
    .filter(Boolean)
    .join(" ");

  const buttonContent = (
    <ButtonBase
      {...props}
      className={`${variantClasses} ${className}`.trim()}
      leftIcon={renderButtonIcon(leftIcon, props.size)}
      rightIcon={renderButtonIcon(rightIcon, props.size)}
    />
  );

  const wrapperClasses = [
    fullWidth ? "inline-flex w-full" : "inline-flex w-full lg:w-auto",
    buttonWrapperClasses,
  ]
    .filter(Boolean)
    .join(" ");

  if (!animated) {
    return <span className={wrapperClasses}>{buttonContent}</span>;
  }

  return (
    <span
      {...animationProps("zoom-in", { once: true })}
      className={wrapperClasses}
    >
      {buttonContent}
    </span>
  );
}
