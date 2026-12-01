import { Link } from "@inertiajs/react";
import { BiUpArrow } from "react-icons/bi";

export default function Stat({ stat }) {
  return (
    <Link href={stat.href} className="inline-block w-full max-w-sm p-4 bg-card rounded-xl shadow-sm border active:shadow-none transition-shadow">
      {/* Header */}
      <div className="flex items-center justify-between text-muted-foreground">
        <p className="text-sm tracking-wide">{stat.label}</p>
        {stat.icon && <stat.icon className="size-sm" />}
      </div>

      <h1 className="text-4xl font-semibold mt-6 text-primary">+ {stat.value}</h1>
    </Link>
  )
}