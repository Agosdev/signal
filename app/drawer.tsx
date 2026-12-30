import { useEffect, useRef, useMemo } from "react";
import { X } from "lucide-react";
import { observations, feedback, type Entry } from "./data";
import { toggle, priorities, type Opportunity } from "./domain";
type Observation = (typeof observations)[number];
export type Panel = Entry | Observation | Opportunity;
function Drawer({
  close,
  children,
}: {
  close: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!,
      trigger = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      if (trigger instanceof HTMLElement) trigger.focus();
    };
  }, []);
  return (
    <dialog ref={ref} aria-labelledby="detail" onCancel={close}>
      <button
        className="close"
        type="button"
        aria-label="Close"
        onClick={close}
      >
        <X />
      </button>
      {children}
    </dialog>
  );
}

export function EvidenceDrawer({
  panel,
  open,
  ids,
  select,
  error,
  submit,
}: {
  panel: Panel;
  open: (p: Panel | null) => void;
  ids: string[];
  select: (ids: string[]) => void;
  error: string;
  submit: (e: React.FormEvent, item: Opportunity) => void;
}) {
  const evidence = "ids" in panel ? panel.ids : null;
  const groups = useMemo(
    () =>
      [feedback, observations].map((group) =>
        group.filter((r) => evidence?.includes(r.id)),
      ),
    [evidence],
  );
  return (
    <Drawer close={() => open(null)}>
      {"text" in panel ? (
        <>
          <h2 id="detail">
            {"brand" in panel ? panel.brand : "Customer feedback"}
          </h2>
          <p>
            {panel.id} · {panel.topic}
          </p>
          <blockquote>{panel.text}</blockquote>
          <p>
            {"brand" in panel
              ? "Simulated product walkthrough · December 2026 · No outcome data."
              : [panel.date, panel.source, panel.tone].join(" · ")}
          </p>
          <button
            className="primary"
            onClick={() => {
              select(toggle(ids, panel.id));
              open(null);
            }}
          >
            {ids.includes(panel.id) ? "Remove evidence" : "Select evidence"}
          </button>
        </>
      ) : (
        <form onSubmit={(e) => submit(e, panel)}>
          <h2 id="detail">{panel.id ? "Edit" : "Create"} opportunity</h2>
          <p className="hint">
            Include a title, finding, recommendation and at least one customer
            comment.
          </p>
          {(["title", "finding", "recommendation", "limitations"] as const).map(
            (key) => {
              const Field = key === "title" ? "input" : "textarea";
              return (
                <label key={key}>
                  {key[0].toUpperCase() + key.slice(1)}
                  {key === "limitations" ? " (optional)" : ""}
                  <Field
                    required={key !== "limitations"}
                    value={panel[key]}
                    onChange={(e) => open({ ...panel, [key]: e.target.value })}
                  />
                </label>
              );
            },
          )}
          <label>
            Priority
            <select
              value={panel.priority}
              onChange={(e) => open({ ...panel, priority: e.target.value })}
            >
              {priorities.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
          {groups.map((group, i) => (
            <details key={i} open>
              <summary>
                {i ? "Market" : "Customer"} evidence ({group.length})
              </summary>
              {group.map((r) => (
                <p key={r.id}>
                  <b>{"brand" in r ? r.brand : r.id}</b> · {r.topic} · {r.text}{" "}
                  <button
                    type="button"
                    className="remove"
                    aria-label={"Remove " + r.id}
                    disabled={!i && group.length === 1}
                    onClick={() =>
                      open({ ...panel, ids: toggle(panel.ids, r.id) })
                    }
                  >
                    Remove
                  </button>
                </p>
              ))}
            </details>
          ))}
          {error && <p role="alert">{error}</p>}
          <div className="save">
            <button
              className="primary"
              disabled={
                ![panel.title, panel.finding, panel.recommendation].every((s) =>
                  s.trim(),
                )
              }
            >
              Save opportunity
            </button>
          </div>
        </form>
      )}
    </Drawer>
  );
}
