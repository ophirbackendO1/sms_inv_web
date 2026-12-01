import { usePage } from "@inertiajs/react";
import Navbar from "../Components/App/Navbar";
import Sidebar from "../Components/App/Sidebar";
import BreadcrumbProvider from "../Providers/BreadcrumbProvider";
import { ThemeProvider } from "../Providers/ThemeProvider";
import { useLayoutEffect, useRef } from "react";
import DeleteConfirmationProvider from "../Providers/DeleteConfirmationProvider";
import { toast, ToastContainer } from "react-toastify";

export default function AdminLayout({ children }) {
  const { url } = usePage()
  const mainRef = useRef(null)

  useLayoutEffect(() => {
    mainRef.current?.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    })
  }, [url])

  return (
    <BreadcrumbProvider>
      <ThemeProvider>
        <DeleteConfirmationProvider>
          <div className="flex h-screen flex-col overflow-hidden p-2 bg-card">
            <div className="flex min-h-0 flex-1 gap-2">
              <div className="w-52 shrink-0 overflow-hidden rounded-lg">
                <Sidebar />
              </div>

              <main ref={mainRef} className="relative min-h-0 min-w-0 flex-1 overflow-y-auto shadow-sm border border-border rounded-xl hide-scrollbar bg-card">
                <div className="p-2 bg-card/50 backdrop-blur-xl sticky top-0 left-0 w-full z-50">
                  <Navbar />
                </div>
                <div className="p-4">
                  {children}
                </div>
              </main>
            </div>
            <ToastContainer />
          </div>
        </DeleteConfirmationProvider>
      </ThemeProvider>
    </BreadcrumbProvider>
  );
}