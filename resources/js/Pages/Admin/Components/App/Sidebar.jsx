import { BiBox, BiBuilding, BiBuildingHouse, BiCard, BiChart, BiCreditCard, BiDollar, BiGrid, BiLayout, BiMoney, BiPackage, BiSolidDashboard, BiUser } from "react-icons/bi"
import NavGroup from "./NavGroup"
import { TbFileInvoice } from "react-icons/tb"
import { PiBuildingApartment } from "react-icons/pi"
import { LiaFileContractSolid } from "react-icons/lia"
import { route } from "ziggy-js"

export default function Sidebar() {
  const navGroups = [
    {
      title: "Overview",
      children: [
        { name: "Dashboard", href: "/admin/dashboard", icon: BiChart },
      ]
    },
    {
      title: "Customers Management",
      children: [
        { name: "Schools", href: "/admin/schools", icon: PiBuildingApartment },
        { name: "Users", href: "/admin/users", icon: BiUser },
      ]
    },
    {
      title: "Business Management",
      children: [
        { name: "Packages", href: "/admin/packages", icon: BiPackage },
        { name: "Contracts", href: "/admin/contracts", icon: LiaFileContractSolid },
      ]
    },
    {
      title: "Finance Management",
      children: [
        { name: "Invoices", href: "/admin/invoices", icon: TbFileInvoice },
        { name: "Payments", href: "/admin/payments", icon: BiDollar }
      ]
    },
    {
      title: "Inventory Management",
      children: [
        { name: "Inventory", href: "/admin/inventory", icon: BiBox },
      ]
    }
  ]
  return (
    <aside className="h-full min-h-0 overflow-y-auto overflow-x-hidden space-y-2 hide-scrollbar">
      <div className="flex items-center gap-2.5 px-3 py-3 mb-2">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <PiBuildingApartment size={20} />
        </div>

        <div className="min-w-0">
          <h1 className="text-sm font-bold tracking-tight text-foreground leading-tight">
            School Management
          </h1>
          <p className="text-[10px] text-muted-foreground">
            Owner Dashboard
          </p>
        </div>
      </div>
      {navGroups.map((group, index) => (
        <NavGroup key={index} group={group} />
      ))}
    </aside>
  )
}
