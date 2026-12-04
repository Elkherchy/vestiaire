"use client";

import type { ComponentProps } from "react";
import { buttonStyles, type ButtonSize, type ButtonVariant } from "./styles";

type ButtonProps = ComponentProps<"button"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
};

export function Button({ variant, size, loading = false, disabled, className, children, type = "button", ...props }: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      data-loading={loading || undefined}
      className={buttonStyles({ variant, size, className })}
    >
      {loading && <span className="el-spinner absolute" aria-hidden="true" />}
      <span className={`inline-flex min-w-0 items-center justify-center gap-2 ${loading ? "invisible" : ""}`}>{children}</span>
    </button>
  );
}
