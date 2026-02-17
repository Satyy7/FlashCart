import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { Link, useNavigate } from "react-router-dom";

import Loader from "../../components/Loader";
import { useProfileMutation } from "../../redux/api/usersApiSlice";
import { setCredentials } from "../../redux/features/auth/authSlice";

const Profile = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { userInfo } = useSelector((state) => state.auth);

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [updateProfile, { isLoading }] = useProfileMutation();

  // Guard
  useEffect(() => {
    if (!userInfo) {
      navigate("/login");
      return;
    }
    setUsername(userInfo.username);
    setEmail(userInfo.email);
  }, [userInfo, navigate]);

  const submitHandler = async (e) => {
    e.preventDefault();

    if (password && password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    try {
      const payload = {
        _id: userInfo._id,
        username,
        email,
        ...(password && { password }),
      };

      const res = await updateProfile(payload).unwrap();
      dispatch(setCredentials(res));
      toast.success("Profile updated successfully");
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      toast.error(err?.data?.message || err.error);
    }
  };

  if (!userInfo) return null;

  return (
    <section className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-[#1A1A1A] p-6 rounded-xl shadow-lg">
        <h2 className="text-2xl font-semibold mb-6 text-center">My Profile</h2>

        <form onSubmit={submitHandler} className="space-y-4">
          <div>
            <label className="block mb-1 text-sm text-gray-400">Name</label>
            <input
              type="text"
              className="w-full p-3 rounded-md text-black"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block mb-1 text-sm text-gray-400">
              Email Address
            </label>
            <input
              type="email"
              className="w-full p-3 rounded-md text-black"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block mb-1 text-sm text-gray-400">
              New Password
            </label>
            <input
              type="password"
              className="w-full p-3 rounded-md text-black"
              placeholder="Leave blank to keep current password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div>
            <label className="block mb-1 text-sm text-gray-400">
              Confirm Password
            </label>
            <input
              type="password"
              className="w-full p-3 rounded-md text-black"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>

          <div className="flex justify-between items-center pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="
                btn-primary 
              "
            >
              Update
            </button>

            <Link
              to="/user-orders"
              className="text-sm text-cyan-400 hover:text-cyan-600"
            >
              My Orders →
            </Link>
          </div>

          {isLoading && (
            <div className="pt-2">
              <Loader />
            </div>
          )}
        </form>
      </div>
    </section>
  );
};

export default Profile;
