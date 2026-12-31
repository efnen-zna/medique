export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="grid min-h-dvh place-items-center px-5 py-12">
      <section className="w-full max-w-[400px]">
        <div className="mb-6 flex items-center gap-2 text-xl font-bold tracking-tight">
          <span className="grid size-9 place-items-center rounded-lg bg-[#102b36]">
            <svg
              viewBox="0 0 32 32"
              fill="#36ceb4"
              className="size-6"
              aria-hidden
            >
              <path d="M11 3a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v6H11zM11 23h10v6a2 2 0 0 1-2 2h-6a2 2 0 0 1-2-2zM1 13a2 2 0 0 1 2-2h17L10 21H3a2 2 0 0 1-2-2zM31 19a2 2 0 0 1-2 2H13l10-10h6a2 2 0 0 1 2 2z" />
            </svg>
          </span>
          Medique
        </div>
        {children}
      </section>
    </main>
  );
}
