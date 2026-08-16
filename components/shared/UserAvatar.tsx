export function UserAvatar({
  initials,
  color = "var(--accent-purple)",
  size = "sm",
}: {
  initials: string;
  color?: string;
  size?: "xs" | "sm" | "md";
}) {
  const sizeClasses = {
    xs: "w-5 h-5 text-[9px]",
    sm: "w-7 h-7 text-[10px]",
    md: "w-8 h-8 text-[12px]",
  };

  return (
    <div
      className={`${sizeClasses[size]} rounded-full flex items-center justify-center font-bold text-white shrink-0`}
      style={{ background: color }}
    >
      {initials}
    </div>
  );
}
