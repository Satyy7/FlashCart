import { motion } from "framer-motion";

const Step = ({ state, label }) => {
  // state: "done" | "active" | "idle"

  const isDone = state === "done";
  const isActive = state === "active";

  return (
    <div className="flex flex-col items-center gap-2 min-w-[90px]">
      {/* Circle */}
      <div
        className={`
          flex h-10 w-10 items-center justify-center rounded-full
          text-sm font-bold
          transition-all duration-300
          ${
            isDone
              ? "bg-cyan-400 text-slate-950 shadow-[0_10px_40px_rgba(34,211,238,0.25)]"
              : isActive
                ? "border border-cyan-400/60 bg-cyan-400/10 text-cyan-300 shadow-[0_10px_40px_rgba(34,211,238,0.12)]"
                : "border border-white/10 bg-white/3 text-white/35"
          }
        `}
      >
        {isDone ? "✓" : "•"}
      </div>

      {/* Label */}
      <span
        className={`
          text-xs font-semibold tracking-wide
          transition-colors
          ${isDone || isActive ? "text-white" : "text-white/40"}
        `}
      >
        {label}
      </span>
    </div>
  );
};

const Connector = ({ state }) => {
  // state: "done" | "idle"
  const isDone = state === "done";

  return (
    <div className="flex-1 px-2">
      <div
        className={`
          h-[2px] w-full rounded-full
          transition-all duration-300
          ${isDone ? "bg-cyan-400/80" : "bg-white/10"}
        `}
      />
    </div>
  );
};

const ProgressSteps = ({ step1, step2, step3 }) => {
  // step1 = login done
  // step2 = shipping done
  // step3 = summary done

  const s1 = step1 ? "done" : "active";
  const s2 = step2 ? "done" : step1 ? "active" : "idle";
  const s3 = step3 ? "done" : step2 ? "active" : "idle";

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="
        mx-auto mb-10
        flex w-full max-w-4xl items-center
        rounded-2xl
        border border-white/10
        bg-white/3
        px-6 py-5
        shadow-soft
        backdrop-blur-xl
      "
    >
      <Step state={s1} label="Login" />
      <Connector state={step1 ? "done" : "idle"} />

      <Step state={s2} label="Shipping" />
      <Connector state={step2 ? "done" : "idle"} />

      <Step state={s3} label="Summary" />
    </motion.div>
  );
};

export default ProgressSteps;
