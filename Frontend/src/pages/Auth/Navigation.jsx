import { useState } from "react";
import {
  AiOutlineHome,
  AiOutlineShopping,
  AiOutlineLogin,
  AiOutlineUserAdd,
  AiOutlineShoppingCart,
  AiOutlineDashboard,
  AiOutlineUnorderedList,
  AiOutlineTags,
  AiOutlineUser,
  AiOutlineLogout,
} from "react-icons/ai";
import { FaHeart, FaUsers } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { useLogoutMutation } from "../../redux/api/usersApiSlice";
import { logout } from "../../redux/features/auth/authSlice";
import "./Navigation.css";
import LogoutConfirmModal from "../../components/LogoutConfirmModal";

const Navigation = ({ onExpand }) => {
  const { userInfo } = useSelector((state) => state.auth);
  const { cartItems } = useSelector((state) => state.cart);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [logoutApiCall] = useLogoutMutation();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const cartArray = Object.values(cartItems || {});
  const cartCount = cartArray.reduce((a, c) => a + c.qty, 0);

  const favoritesCount = useSelector(
    (state) => state.favorites.favorites.length,
  );

  const confirmLogoutHandler = async () => {
    try {
      await logoutApiCall().unwrap();
      dispatch(logout());
      setShowLogoutConfirm(false);
      navigate("/login");
    } catch (error) {
      console.error(error);
      setShowLogoutConfirm(false);
    }
  };

  return (
    <>
      <aside
        className="sidebar"
        onMouseEnter={() => onExpand(true)}
        onMouseLeave={() => onExpand(false)}
      >
        <nav className="nav-section">
          <NavItem to="/" icon={<AiOutlineHome />} label="Home" />
          <NavItem to="/shop" icon={<AiOutlineShopping />} label="Shop" />

          <NavItem to="/cart" icon={<AiOutlineShoppingCart />} label="Cart">
            {cartCount > 0 && <span className="badge">{cartCount}</span>}
          </NavItem>

          <NavItem to="/favorite" icon={<FaHeart />} label="Favorites">
            {favoritesCount > 0 && (
              <span className="badge">{favoritesCount}</span>
            )}
          </NavItem>
        </nav>

        <div className="nav-section">
          {userInfo && userInfo._id ? (
            <>
              <button
                className="nav-item"
                onClick={() => setDropdownOpen((prev) => !prev)}
              >
                <span className="icon-box">
                  <AiOutlineUser />
                </span>
                <span className="nav-text">{userInfo.username}</span>
              </button>

              {dropdownOpen && (
                <div className="dropdown">
                  {userInfo.isAdmin && (
                    <>
                      <DropdownLink
                        to="/admin/dashboard"
                        icon={<AiOutlineDashboard />}
                        label="Dashboard"
                      />
                      <DropdownLink
                        to="/admin/productlist"
                        icon={<AiOutlineUnorderedList />}
                        label="Products"
                      />
                      <DropdownLink
                        to="/admin/categorylist"
                        icon={<AiOutlineTags />}
                        label="Categories"
                      />
                      <DropdownLink
                        to="/admin/orderlist"
                        icon={<AiOutlineShopping />}
                        label="Orders"
                      />
                      <DropdownLink
                        to="/admin/userlist"
                        icon={<FaUsers />}
                        label="Users"
                      />
                    </>
                  )}

                  <DropdownLink
                    to="/profile"
                    icon={<AiOutlineUser />}
                    label="Profile"
                  />

                  <button
                    className="dropdown-btn"
                    onClick={() => setShowLogoutConfirm(true)}
                  >
                    <span className="icon-box">
                      <AiOutlineLogout />
                    </span>
                    <span className="nav-text">Logout</span>
                  </button>
                </div>
              )}
            </>
          ) : (
            <>
              <NavItem to="/login" icon={<AiOutlineLogin />} label="Login" />
              <NavItem
                to="/register"
                icon={<AiOutlineUserAdd />}
                label="Register"
              />
            </>
          )}
        </div>
      </aside>

      {/* ✅ LOGOUT CONFIRM MODAL */}
      <LogoutConfirmModal
        open={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={confirmLogoutHandler}
      />
    </>
  );
};

const NavItem = ({ to, icon, label, children }) => (
  <Link to={to} className="nav-item">
    <span className="icon-box">{icon}</span>
    <span className="nav-text">{label}</span>
    {children}
  </Link>
);

const DropdownLink = ({ to, icon, label }) => (
  <Link to={to} className="dropdown-link">
    <span className="icon-box">{icon}</span>
    <span className="nav-text">{label}</span>
  </Link>
);

export default Navigation;
