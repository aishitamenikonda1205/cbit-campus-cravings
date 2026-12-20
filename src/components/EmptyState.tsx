import type { ReactNode } from "react";

export function EmptyState({ title, text, action }: { title: string; text: string; action: ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col items-center px-4 py-20 text-center sm:px-6">
      <h1 className="text-3xl font-extrabold">{title}</h1>
      <p className="mt-3 text-muted-foreground">{text}</p>
      <div className="mt-6">{action}</div>
    </main>
  );
}
