export type ButtonVariant = 'primary' | 'secondary' | 'success' | 'danger'

// Raised: a solid edge below, pushed in when pressed.
export const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-white shadow-raised-primary',
  secondary: 'border-2 border-line bg-white text-primary shadow-raised-soft',
  success: 'bg-ok text-white shadow-raised-ok',
  danger: 'bg-danger text-white shadow-raised-danger',
}
