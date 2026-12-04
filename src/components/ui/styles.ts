/** Dimensions et variantes des composants Vestiaire ; matière et palette Nexa. */
export type ButtonVariant = "solid" | "soft" | "outline" | "ghost" | "neutral";
export type ButtonSize = "sm" | "md" | "lg";

export function buttonStyles({ variant = "solid", size = "md", className = "" }: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}) {
  return `el-button el-button--${variant} el-button--${size} ${className}`;
}
