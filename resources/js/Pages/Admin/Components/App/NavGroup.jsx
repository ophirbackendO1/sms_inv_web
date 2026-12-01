import { Link, usePage } from "@inertiajs/react"

export default function NavGroup({ group }) {
  const { url } = usePage();
  return (
    <div className="pb-4 border-b">
      <h2 className="py-2 px-4 text-xs text-muted-foreground font-semibold">{group.title}</h2>
      <ul className="space-y-1">
        {group.children.map((item, index) => {
          const isActive = url.startsWith(item.href)
          return (
            <Link key={index} href={item.href}
              className={`flex items-center  gap-2 px-4 py-2 w-full text-sm text-primary font-semibold  transition-colors ${isActive ? 'bg-primary/20 border-l-4 border-primary' : 'hover:bg-primary/20'}`}>
              {item.icon && <item.icon />}
              {item.name}</Link>
          )
        })}
      </ul>
    </div>
  )
}