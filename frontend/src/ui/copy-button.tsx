import { Copy } from "lucide-react";
import { showToast } from "../stores/ui";
import { Button } from "./button";

type CopyButtonProps = {
  text: string;
  label: string;
  /** Added for screen readers when several buttons have the same label. */
  srLabel?: string;
};

export function CopyButton({ text, label, srLabel }: CopyButtonProps) {
  return (
    <Button
      variant="secondary"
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
