import { AlertDialog } from "@base-ui/react/alert-dialog";
import { Button } from "./button";

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onOpenChange: (open: boolean) => void;
};

const fade =
  "transition-opacity duration-200 ease-out data-ending-style:opacity-0 data-starting-style:opacity-0";

/** Focus starts on the cancel button and goes back to where it was on closing. */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onOpenChange,
}: ConfirmDialogProps) {
  return (
    <AlertDialog.Root open={open} onOpenChange={(next) => onOpenChange(next)}>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop
          className={`fixed inset-0 z-(--z-overlay) bg-scrim ${fade}`}
        />
        <AlertDialog.Viewport className="fixed inset-0 z-(--z-overlay) flex overflow-y-auto p-4">
          <AlertDialog.Popup
            className={`m-auto flex w-full max-w-[440px] flex-col gap-4 rounded-xl border border-border bg-surface p-8 shadow-elevation-2 outline-none ${fade}`}
          >
            <AlertDialog.Title className="h2">{title}</AlertDialog.Title>
            <AlertDialog.Description className="text-text-secondary">
              {description}
            </AlertDialog.Description>
            <div className="flex flex-wrap justify-end gap-3">
              <AlertDialog.Close render={<Button variant="secondary" />}>
                {cancelLabel}
              </AlertDialog.Close>
              <AlertDialog.Close
                render={<Button variant="destructive" />}
                onClick={onConfirm}
              >
                {confirmLabel}
              </AlertDialog.Close>
            </div>
          </AlertDialog.Popup>
        </AlertDialog.Viewport>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
