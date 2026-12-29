import { useState, useEffect } from "react";
import StudentNavbar from "./../components/student/StudentNavbar"
import StudentSidebar from "./../components/student/StudentSidebar"
import { Outlet } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function StudentLayout() {
  const { user } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const studentName = user?.name || "Student";

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  // Auto-close sidebar on desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsSidebarOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className="font-roboto">
      <StudentNavbar
        toggleSidebar={toggleSidebar}
        studentName={studentName}
      />

      <div className="flex pt-16 sm:pt-[72px]">
        <StudentSidebar
          isSidebarOpen={isSidebarOpen}
          toggleSidebar={toggleSidebar}
        />

        <main className="flex-1 min-w-0 p-4 sm:p-6 min-h-[calc(100vh-64px)] sm:min-h-[calc(100vh-72px)] overflow-auto bg-gray-100 lg:ml-80 transition-all duration-300">
          <Outlet context={{studentName}}/>
        </main>
      </div>
    </div>
  );
}
