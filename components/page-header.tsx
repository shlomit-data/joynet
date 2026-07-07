export function PageHeader({
  kicker,
  title,
  copy,
  actions
}: {
  kicker: string;
  title: string;
  copy?: string;
  actions?: React.ReactNode;
}) {
  return (
    <header className="top-strip">
      <div>
        <p className="page-kicker">{kicker}</p>
        <h2 className="page-title">{title}</h2>
        {copy ? <p className="page-copy">{copy}</p> : null}
      </div>
      {actions ? <div className="toolbar">{actions}</div> : null}
    </header>
  );
}
