import { apiSlice } from "./apiSlice";
import { ORDERS_URL } from "../constants";

export const orderApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    createOrder: builder.mutation({
      query: (order) => ({
        url: ORDERS_URL,
        method: "POST",
        body: order,
      }),
    }),

    getOrderDetails: builder.query({
      query: (id) => ({
        url: `${ORDERS_URL}/${id}`,
      }),
    }),

    // ✅ Razorpay create order
    createRazorpayOrder: builder.mutation({
      query: (orderId) => ({
        url: `${ORDERS_URL}/${orderId}/razorpay/create`,
        method: "POST",
      }),
    }),

    // ✅ Razorpay verify
    verifyRazorpayPayment: builder.mutation({
      query: ({ orderId, details }) => ({
        url: `${ORDERS_URL}/${orderId}/razorpay/verify`,
        method: "POST",
        body: details,
      }),
    }),

    // COD confirm (optional)
    confirmCODOrder: builder.mutation({
      query: (orderId) => ({
        url: `${ORDERS_URL}/${orderId}/cod/confirm`,
        method: "PUT",
      }),
    }),

    getMyOrders: builder.query({
      query: () => ({
        url: `${ORDERS_URL}/mine`,
      }),
      keepUnusedDataFor: 5,
    }),

    getOrders: builder.query({
      query: () => ({
        url: ORDERS_URL,
      }),
    }),

    deliverOrder: builder.mutation({
      query: (orderId) => ({
        url: `${ORDERS_URL}/${orderId}/deliver`,
        method: "PUT",
      }),
    }),

    getTotalOrders: builder.query({
      query: () => `${ORDERS_URL}/total-orders`,
    }),

    getTotalSales: builder.query({
      query: () => `${ORDERS_URL}/total-sales`,
    }),

    getTotalSalesByDate: builder.query({
      query: () => `${ORDERS_URL}/total-sales-by-date`,
    }),
    updateOrderStatus: builder.mutation({
      query: ({ orderId, orderStatus, note }) => ({
        url: `${ORDERS_URL}/${orderId}/status`,
        method: "PUT",
        body: { orderStatus, note },
      }),
    }),
        
  }),
});

export const {
  useGetTotalOrdersQuery,
  useGetTotalSalesQuery,
  useGetTotalSalesByDateQuery,

  useCreateOrderMutation,
  useGetOrderDetailsQuery,

  useCreateRazorpayOrderMutation,
  useVerifyRazorpayPaymentMutation,
  useConfirmCODOrderMutation,

  useGetMyOrdersQuery,
  useDeliverOrderMutation,
  useGetOrdersQuery,

  useUpdateOrderStatusMutation
} = orderApiSlice;
