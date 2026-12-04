"use client";

import { ChoiceGroup, Switch } from "@/components/ui/ChoiceGroup";

export function Choix<T extends string>(props: {
  label: string;
  aide?: string;
  valeur: T;
  options: { id: T; label: string; detail?: string }[];
  onChange: (v: T) => void;
  taille?: "sm" | "md";
}) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-semibold">{props.label}</span>
      {props.aide && <p className="text-sm leading-relaxed text-ink-muted">{props.aide}</p>}
      <ChoiceGroup
        label={props.label}
        value={props.valeur}
        options={props.options.map((o) => ({ value: o.id, label: <span>{o.label}{o.detail && <span className="mt-1 block text-xs font-normal">{o.detail}</span>}</span> }))}
        onChange={(value) => { if (value !== null) props.onChange(value); }}
      />
    </div>
  );
}

export function Interrupteur(props: { titre: string; detail: string; actif: boolean; onChange: (v: boolean) => void }) {
  return <Switch title={props.titre} description={props.detail} checked={props.actif} onChange={props.onChange} />;
}
