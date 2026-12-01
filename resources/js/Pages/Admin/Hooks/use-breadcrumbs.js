import { useContext } from "react";
import { BreadcrumbContext } from "../Contexts/BreadcrumbContext";

export default function useBreadcurmbs() {
  const context = useContext(BreadcrumbContext)

  if (!context) {
    throw new Error("useBreadcurmbs() must be used under BreadcrumbProvider.")
  }

  return context
}