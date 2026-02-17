import Chart from "react-apexcharts";
import { motion } from "framer-motion";
import { useGetUsersQuery } from "../../redux/api/usersApiSlice";
import {
  useGetTotalOrdersQuery,
  useGetTotalSalesByDateQuery,
  useGetTotalSalesQuery,
} from "../../redux/api/orderApiSlice";

import { useState, useEffect, useMemo } from "react";
import AdminMenu from "./AdminMenu";
import OrderList from "./OrderList";
import Loader from "../../components/Loader";

import { FiUsers } from "react-icons/fi";
import { BsBoxSeam } from "react-icons/bs";
import { HiOutlineCurrencyRupee } from "react-icons/hi2";

const StatCard = ({ label, value, loading, icon }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="
        relative overflow-hidden
        rounded-2xl border border-white/10
        bg-bg-elevated p-5 shadow-soft
      "
    >
      {/* subtle premium glow */}
      <div className="pointer-events-none absolute inset-0 bg-linear-to-br from-white/5 via-transparent to-transparent" />

      <div className="relative flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-text-muted">{label}</p>

          <h2 className="mt-2 text-2xl font-semibold text-text-primary">
            {loading ? <Loader size={20} /> : value}
          </h2>
        </div>

        <div
          className="
            flex h-11 w-11 items-center justify-center
            rounded-2xl
            bg-cyan-400/15 text-cyan-300
            border border-cyan-400/20
          "
        >
          {icon}
        </div>
      </div>
    </motion.div>
  );
};

const AdminDashboard = () => {
  const { data: sales, isLoading } = useGetTotalSalesQuery();
  const { data: customers, isLoading: loadingUsers } = useGetUsersQuery();
  const { data: orders, isLoading: loadingOrders } = useGetTotalOrdersQuery();
  const { data: salesDetail, isLoading: loadingChart } =
    useGetTotalSalesByDateQuery();

  const formattedSales = useMemo(() => {
    if (!salesDetail || salesDetail.length === 0) return [];
    return salesDetail.map((item) => ({
      x: item._id,
      y: Number(item.totalSales),
    }));
  }, [salesDetail]);

  const [state, setState] = useState({
    options: {
      chart: {
        type: "bar",
        toolbar: { show: false },
        background: "transparent",
      },
      tooltip: { theme: "dark" },
      colors: ["#22d3ee"],
      dataLabels: { enabled: false },
      grid: {
        borderColor: "rgba(255,255,255,0.08)",
        strokeDashArray: 6,
      },
      plotOptions: {
        bar: {
          borderRadius: 10,
          columnWidth: "40%",
        },
      },
      title: {
        text: "Sales Trend",
        align: "left",
        style: {
          color: "#ffffff",
          fontSize: "15px",
          fontWeight: 600,
        },
      },
      xaxis: {
        categories: [],
        labels: {
          style: { colors: "#b3b3b8", fontSize: "12px" },
        },
      },
      yaxis: {
        labels: {
          style: { colors: "#b3b3b8", fontSize: "12px" },
        },
        min: 0,
      },
    },
    series: [{ name: "Sales", data: [] }],
  });

  useEffect(() => {
    if (formattedSales.length > 0) {
      setState((prev) => ({
        ...prev,
        options: {
          ...prev.options,
          xaxis: {
            ...prev.options.xaxis,
            categories: formattedSales.map((i) => i.x),
          },
        },
        series: [
          {
            name: "Sales",
            data: formattedSales.map((i) => i.y),
          },
        ],
      }));
    }
  }, [formattedSales]);

  return (
    <>
      <AdminMenu />

      <section className="px-6 py-6 xl:ml-16">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-xl font-semibold text-text-primary">
            Admin Dashboard
          </h1>
          <p className="text-sm text-text-muted">
            Track sales, customers and order performance.
          </p>
        </div>

        {/* Stats */}
        <div className="mb-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            label="Total Sales"
            loading={isLoading}
            value={`₹ ${sales?.totalSales?.toFixed(2) || "0.00"}`}
            icon={<HiOutlineCurrencyRupee size={20} />}
          />

          <StatCard
            label="Customers"
            loading={loadingUsers}
            value={customers?.length ?? 0}
            icon={<FiUsers size={20} />}
          />

          <StatCard
            label="Orders"
            loading={loadingOrders}
            value={orders?.totalOrders ?? 0}
            icon={<BsBoxSeam size={18} />}
          />
        </div>

        {/* Chart */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="
            mb-12 overflow-hidden
            rounded-2xl border border-white/10
            bg-bg-elevated p-6 shadow-soft
          "
        >
          {loadingChart ? (
            <div className="flex min-h-[280px] items-center justify-center">
              <Loader />
            </div>
          ) : formattedSales.length === 0 ? (
            <div className="flex min-h-[280px] flex-col items-center justify-center text-center">
              <p className="text-sm font-semibold text-text-primary">
                No sales trend yet
              </p>
              <p className="mt-1 text-sm text-text-muted">
                Once orders are paid/delivered, sales will appear here.
              </p>
            </div>
          ) : (
            <Chart
              options={state.options}
              series={state.series}
              type="bar"
              height={320}
            />
          )}
        </motion.div>

        {/* Orders */}
        <div className="mt-6">
          <OrderList />
        </div>
      </section>
    </>
  );
};

export default AdminDashboard;
