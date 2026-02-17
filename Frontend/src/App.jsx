import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import Navigation from "./pages/Auth/Navigation";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import BackButton from "./components/BackButton";
import SplashScreen from "./components/SplashScreen";
import DesktopNotice from "./components/DesktopNotice";
const App = () => {
  const [expanded, setExpanded] = useState(false);

  // Splash logic
  const [showSplash, setShowSplash] = useState(false);

  useEffect(() => {
    const hasSeenSplash = localStorage.getItem("flashcart_splash_seen");

    if (!hasSeenSplash) {
      setShowSplash(true);
    }
  }, []);

  const finishSplash = () => {
    localStorage.setItem("flashcart_splash_seen", "true");
    setShowSplash(false);
  };

  return (
    <>
      <ToastContainer />

      {/* Splash Screen */}
      {showSplash && <SplashScreen onFinish={finishSplash} />}

      {/* Normal App */}
      {!showSplash && (
        <>
          <Navigation onExpand={setExpanded} />
          <BackButton />
          <main
            style={{
              marginLeft: expanded ? "260px" : "72px",
              transition: "margin-left 0.3s ease",
              padding: "16px",
            }}
          >
            <DesktopNotice />
            <Outlet />
          </main>
        </>
      )}
    </>
  );
};

export default App;
