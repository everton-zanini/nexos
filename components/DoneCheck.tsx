"use client";
import { useOptimistic, startTransition } from "react";
import { toggleDone } from "@/app/actions";

export default function DoneCheck({ id, done, title }: { id: number; done: boolean; title: string }) {
  const [checked, set] = useOptimistic(done);
  return (
    <input
      type="checkbox"
      className="check"
      aria-label={`Concluir: ${title}`}
      checked={checked}
      onChange={(e) => {
        const v = e.target.checked;
        startTransition(async () => {
          set(v);
          await toggleDone(id, v);
        });
      }}
    />
  );
}
