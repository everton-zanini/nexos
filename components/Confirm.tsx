"use client";

/** Botão de submit que pede confirmação antes. */
export default function Confirm({ msg, className, children, label }: { msg: string; className?: string; children: React.ReactNode; label?: string }) {
  return (
    <button className={className} aria-label={label} onClick={(e) => { if (!confirm(msg)) e.preventDefault(); }}>
      {children}
    </button>
  );
}
