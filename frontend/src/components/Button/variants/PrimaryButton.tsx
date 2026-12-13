// src/components/Button/variants/PrimaryButton.tsx
/**
 * Primary Button Variant
 *
 * Webmaxxers primary: a white pill with dark text (the pill shape comes from
 * `.btn-base`). A trailing icon nudges up-right on hover. The default and most
 * prominent button style — main CTAs and form submissions.
 */

import { ButtonBase, type ButtonProps } from "../Button";
import { renderButtonIcon } from "../utils";

/**
 * Primary button: white background, dark text.
 */
export default function PrimaryButton({
  leftIcon,
  rightIcon,
  className = "",
  ...props
}: ButtonProps) {
  // Primary button styling
  const variantClasses =
    "bg-white text-bg hover:bg-zinc-200 focus:ring-white focus:ring-offset-bg transition-colors [&_svg]:transition-transform [&_svg]:duration-200 hover:[&_svg]:translate-x-0.5 hover:[&_svg]:-translate-y-0.5";

  return (
    <ButtonBase
      {...props}
      className={`${variantClasses} ${className}`}
      leftIcon={renderButtonIcon(leftIcon, props.size)}
      rightIcon={renderButtonIcon(rightIcon, props.size)}
    />
  );
}
