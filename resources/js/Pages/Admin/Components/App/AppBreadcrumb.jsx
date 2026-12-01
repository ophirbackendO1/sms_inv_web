import { Link } from "@inertiajs/react";
import useBreadcurmbs from "../../Hooks/use-breadcrumbs";
import { BiChevronRight } from "react-icons/bi";

export default function AppBreadcrumb() {
  const { breadcrumbs } = useBreadcurmbs()

  return (
    <div className="flex items-center gap-1">
      {breadcrumbs?.map((item, index) => {
        const isLastIndex = index === breadcrumbs.length - 1

        return (

          <div key={index} className="flex gap-1 items-center">
            {index > 0 && (
              <BiChevronRight className="text-muted-foreground" />
            )}

            {isLastIndex ? (
              <p className="text-sm font-bold text-primary">{item.label}</p>
            ) : (
              <Link href={item.href ?? '/admin/dashboard'} className={`text-sm font-bold text-muted-foreground hover:text-primary transition-colors`}>{item.label}</Link>
            )}
          </div>

        )
      })}
    </div>
  )
}