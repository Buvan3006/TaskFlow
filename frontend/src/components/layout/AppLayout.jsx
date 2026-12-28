import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./SideBar";
import Topbar from "./Topbar";
import "./AppLayout.css";

function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="taskflow-layout">
      <Sidebar isOpen={sidebarOpen} onClose={closeSidebar} />

      <div className="taskflow-main">
        <Topbar onMenuClick={() => setSidebarOpen(true)} />

        <main className="taskflow-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AppLayout;