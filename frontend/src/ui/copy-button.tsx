import { Copy } from "lucide-react";
import type { ComponentProps } from "react";
import { showToast } from "../stores/ui";
import { Button } from "./button";

type CopyButtonProps = {
  text: string;
  label: string;
  /** Added for screen readers when several buttons have the same label. */
  srLabel?: string;
  variant?: ComponentProps<typeof Button>["variant"];
  className?: string;
};

export function CopyButton({
  text,
  label,
  srLabel,
  variant = "secondary",
  className,
}: CopyButtonProps) {
  return (
    <Button
      variant={variant}
      className={className}
      size="md"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        showToast("Copied");
      }}
    >
      <Copy aria-hidden="true" size={16} />
      <span>
        {label}
        {srLabel && <span className="sr-only"> {srLabel}</span>}
      </span>
    </Button>
  );
}
