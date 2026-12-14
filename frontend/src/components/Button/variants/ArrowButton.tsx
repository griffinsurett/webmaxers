// src/components/Button/variants/ArrowButton.tsx
/**
 * Arrow Button Variant
 *
 * The site's quiet text action: heading-coloured text with a right arrow that
 * nudges forward on hover ("Learn more →", the secondary action beside a
 * primary pill). The arrow is the default right icon; pass rightIcon to swap it.
 * UnderlineButton is the same action with a resting underline.
 */

import { ButtonBase, type ButtonProps } from '../Button';
import { renderButtonIcon } from '../utils';

export default function ArrowButton({
  leftIcon,
  rightIcon = 'lu:arrow-right',
  className = '',
  size = 'md',
  children,
  ...props
}: ButtonProps) {
  const sizeClass = size === 'sm' ? 'link-sm' : size === 'lg' ? 'link-lg' : 'link-md';

  return (
    <ButtonBase
      {...props}
      className={`link-arrow ${sizeClass} ${className}`.trim()}
      leftIcon={renderButtonIcon(leftIcon, size)}
      rightIcon={renderButtonIcon(rightIcon, size)}
      size={size}
    >
      {children}
    </ButtonBase>
  );
}
