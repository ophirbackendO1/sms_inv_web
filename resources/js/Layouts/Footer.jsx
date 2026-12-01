import { FiPhoneCall, FiBriefcase } from 'react-icons/fi'
import {logo} from "../Assets/Index";

export default function Footer() {
  return (
    <footer>
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-4 text-sm text-gray-600 sm:flex-row">
        <div className="flex items-center gap-2">
          <img src={logo} alt="Ophir IT Solutions logo" className="h-8 w-auto" />
          <p>© {new Date().getFullYear()} Ophir IT Solutions.</p>
        </div>
        <a
          href="tel:+959123456789"
          className="flex items-center gap-2 font-medium text-green-800"
        >
          <FiPhoneCall className="h-4 w-4" /> Hotline: +95 9 123 456 789
        </a>
      </div>
    </footer>
  )
}