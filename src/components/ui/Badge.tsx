import { type ReactNode } from "react";

interface BadgeProps {
  variant:
    | "new"
    | "used"
    | "approved"
    | "pending"
    | "rejected"
    | "sold"
    | "admin"
    | "seller"
    | "buyer";
  children: ReactNode;
}

export function Badge({ variant, children }: BadgeProps) {
  return <span className={`badge badge-${variant}`}>{children}</span>;
}
