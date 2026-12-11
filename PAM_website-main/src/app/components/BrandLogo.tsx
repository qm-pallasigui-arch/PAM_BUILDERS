import { cn } from "./ui/utils";

/** Preserve the PNG's transparency on every surface. */
export function BrandLogo({ className }: { className?: string }) {
  return (
    <img
      src={`${import.meta.env.BASE_URL}pam-builders-logo-v2.png`}
      alt="PAM Builders Construction Corporation"
      width={2240}
      height={1620}
      className={cn("block h-auto shrink-0 p-1 object-contain", className)}
    />
  );
}
