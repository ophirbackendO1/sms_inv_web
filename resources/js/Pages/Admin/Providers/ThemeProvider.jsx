import { useState } from "react";
import { ThemeContext } from "../Contexts/ThemeContext";

export const ThemeProvider = ({ value, children }) => {
  const [theme, setTheme] = useState(() => {
    if (typeof window !== "undefined") {
      localStorage.getItem("theme") || value || "light"
    }
  })

  const toggleTheme = () => {
    setTheme((prev) => prev === "light" ? "dark" : "light")
    if (typeof window !== "undefined") {
      localStorage.setItem("theme", theme)
    }
    if (theme === "light") {
      document.documentElement.classList.add("light")
      document.documentElement.classList.remove("dark")
    } else {
      document.documentElement.classList.add("dark")
      document.documentElement.classList.remove("light")
    }
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}