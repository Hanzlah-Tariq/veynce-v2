import { Switch } from "@base-ui/react/switch";
import { Moon, Sun } from "lucide-react";
import { toggleTheme, useUi } from "../../stores/ui";

export const iconButtonClass =
  "inline-flex h-11 min-w-11 items-center justify-center rounded-lg border border-border bg-surface transition-colors ease-out hover:bg-bg-subtle";

/** An icon button in the header, a switch in the phone menu. */
export function ThemeToggle({ variant }: { variant: "icon" | "switch" }) {
  const dark = useUi((state) => state.dark);

  if (variant === "icon") {
    const Icon = dark ? Sun : Moon;
    return (
      <button
        type="button"
        aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
        onClick={toggleTheme}
        className={iconButtonClass}
      >
        <Icon aria-hidden="true" size={20} />
      </button>
    );
  }
  return (
    <Switch.Root
      nativeButton
      render={<button type="button" />}
      checked={dark}
      onCheckedChange={toggleTheme}
      className="group flex min-h-12 w-full items-center justify-between gap-4 text-left font-medium"
    >
      Dark mode
      <span className="h-8 w-13 flex-none rounded-full border-2 border-border-input bg-bg-subtle p-0.5 transition-colors ease-out group-data-checked:border-brand group-data-checked:bg-brand">
        <Switch.Thumb className="block size-6 rounded-full bg-text-secondary transition-[translate,background-color] duration-150 ease-out data-checked:translate-x-5 data-checked:bg-on-brand" />
      </span>
    </Switch.Root>
  );
}
