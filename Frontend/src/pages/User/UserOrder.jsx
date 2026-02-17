import { Link, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useSelector } from "react-redux";
import Message from "../../components/Message";
import Loader from "../../components/Loader";
import { useGetMyOrdersQuery } from "../../redux/api/orderApiSlice";

const UserOrder = () => {
  const navigate = useNavigate();
  const { userInfo } = useSelector((state) => state.auth);

  const { data: orders = [], isLoading, error } = useGetMyOrdersQuery();

  // Guard
  useEffect(() => {
    if (!userInfo) {
      navigate("/login");
    }
  }, [userInfo, navigate]);

  if (!userInfo) return null;

  return (
    <section className="min-h-[80vh] px-4 py-8 pt-15">
      <h2 className="text-2xl font-semibold mb-6">My Orders</h2>

      {isLoading ? (
        <Loader />
      ) : error ? (
        <Message variant="danger">{error?.data?.error || error.error}</Message>
      ) : orders.length === 0 ? (
        <Message>You have not placed any orders yet.</Message>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead className="border-b border-gray-700 text-gray-400">
              <tr>
                <th className="py-3 text-left">ITEM</th>
                <th className="py-3 text-left">ORDER ID</th>
                <th className="py-3 text-left">DATE</th>
                <th className="py-3 text-left">TOTAL</th>
                <th className="py-3 text-center">PAID</th>
                <th className="py-3 text-center">DELIVERED</th>
                <th className="py-3"></th>
              </tr>
            </thead>

            <tbody>
              {orders.map((order) => (
                <tr
                  key={order._id}
                  className="border-b border-gray-800 hover:bg-[#1A1A1A]"
                >
                  <td className="py-3">
                    <img
                      src={order.orderItems[0].image}
                      alt="product"
                      className="w-16 h-16 object-cover rounded"
                    />
                  </td>

                  <td className="py-3">{order._id}</td>
                  <td className="py-3">{order.createdAt.substring(0, 10)}</td>
                  <td className="py-3">₹ {order.totalPrice}</td>

                  <td className="py-3 text-center">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        order.isPaid
                          ? "bg-green-500/20 text-green-400"
                          : "bg-red-500/20 text-red-400"
                      }`}
                    >
                      {order.isPaid ? "Paid" : "Pending"}
                    </span>
                  </td>

                  <td className="py-3 text-center">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        order.isDelivered
                          ? "bg-green-500/20 text-green-400"
                          : "bg-red-500/20 text-red-400"
                      }`}
                    >
                      {order.isDelivered ? "Delivered" : "Pending"}
                    </span>
                  </td>

                  <td className="py-3 text-right">
                    <Link
                      to={`/order/${order._id}`}
                      className="text-cyan-500 hover:underline text-sm"
                    >
                      View →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default UserOrder;
