import { statusConfig } from "@/lib/format";

interface BadgeProps {
  status: string;
  size?: "sm" | "md";
}

export function StatusBadge({ status, size = "md" }: BadgeProps) {
  const cfg = statusConfig[status] ?? { label: status, color: "text-gray-500", bg: "bg-gray-100" };
  return (
    <span
      className={[
        "inline-flex items-center rounded-full font-semibold tracking-wide",
        cfg.color,
        cfg.bg,
        size === "sm" ? "px-2.5 py-0.5 text-[10px]" : "px-3 py-1 text-xs",
      ].join(" ")}
    >
      {cfg.label}
    </span>
  );
}
