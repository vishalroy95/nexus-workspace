export default function PagePlaceholder({ title, description }) {
  return (
    <section className="page-intro">
      <div className="page-intro__eyebrow">NEXUS WORKSPACE</div>
      <h1>{title}</h1>
      <p>{description}</p>
    </section>
  )
}
