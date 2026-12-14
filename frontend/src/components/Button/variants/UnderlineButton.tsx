// src/components/Button/variants/UnderlineButton.tsx
/**
 * Underline Button Variant
 *
 * ArrowButton with a resting underline under its text ("Read article →",
 * "Browse all FAQs →"). Everything else is ArrowButton's.
 */

import type { ButtonProps } from '../Button';
import ArrowButton from './ArrowButton';

export default function UnderlineButton({ className = '', ...props }: ButtonProps) {
  return <ArrowButton {...props} className={`link-underline ${className}`.trim()} />;
}
