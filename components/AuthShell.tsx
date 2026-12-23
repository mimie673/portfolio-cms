import JacarandaTree from "./JacarandaTree";

export default function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-ink p-12 text-petal lg:flex lg:flex-col lg:justify-between">
        <span className="relative z-10 font-display text-[22px]">MIMIE</span>

        <JacarandaTree className="absolute -right-16 top-10 w-115 opacity-90" />

        <div className="relative z-10">
          <h2 className="max-w-[11em] font-display text-[44px] leading-[1.15]">
            Everything on my site, edited from one place.
          </h2>
          <p className="mt-3.5 max-w-[26em] text-bloom">
            Update projects, write a post, and publish when it&apos;s
            ready. Nothing goes live until i let it.
          </p>
        </div>
      </aside>

      <main className="grid place-items-center bg-petal px-6 py-12">
        {children}
      </main>
    </div>
  );
}