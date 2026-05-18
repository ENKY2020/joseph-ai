function PageHeader({ eyebrow, title, description, actionLabel }) {
  return (
    <section className="page-header">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>

      {actionLabel && (
        <button type="button" className="page-header-btn">
          {actionLabel}
        </button>
      )}
    </section>
  );
}

export default PageHeader;