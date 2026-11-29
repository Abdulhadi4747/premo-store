// Shared layout for About, Returns, Privacy and Terms pages
export default function InfoPage({ title, lead, updated, children }) {
  return (
    <div className="page max-w-4xl py-8">
      <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
      {updated && <p className="mt-1.5 text-sm text-muted">Last updated: November 2026</p>}
      {lead && <p className="mt-3 max-w-2xl text-lg text-muted">{lead}</p>}
      <div className="doc">{children}</div>
    </div>
  );
}
