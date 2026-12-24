import { Lock } from "lucide-react";
import type { ReactNode } from "react";

/** Short on Home. Long, in the pale-blue panel, on Upload. */
export function PrivacyNote({ variant }: { variant: "short" | "long" }) {
  if (variant === "short") {
    return (
      <Note className="text-text-secondary">
        Your PDF file never leaves your device. Only its text is sent to us.
      </Note>
    );
  }
  return (
    <div className="rounded-xl border border-secure-line bg-secure-bg px-6 py-5">
      <Note>
        <strong>Your PDF file never leaves your device.</strong> Your browser
        reads it, and only the text and your answers go to our servers. Names,
        addresses and bank details are removed before any AI sees it. Nothing is
        stored on our servers. Your answers are kept only in this browser tab
        and deleted when you close it.
      </Note>
    </div>
  );
}

function Note({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <p className={`small flex items-start gap-3 ${className}`}>
      <Lock
        aria-hidden="true"
        size={18}
        className="mt-px flex-none text-brand"
      />
      <span>{children}</span>
    </p>
  );
}
