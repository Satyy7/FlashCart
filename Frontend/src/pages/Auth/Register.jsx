import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Loader from "../../components/Loader";
import { useRegisterMutation } from "../../redux/api/usersApiSlice";
import { setCredentials } from "../../redux/features/auth/authSlice";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import banner from "../../Banner/ban.png"

const Register = () => {
  const [username, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [register, { isLoading }] = useRegisterMutation();
  const { userInfo } = useSelector((state) => state.auth);

  const { search } = useLocation();
  const sp = new URLSearchParams(search);
  const redirect = sp.get("redirect") || "/";

  useEffect(() => {
    if (userInfo) {
      navigate(redirect);
    }
  }, [navigate, redirect, userInfo]);

  const submitHandler = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    try {
      const res = await register({
        username,
        email,
        password,
      }).unwrap();

      dispatch(setCredentials({ ...res }));
      toast.success("Account created successfully");
      navigate(redirect);
    } catch (err) {
      toast.error(err?.data?.message || err.error);
    }
  };

  return (
    <section className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
      {/* Form */}
      <div className="flex items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="w-full max-w-md"
        >
          <h1 className="mb-2 text-2xl font-semibold text-text-primary">
            Create your FlashCart account
          </h1>
          <p className="mb-6 text-sm text-text-muted">
            Join us and start shopping smarter.
          </p>

          <form onSubmit={submitHandler} className="space-y-5">
            {/* Name */}
            <div>
              <label className="block text-sm text-text-secondary mb-1">
                Name
              </label>
              <input
                type="text"
                className="
                  w-full rounded-md border border-white/10
                  bg-bg-elevated px-4 py-3
                  text-text-primary
                  focus:outline-none focus:ring-2 focus:ring-accent/40
                "
                placeholder="Your name"
                value={username}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm text-text-secondary mb-1">
                Email address
              </label>
              <input
                type="email"
                className="
                  w-full rounded-md border border-white/10
                  bg-bg-elevated px-4 py-3
                  text-text-primary
                  focus:outline-none focus:ring-2 focus:ring-accent/40
                "
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm text-text-secondary mb-1">
                Password
              </label>
              <input
                type="password"
                className="
                  w-full rounded-md border border-white/10
                  bg-bg-elevated px-4 py-3
                  text-text-primary
                  focus:outline-none focus:ring-2 focus:ring-accent/40
                "
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm text-text-secondary mb-1">
                Confirm password
              </label>
              <input
                type="password"
                className="
                  w-full rounded-md border border-white/10
                  bg-bg-elevated px-4 py-3
                  text-text-primary
                  focus:outline-none focus:ring-2 focus:ring-accent/40
                "
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="
    btn-primary w-full
  "
            >
              {isLoading ? "Creating account..." : "Create Account"}
            </button>

            {isLoading && (
              <div className="flex justify-center pt-2">
                <Loader />
              </div>
            )}
          </form>

          {/* Login */}
          <p className="mt-6 text-sm text-text-secondary">
            Already have an account?{" "}
            <Link
              to={redirect ? `/login?redirect=${redirect}` : "/login"}
              className="text-accent hover:underline"
            >
              Sign in
            </Link>
          </p>
        </motion.div>
      </div>

      {/* Image */}
      <div className="hidden lg:block relative w-full rounded-3xl overflow-hidden bg-black shadow-[0_25px_90px_rgba(0,0,0,0.65)]">
  <img
    src={banner}
    alt="shopping"
    className="w-full max-h-[650px] object-contain brightness-[1.08] contrast-[1.08] saturate-[1.15]"
  />
</div>
    </section>
  );
};

export default Register;
