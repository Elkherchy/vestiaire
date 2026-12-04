"use client";

import { useId, type ReactNode } from "react";

/** Les radios natifs assurent le focus unique et la navigation avec les flèches. */
export function ChoiceGroup<T extends string>({ label, value, options, onChange, variant = "segmented", allowEmpty = false }: {
  label: string;
  value: T | null;
  options: { value: T; label: ReactNode }[];
  onChange: (value: T | null) => void;
  variant?: "segmented" | "chips";
  allowEmpty?: boolean;
}) {
  const name = useId();
  return (
    <div role="radiogroup" aria-label={label} className={`el-choice-group el-choice-group--${variant}`}>
      {options.map((option) => (
        <label key={option.value} className="el-choice" data-selected={value === option.value}>
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
            onClick={() => { if (allowEmpty && value === option.value) onChange(null); }}
            className="sr-only"
          />
          <span className="inline-flex items-center justify-center gap-2">{option.label}</span>
        </label>
      ))}
    </div>
  );
}

export function Switch({ title, description, checked, onChange }: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  const id = useId();
  return (
    <label className="el-switch-row">
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-sm font-semibold">{title}</span>
        <span id={id} className="text-sm leading-relaxed text-ink-muted">{description}</span>
      </span>
      <span className="el-switch" data-selected={checked}>
        <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} aria-describedby={id} className="sr-only" />
        <span className="el-switch-thumb" aria-hidden="true" />
      </span>
    </label>
  );
}
