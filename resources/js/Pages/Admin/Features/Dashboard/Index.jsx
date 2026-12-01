import { useEffect } from "react";
import Card from "../../Components/Ui/Card";
import AdminLayout from "../../Layouts/AdminLayout";
import FinanceLineChart from "./Components/FinanceLineChart";
import MonthlyRegisteredSchoolsBarChart from "./Components/MonthlyRegisteredSchoolsBarChart";
import PackageUsageDonutChart from "./Components/PackageUsageDonutChart";
import Stat from "./Components/Stat";
import { BiBuilding, BiCalendarX, BiCreditCard, BiPackage, BiPlusCircle, BiSolidBox } from "react-icons/bi";
import useBreadcurmbs from "../../Hooks/use-breadcrumbs";
import { schools } from "../../Database/schools";
import { hasSchoolSoftwareAccess } from "../Contracts/libs/utils";


export default function Index() {
  const { setBreadcrumbs } = useBreadcurmbs()

  const stats = [
    { label: "Total Schools", value: schools.length, href: "/admin/schools", icon: BiBuilding },
    { label: "Total Modules", value: 10, href: "/admin/modules", icon: BiSolidBox },
    { label: "Total Packages", value: 10, href: "/admin/packages", icon: BiPackage },
    { label: "Total Plans", value: 10, href: "/admin/plans", icon: BiCreditCard },
  ]

  const contractAccess = [
    { label: "Access Enabled", value: schools.filter((school) => hasSchoolSoftwareAccess(school.id)).length },
    { label: "Access Disabled", value: schools.filter((school) => !hasSchoolSoftwareAccess(school.id)).length },
  ]

  useEffect(() => {
    setBreadcrumbs([
      { label: "Dashboard" },
    ])

    return () => setBreadcrumbs([])
  }, [setBreadcrumbs])

  return (
    <>
      <div className="grid grid-cols-12 gap-4">
        {stats.map((stat, index) => (
          <div key={index} className="col-span-3">
            <Stat stat={stat} />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-12 gap-4 items-stretch mt-4">
        <div className="col-span-9">
          <MonthlyRegisteredSchoolsBarChart />
        </div>

        <div className="col-span-3 h-full min-h-0">
          <Card
            title="Contract Access"
            description="School software access based on active contract dates"
            className="h-full flex flex-col"
          >
            <ul className="mt-3 flex flex-1 flex-col">
              {contractAccess.map((sub, index) => (
                <li
                  key={sub.label}
                  className={`flex flex-1 items-center justify-between px-2 py-3 ${index !== contractAccess.length - 1
                    ? "border-b border-border/60"
                    : ""
                    }`}
                >
                  <div className="space-y-1">
                    <h2 className="text-xs font-medium text-muted-foreground">
                      {sub.label}
                    </h2>

                    <p
                      className={`text-2xl font-bold tracking-tight tabular-nums ${sub.label === "Access Disabled"
                        ? "text-rose-500"
                        : "text-primary"
                        }`}
                    >
                      {sub.value}
                    </p>
                  </div>

                  <div
                    className={`flex size-[38px] items-center justify-center rounded-lg ${sub.label === "Access Disabled"
                      ? "bg-rose-500/10 text-rose-500"
                      : "bg-primary/10 text-primary"
                      }`}
                  >
                    {sub.label === "Access Disabled" ? (
                      <BiCalendarX size={19} />
                    ) : (
                      <BiPlusCircle size={19} />
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-4 items-stretch mt-4">
        <div className="col-span-4">
          <PackageUsageDonutChart />
        </div>

        <div className="col-span-8">
          <FinanceLineChart />
        </div>
      </div>
    </>
  )
}

Index.layout = (page) => <AdminLayout>{page}</AdminLayout>
