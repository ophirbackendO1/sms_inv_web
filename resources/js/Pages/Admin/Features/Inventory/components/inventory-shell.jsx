import { Link, router, usePage } from "@inertiajs/react";
import {
  BiBox,
  BiCart,
  BiChevronDown,
  BiFile,
  BiGridAlt,
  BiLayer,
  BiLineChart,
  BiListCheck,
  BiPurchaseTag,
  BiRuler,
} from "react-icons/bi";
import { LuTruck } from "react-icons/lu";
import DropdownMenu, { DropdownMenuItem } from "../../../Components/Ui/DropdownMenu";
import { INVENTORY_SUBMENUS } from "../libs/constants";

const SUBMENU_ICONS = {
  dashboard: BiGridAlt,
  catalog: BiBox,
  suppliers: LuTruck,
  purchasing: BiCart,
  adjustments: BiListCheck,
  reports: BiFile,
};

const DROPDOWN_ITEM_ICONS = {
  categories: BiLayer,
  units: BiRuler,
  products: BiPurchaseTag,
  "sales-report": BiLineChart,
  "purchase-report": BiCart,
};

export default function InventoryShell({ children }) {
  const { url } = usePage();
  const currentPath = url.split("?")[0];

  const isNavItemActive = (item) => {
    if (item.matchPrefixes) {
      return item.matchPrefixes.some((prefix) => currentPath.startsWith(prefix));
    }
    if (!item.href) return false;
    if (item.href === "/admin/inventory") {
      return currentPath === "/admin/inventory";
    }
    return currentPath.startsWith(item.href);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <BiBox size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              Inventory
            </h1>
            <p className="text-sm text-muted-foreground">
              Keep stock and part records accurate.
            </p>
          </div>
        </div>
      </div>

      <nav
        aria-label="Inventory navigation"
        className="flex flex-wrap items-center gap-1.5 rounded-xl border border-border bg-card p-2 shadow-sm"
      >
        {INVENTORY_SUBMENUS.map((item) => {
          const Icon = SUBMENU_ICONS[item.key];
          const active = isNavItemActive(item);
          const itemClasses = `inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors cursor-pointer ${
            active
              ? "bg-primary/15 text-primary"
              : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
          }`;

          if (item.items) {
            return (
              <DropdownMenu
                key={item.key}
                align="left"
                trigger={
                  <button type="button" className={itemClasses}>
                    {Icon && <Icon size={16} />}
                    <span>{item.label}</span>
                    <BiChevronDown size={16} className="opacity-70" />
                  </button>
                }
              >
                <div
                  className={
                    item.items.some((subItem) => Boolean(subItem.description))
                      ? "min-w-56"
                      : "min-w-44"
                  }
                >
                  {item.items.map((subItem) => {
                    const subActive = currentPath === subItem.href;
                    const SubIcon = DROPDOWN_ITEM_ICONS[subItem.key];
                    return (
                      <DropdownMenuItem
                        key={subItem.href}
                        onClick={() => router.visit(subItem.href)}
                        className={subActive ? "bg-primary/10 text-primary" : ""}
                      >
                        {SubIcon && <SubIcon size={16} className="shrink-0 opacity-80" />}
                        <div className="flex flex-col">
                          <span className="font-semibold">{subItem.label}</span>
                          {subItem.description && (
                            <span className="text-xs font-normal text-muted-foreground">
                              {subItem.description}
                            </span>
                          )}
                        </div>
                      </DropdownMenuItem>
                    );
                  })}
                </div>
              </DropdownMenu>
            );
          }

          if (!item.href) {
            return (
              <button key={item.key} type="button" className={itemClasses}>
                {Icon && <Icon size={16} />}
                <span>{item.label}</span>
                {item.hasCaret && <BiChevronDown size={16} className="opacity-70" />}
              </button>
            );
          }

          return (
            <Link key={item.key} href={item.href} className={itemClasses}>
              {Icon && <Icon size={16} />}
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div>{children}</div>
    </div>
  );
}
