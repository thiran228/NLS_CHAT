import { clsx } from "clsx";

type BadgeVariant = "default" | "success" | "warning" | "danger" | "info";

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

const styles: Record<BadgeVariant, string> = {
  default: "bg-gray-100 text-gray-700",
  success: "bg-green-50 text-green-700",
  warning: "bg-amber-50 text-amber-700",
  danger: "bg-red-50 text-red-700",
  info: "bg-blue-50 text-blue-700",
};

export default function Badge({ variant = "default", children, className }: BadgeProps) {
  return (
    <span className={clsx("inline-flex items-center text-xs font-medium px-2.5 py-0.5 rounded-full", styles[variant], className)}>
      {children}
    </span>
  );
}
