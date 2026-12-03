import { useEffect, useRef } from "react";
import type { RefObject } from "react";
import { Check } from "lucide-react";
import { absenceSites } from "./demoData";
import type { Visit } from "./scheduling";

type CompletionDialogProps = {
  visits: Visit[];
  onDismiss: () => void;
  returnFocusRef: RefObject<HTMLButtonElement | null>;
};

export function CompletionDialog({
  visits,
  onDismiss,
  returnFocusRef,
}: CompletionDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const otherOpen = visits.filter(
    (visit) => !visit.person && !absenceSites.includes(visit.site),
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    buttonRef.current?.focus();

    return () => {
      if (dialog.open && typeof dialog.close === "function") dialog.close();
      // Put keyboard focus back where the supervisor can undo the last change.
      returnFocusRef.current?.focus();
    };
  }, [returnFocusRef]);

  return (
    <dialog
      ref={dialogRef}
      className="completion-dialog"
      aria-modal="true"
      aria-labelledby="completion-title"
      aria-describedby="completion-description"
      onCancel={(event) => {
        event.preventDefault();
        onDismiss();
      }}
    >
      <div className="completion-icon" aria-hidden="true">
        <Check size={30} strokeWidth={2.5} />
      </div>
      <span className="label">VALMISTA TULI</span>
      <h2 id="completion-title">Hyvää työtä!</h2>
      <p id="completion-description">
        Sannan kaikki kolme käyntiä on järjestetty.
      </p>
      <p className="completion-open">
        {otherOpen.length
          ? `Muut avoimet käynnit: ${otherOpen.map((visit) => visit.site).join(", ")}.`
          : "Muita avoimia käyntejä ei ole."}
      </p>
      <button
        ref={buttonRef}
        className="primary completion-button"
        onClick={onDismiss}
      >
        Jatka aikatauluun
      </button>
    </dialog>
  );
}
