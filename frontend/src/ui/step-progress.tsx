type StepProgressProps = { step: number; total: number; label: string };

export function StepProgress({ step, total, label }: StepProgressProps) {
  return (
    <p className="font-medium text-text-secondary">
      Step {step} of {total}: {label}
    </p>
  );
}
