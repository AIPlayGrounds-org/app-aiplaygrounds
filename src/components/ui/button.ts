export const buttonVariants = {
  primary: 'ds-btn-primary',
  secondary: 'ds-btn-secondary',
  accent: 'ds-btn-accent',
  outline: 'ds-btn-outline',
  ghost: 'ds-btn-ghost',
  link: 'ds-btn-link',
  plain: 'ds-btn-ghost',
  info: 'ds-btn-info',
  success: 'ds-btn-success',
  warning: 'ds-btn-warning',
  error: 'ds-btn-error',
} as const;

export const buttonSizes = {
  xs: 'ds-btn-xs',
  sm: 'ds-btn-sm',
  md: 'ds-btn-md',
  lg: 'ds-btn-lg',
  xl: 'ds-btn-xl',
} as const;

export const buttonShapeClass = (
  shape: 'square' | 'circle' | undefined,
  iconOnly?: boolean,
) =>
  shape === 'circle'
    ? 'ds-btn-circle'
    : (shape === 'square' || iconOnly) && 'ds-btn-square';

export const buttonFullWidthClass = 'ds-btn-block';
