import { useState } from "react";
import AdminSidebar from "../../components/admin/AdminSidebar";
import DashboardHome from "../customer/DashboardHome";
import AdminProducts from "./AdminProducts";
import AdminOrders from "./AdminOrders";
import Customers from "./Customers";
import Analytics from "./Analytics";
import AdminInquiries from "./AdminInquiries";
import "./admin.css";

export default function AdminDashboard() {
  const [page, setPage] = useState("dashboard");

  const PAGE_MAP = {
    dashboard: <DashboardHome setPage={setPage} />,
    products: <AdminProducts />,
    orders: <AdminOrders />,
    customers: <Customers />,
    analytics: <Analytics />,
    inquiries: <AdminInquiries />,
  };

  return (
    <div className="admin-layout">
      <AdminSidebar page={page} setPage={setPage} />
      <div className="admin-content">
        {PAGE_MAP[page] || <DashboardHome setPage={setPage} />}
      </div>
    </div>
  );
}
