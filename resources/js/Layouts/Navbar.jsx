import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { router } from "@inertiajs/react";
import { LuChevronDown, LuSettings, LuLogOut } from "react-icons/lu";
import { boy, girl, kzgLogo } from "../Assets/Index";

const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user")) || null;
  } catch {
    return null;
  }
};

function Avatar({ user, className }) {
  const src = user.avatar || (user.gender === "female" ? girl : boy);
  return (
    <img src={src} alt={user.name} className={`${className} object-cover`} />
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [user] = useState(
    () => getStoredUser() || { name: "Guest", role: "", email: "" }
  );
  const ref = useRef(null);

  const details = [user.email, user.phone].filter(Boolean);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await axios.post("/logout");
    } finally {
      localStorage.removeItem("user");
      localStorage.removeItem("sessionId");
      router.visit("/");
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          {/* <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-800 font-bold text-white">
            KZG
          </div> */}
          <img src={kzgLogo} alt="Ophir IT Solutions logo" className="h-10 w-auto" />
          <span className="text-lg font-semibold text-lg text-gray-900">{user.company.company_name}</span>
        </div>

        <div className="relative" ref={ref}>
          <div className="flex gap-2">
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
              className="flex items-center gap-2 rounded-full border border-gray-100 py-1 pr-3 pl-1 transition hover:bg-gray-100"
            >
              <Avatar user={user} className="h-8 w-8 rounded-full" />
              <span className="hidden text-sm font-medium text-gray-800 sm:block">
                {user.name}
              </span>
              <LuChevronDown
                className={`h-4 w-4 text-gray-500 transition-transform ${open ? "rotate-180" : ""}`}
              />
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="flex items-center justify-center gap-2 rounded-full bg-white px-3 py-1 text-sm font-medium text-gray-700 ring-1 ring-gray-200 transition hover:bg-gray-100"
            >
              <LuSettings className="h-4 w-4" />
            </button>
          </div>

          <div
            className={`absolute right-0 z-40 mt-4 w-80 origin-top-right overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-black/5 transition duration-300 ease-out ${
              open
                ? "visible scale-100 opacity-100"
                : "invisible scale-95 opacity-0"
            }`}
          >
            <div className="mt-3 flex flex-col items-center px-4 text-center">
              <Avatar
                user={user}
                className="h-20 w-20 rounded-full shadow-md ring-4 ring-white"
              />
              <p className="mt-2 text-base font-bold text-gray-900">
                {user.name}
              </p>
              {user.role && (
                <span className="mt-1 rounded-full bg-green-50 px-3 py-0.5 text-xs font-medium text-green-800">
                  {user.role}
                </span>
              )}
            </div>

            <ul className="mt-4 space-y-1 px-2">
              {details.map((value) => (
                <li key={value} className="min-w-0">
                  <p className="mt-1 truncate px-3 text-sm font-medium text-gray-800">
                    {value}
                  </p>
                </li>
              ))}
            </ul>

            <div className="mt-3 w-full border-t border-gray-100 bg-gray-50 p-3">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-500/20 px-3 py-2 text-sm font-medium ring-red-100 transition hover:bg-red-100"
              >
                <LuLogOut className="h-4 w-4" /> Logout
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
