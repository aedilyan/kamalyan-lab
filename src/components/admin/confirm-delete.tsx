"use client";

import { useState, useTransition } from "react";
import { Icon } from "@/components/icons";

export function ConfirmDelete({
  action,
  label = "Delete",
  message = "Delete this item? This cannot be undone.",
  compact = false,
}: {
  action: () => Promise<void>;
  label?: string;
  message?: string;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [isPending, start] = useTransition();

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={
          compact
            ? "text-faint transition-colors hover:text-red"
            : "btn btn-ghost border-red/30 text-red hover:border-red/60"
        }
        title={label}
      >
        {compact ? <Icon.x width={16} /> : label}
      </button>

      {open && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-background/80 p-4 backdrop-blur-sm">
          <div className="card w-full max-w-sm p-6">
            <p className="mono-label text-red">Confirm delete</p>
            <p className="mt-2 text-sm text-muted">{message}</p>
            <div className="mt-6 flex gap-3">
              <button onClick={() => setOpen(false)} className="btn btn-ghost flex-1" disabled={isPending}>
                Cancel
              </button>
              <button
                onClick={() => start(() => action().then(() => setOpen(false)))}
                disabled={isPending}
                className="btn btn-primary flex-1 !bg-red !text-white"
              >
                {isPending ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
