import Link from "next/link";

export default function PolicyPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="policy-page">
      <article className="policy-page__inner">
        <nav className="locations-page__breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">{title}</span>
        </nav>
        <header className="policy-page__header">
          <h1>{title}</h1>
          <p>Last updated 15 December 2026</p>
        </header>
        <div className="policy-page__content">{children}</div>
      </article>
    </main>
  );
}
