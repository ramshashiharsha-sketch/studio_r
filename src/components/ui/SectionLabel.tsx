import { cn } from "@/lib/utils";

/** Small architectural label opening a section. */
export function SectionLabel({
  children,
  tone = "dark",
  className,
}: {
  index?: string;
  children: React.ReactNode;
  className?: string;
  tone?: "light" | "dark";
}) {
  const isLight = tone === "light";
  return (
    <p
      className={cn(
        "eyebrow inline-flex items-center gap-2.5",
        isLight ? "text-slate-light" : "text-navy",
        className,
      )}
    >
      <span
        className={cn("size-1.5 rounded-full", isLight ? "bg-white" : "bg-navy")}
        aria-hidden
      />
      {children}
    </p>
  );
}
