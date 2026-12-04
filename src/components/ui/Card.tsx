import type { ComponentProps, ReactNode } from "react";

export function Card({ tone = "surface", className = "", children, ...props }: ComponentProps<"div"> & { tone?: "surface" | "sunken" }) {
  return <div {...props} className={`el-card el-card--${tone} ${className}`}>{children}</div>;
}

export function StatusBadge({ children, icon, solid = false, className = "" }: {
  children: ReactNode;
  icon?: ReactNode;
  solid?: boolean;
  className?: string;
}) {
  return <span className={`el-badge ${solid ? "el-badge--solid" : ""} ${className}`}>{icon}{children}</span>;
}

export function ListRow({ icon, title, children, trailing }: { icon?: ReactNode; title: ReactNode; children?: ReactNode; trailing?: ReactNode }) {
  return (
    <div className="el-list-row">
      {icon && <span className="el-tile" aria-hidden="true">{icon}</span>}
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{title}</p>
        {children && <div className="mt-1 text-sm leading-relaxed text-ink-muted">{children}</div>}
      </div>
      {trailing && <span className="shrink-0">{trailing}</span>}
    </div>
  );
}

export function EmptyState({ icon, title, children }: { icon?: ReactNode; title: string; children: ReactNode }) {
  return (
    <Card className="flex flex-col items-center gap-3 p-8 text-center sm:p-12">
      {icon && <span className="el-tile size-14" aria-hidden="true">{icon}</span>}
      <h2 className="titre text-xl">{title}</h2>
      <div className="max-w-md text-ink-muted">{children}</div>
    </Card>
  );
}
