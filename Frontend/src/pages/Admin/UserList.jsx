import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FaTrash, FaEdit, FaCheck, FaTimes } from "react-icons/fa";
import Message from "../../components/Message";
import Loader from "../../components/Loader";
import {
  useDeleteUserMutation,
  useGetUsersQuery,
  useUpdateUserMutation,
} from "../../redux/api/usersApiSlice";
import { toast } from "react-toastify";
import AdminMenu from "./AdminMenu";

const UserList = () => {
  const { data: users, refetch, isLoading, error } = useGetUsersQuery();

  const [deleteUser] = useDeleteUserMutation();
  const [updateUser] = useUpdateUserMutation();

  const [editableUserId, setEditableUserId] = useState(null);
  const [editableUserName, setEditableUserName] = useState("");
  const [editableUserEmail, setEditableUserEmail] = useState("");

  useEffect(() => {
    refetch();
  }, [refetch]);

  const deleteHandler = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      await deleteUser(id);
      toast.success("User deleted");
      refetch();
    } catch (err) {
      toast.error(err?.data?.message || err.error);
    }
  };

  const toggleEdit = (id, username, email) => {
    setEditableUserId(id);
    setEditableUserName(username);
    setEditableUserEmail(email);
  };

  const updateHandler = async (id) => {
    try {
      await updateUser({
        userId: id,
        username: editableUserName,
        email: editableUserEmail,
      });
      toast.success("User updated");
      setEditableUserId(null);
      refetch();
    } catch (err) {
      toast.error(err?.data?.message || err.error);
    }
  };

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
          <h1 className="text-lg font-semibold text-text-primary">Users</h1>
          <p className="text-sm text-text-muted">Manage registered users</p>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-lg bg-bg-elevated shadow-soft">
          <table className="w-full text-sm border-collapse">
            <thead className="border-b border-white/10 text-text-muted">
              <tr>
                <th className="px-4 py-3 text-left">ID</th>
                <th className="px-4 py-3 text-left">Name</th>
                <th className="px-4 py-3 text-left">Email</th>
                <th className="px-4 py-3 text-left">Admin</th>
                <th className="px-4 py-3 text-right"></th>
              </tr>
            </thead>

            <tbody>
              {users.map((user) => (
                <motion.tr
                  key={user._id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="border-b border-white/5 hover:bg-white/5"
                >
                  <td className="px-4 py-3 text-xs text-text-secondary">
                    {user._id}
                  </td>

                  {/* Username */}
                  <td className="px-4 py-3">
                    {editableUserId === user._id ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={editableUserName}
                          onChange={(e) => setEditableUserName(e.target.value)}
                          className="
                            rounded-md border border-white/10
                            bg-bg-elevated px-2 py-1
                            text-text-primary
                          "
                        />
                        <button
                          onClick={() => updateHandler(user._id)}
                          className="btn-primary"
                        >
                          <FaCheck />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        {user.username}
                        <button
                          onClick={() =>
                            toggleEdit(user._id, user.username, user.email)
                          }
                          className="btn-primary"
                        >
                          <FaEdit />
                        </button>
                      </div>
                    )}
                  </td>

                  {/* Email */}
                  <td className="px-4 py-3">
                    {editableUserId === user._id ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="email"
                          value={editableUserEmail}
                          onChange={(e) => setEditableUserEmail(e.target.value)}
                          className="
                            rounded-md border border-white/10
                            bg-bg-elevated px-2 py-1
                            text-text-primary
                          "
                        />
                        <button
                          onClick={() => updateHandler(user._id)}
                          className="btn-primary"
                        >
                          <FaCheck />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <a
                          href={`mailto:${user.email}`}
                          className="text-text-secondary hover:text-text-primary"
                        >
                          {user.email}
                        </a>
                        <button
                          onClick={() =>
                            toggleEdit(user._id, user.username, user.email)
                          }
                          className="btn-primary"
                        >
                          <FaEdit />
                        </button>
                      </div>
                    )}
                  </td>

                  {/* Admin */}
                  <td className="px-4 py-3">
                    {user.isAdmin ? (
                      <FaCheck className="text-green-400" />
                    ) : (
                      <FaTimes className="text-red-400" />
                    )}
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-3 text-right">
                    {!user.isAdmin && (
                      <button
                        onClick={() => deleteHandler(user._id)}
                        className="
                          rounded-md bg-danger px-3 py-2
                          text-white transition-all
                          hover:opacity-90
                        "
                      >
                        <FaTrash />
                      </button>
                    )}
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

export default UserList;
