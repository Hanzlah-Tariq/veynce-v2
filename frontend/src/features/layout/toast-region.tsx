import { useEffect } from "react";
import { useUi } from "../../stores/ui";

export function ToastRegion() {
  const toast = useUi((state) => state.toast);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => useUi.setState({ toast: null }), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  // The region is always on the page, so screen readers announce what appears in it.
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-24 z-(--z-toast) flex justify-center print:hidden"
    >
      {toast && (
        <p
          key={toast.id}
          className="rounded-lg bg-text px-4 py-3 font-semibold text-surface shadow-elevation-2"
        >
          {toast.text}
        </p>
      )}
    </div>
  );
}
