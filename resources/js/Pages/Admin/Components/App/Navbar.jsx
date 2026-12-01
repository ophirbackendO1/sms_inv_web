import { BiBell, BiChevronRight, BiMoon, BiSun } from "react-icons/bi";
import { useTheme } from "../../Hooks/use-theme";
import AppBreadcrumb from "./AppBreadcrumb";
import { router } from "@inertiajs/react";
import { route } from "ziggy-js";

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();

  return (
    <nav className="h-12 w-full rounded-xl p-4  flex items-center justify-between">
      <AppBreadcrumb />

      <div className="flex items-center gap-6">
        <BiBell />
        <button onClick={toggleTheme} className="active:animate-spin">
          {theme === "light" ? (
            <BiMoon />
          ) : (
            <BiSun />
          )}
        </button>

        <button onClick={() => router.get(route("admin.profile"))} className="size-8 bg-primary rounded-full text-primary-foreground font-semibold text-xs ring-2 ring-offset-1">
          PF
        </button>
      </div>
    </nav>
  )
}