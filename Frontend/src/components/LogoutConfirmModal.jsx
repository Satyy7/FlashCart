import { motion, AnimatePresence } from "framer-motion";

const LogoutConfirmModal = ({ open, onConfirm, onClose }) => {
  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-999 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            className="fixed inset-0 z-1000 flex items-center justify-center px-4"
          >
            <div className="w-full max-w-md rounded-2xl bg-bg-elevated p-6 shadow-soft border border-white/10">
              <h2 className="text-lg font-semibold text-text-primary">
                Confirm Logout
              </h2>

              <p className="mt-2 text-sm text-text-muted">
                Are you sure you want to log out?
              </p>

              <div className="mt-6 flex items-center justify-end gap-3">
                <button
                  onClick={onClose}
                  className="
                    btn-primary w-fit"
                >
                  Cancel
                </button>

                <button
                  onClick={onConfirm}
                  className="
                    inline-flex items-center justify-center
                    rounded-md bg-red-600 px-5 py-2.5
                    text-sm font-semibold text-white
                    transition-all hover:opacity-90 bg-crimson-800 
                  "
                >
                  Yes, Logout
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default LogoutConfirmModal;
