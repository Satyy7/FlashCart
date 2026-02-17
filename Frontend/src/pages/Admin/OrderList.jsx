import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Message from "../../components/Message";
import Loader from "../../components/Loader";
import { useGetOrdersQuery } from "../../redux/api/orderApiSlice";
import AdminMenu from "./AdminMenu";

const StatusBadge = ({ active, activeText, inactiveText }) => {
  return (
    <span
      className={`
        inline-flex min-w-24 justify-center rounded-full px-3 py-1 text-xs font-medium
        ${
          active
            ? "bg-green-500/15 text-green-400"
            : "bg-red-500/15 text-red-400"
        }
      `}
    >
      {active ? activeText : inactiveText}
    </span>
  );
};

const OrderList = () => {
  const { data: orders, isLoading, error } = useGetOrdersQuery();

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader />
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-6 py-6 xl:ml-16">
        <Message variant="error">{error?.data?.message || error.error}</Message>
      </div>
    );
  }

  return (
    <>
      <AdminMenu />

      <section className="px-6 py-6 xl:ml-16">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-lg font-semibold text-text-primary">Orders</h1>
          <p className="text-sm text-text-muted">
            View and manage customer orders
          </p>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-lg bg-bg-elevated shadow-soft">
          <table className="w-full border-collapse text-sm">
            <thead className="border-b border-white/10">
              <tr className="text-left text-text-muted">
                <th className="px-4 py-3">Item</th>
                <th className="px-4 py-3">Order ID</th>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Paid</th>
                <th className="px-4 py-3">Delivered</th>
                <th className="px-4 py-3 text-right"></th>
              </tr>
            </thead>

            <tbody>
              {orders.map((order) => (
                <motion.tr
                  key={order._id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="border-b border-white/5 hover:bg-white/5"
                >
                  <td className="px-4 py-3">
                    <img
                      src={order.orderItems[0].image}
                      alt={order._id}
                      className="h-12 w-12 rounded-md object-cover"
                    />
                  </td>

                  <td className="px-4 py-3 text-xs text-text-secondary">
                    {order._id}
                  </td>

                  <td className="px-4 py-3">{order.user?.username || "N/A"}</td>

                  <td className="px-4 py-3 text-text-secondary">
                    {order.createdAt?.substring(0, 10) || "N/A"}
                  </td>

                  <td className="px-4 py-3 font-medium text-text-primary">
                    ₹ {order.totalPrice}
                  </td>

                  <td className="px-4 py-3">
                    <StatusBadge
                      active={order.isPaid}
                      activeText="Completed"
                      inactiveText="Pending"
                    />
                  </td>

                  <td className="px-4 py-3">
                    <StatusBadge
                      active={order.isDelivered}
                      activeText="Completed"
                      inactiveText="Pending"
                    />
                  </td>

                  <td className="px-4 py-3 text-right">
                    <Link
                      to={`/order/${order._id}`}
                      className="
                        inline-flex items-center gap-1
                        text-sm text-accent
                        transition-colors hover:text-text-primary
                      "
                    >
                      View →
                    </Link>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
};

export default OrderList;
