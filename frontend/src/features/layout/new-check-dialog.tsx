import { useNavigate } from "@tanstack/react-router";
import type { MouseEvent } from "react";
import { clearCheck, useCheck } from "../../stores/check";
import { resetReportView, useUi } from "../../stores/ui";
import { ConfirmDialog } from "../../ui/confirm-dialog";

/** For every link that starts a check: with a report open, it asks first. */
export function askNewCheck(event: MouseEvent) {
  if (!useCheck.getState().report) return;
  event.preventDefault();
  useUi.setState({ askingNewCheck: true });
}

export function NewCheckDialog() {
  const open = useUi((state) => state.askingNewCheck);
  const navigate = useNavigate();
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={(next) => useUi.setState({ askingNewCheck: next })}
      title="Start a new check?"
      description="This clears your answers and this report from this tab. Print or save it first if you want to keep it."
      cancelLabel="Keep this report"
      confirmLabel="Start a new check"
      onConfirm={async () => {
        await navigate({ to: "/start/$step", params: { step: "1" } });
        clearCheck();
        resetReportView();
      }}
    />
  );
}
