export default function PageHeader({ title, description}) {
  return (
    <header className="px-2 rounded-lg flex items-center justify-between">
      <div>
        <h2 className="text-2xl font-bold">{title ?? "Page"}</h2>
        <p className="text-sm text-muted-foreground">{description ?? "Description"}</p>
      </div>
    </header>
  )
}