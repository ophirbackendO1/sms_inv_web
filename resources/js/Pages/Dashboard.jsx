import {
  LuPackage, LuUsers, LuShoppingCart, LuCalculator, LuCircleCheckBig
} from 'react-icons/lu'
import Layout from "../Layouts/Layout"

const modules = [
  {
    id: 'hr',
    title: 'HR System',
    status: 'not_buy',
    icon: LuUsers,
    features: [
      'Staff Management',
      'Payroll',
      'Leave Request',
      'Attendance',
      'Shift / Roster Schedule',
      'Overtime Calculation',
      'Recruitment',
      'Performance Review',
      'Employee Documents',
      'Roles & Permissions',
    ],
  },
  {
    id: 'pos',
    title: 'Point of Sales System',
    status: 'not_buy',
    icon: LuShoppingCart,
    features: [
      'Point of Sales',
      'Period Discount / FOC / Promotion Plan',
      'Loyalty Program',
      'Multi Payment System',
      'Receipt Printing',
      'Hold / Resume Bill',
      'Return / Refund',
      'Table / Order Management',
      'Daily Sales Report',
      'Cashier Shift Closing',
    ],
  },
  {
    id: 'accounting',
    title: 'Accounting System',
    status: 'not_buy',
    icon: LuCalculator,
    features: [
      'Income / Expenses',
      'Invoices',
      'Financial Reports',
      'Chart of Accounts',
      'Account Receivable / Payable',
      'Bank Reconciliation',
      'Tax Management',
      'Profit & Loss Report',
      'Balance Sheet',
      'Multi Currency',
    ],
  },
]

const STATUS_STYLE = {
  buy: {
    clickable: true,
    tooltip: undefined,
    card: 'bg-white ring-gray-100 cursor-pointer hover:-translate-y-2 hover:shadow-xl hover:ring-green-200',
    circle: 'bg-green-800 group-hover:scale-110',
    title: 'text-gray-800',
    list: 'border-gray-100',
    item: 'text-gray-600',
    tick: 'text-amber-500',
  },
  permission_not_allowed: {
    clickable: false,
    tooltip: 'You do not have permission to use this module',
    card: 'bg-white ring-gray-100 cursor-not-allowed opacity-50',
    circle: 'bg-green-800',
    title: 'text-gray-800',
    list: 'border-gray-100',
    item: 'text-gray-600',
    tick: 'text-amber-500',
  },
  not_buy: {
    clickable: false,
    tooltip: 'This module has not been purchased',
    card: 'bg-gray-100 ring-gray-200 cursor-not-allowed',
    circle: 'bg-gray-400',
    title: 'text-gray-500',
    list: 'bg-gray-200/60 border-gray-300',
    item: 'text-gray-400',
    tick: 'text-gray-400',
  },
}

function ModuleCard({ title, icon: Icon, features, href, status }) {
  const s = STATUS_STYLE[status] ?? STATUS_STYLE.not_buy
  const Tag = s.clickable && href ? 'a' : 'div'
  const props = s.clickable && href ? { href, target: '_blank', rel: 'noopener noreferrer' } : {}

  return (
    <Tag
      {...props}
      aria-disabled={!s.clickable}
      title={s.tooltip}
      className={`group relative rounded-xl px-6 pt-14 pb-6 shadow-sm ring-1 transition-all duration-300 ease-out ${s.card}`}
    >
      <div
        className={`absolute -top-10 left-1/2 flex h-20 w-20 -translate-x-1/2 items-center justify-center rounded-full text-white shadow-md transition-transform duration-300 ease-out ${s.circle}`}
      >
        <Icon className="h-9 w-9 animate-icon-float" />
      </div>

      <h3 className={`text-center text-lg font-semibold ${s.title}`}>{title}</h3>

      {status === 'not_buy' && (
        <p className="mt-1 text-center text-xs font-medium text-gray-400">Not purchased</p>
      )}

      <ul className={`mt-4 space-y-3 rounded-xl border p-3 ${s.list}`}>
        {features.map((f) => (
          <li key={f} className={`flex items-center gap-3 text-sm font-medium ${s.item}`}>
            <LuCircleCheckBig className={`h-4 w-4 shrink-0 ${s.tick}`} />
            {f}
          </li>
        ))}
      </ul>
    </Tag>
  )
}

const getUserName = () => {
  try {
    return JSON.parse(localStorage.getItem('user'))?.name || ''
  } catch {
    return ''
  }
}

export default function Dashboard() {
  const name = getUserName()

  return (
    <Layout>
      <section>
        <div className="grid gap-x-5 gap-y-14 pt-14 sm:grid-cols-2 lg:grid-cols-4">
          {modules.map((m) => (
            <ModuleCard key={m.id} {...m} />
          ))}
        </div>
      </section>
    </Layout>
  )
}
