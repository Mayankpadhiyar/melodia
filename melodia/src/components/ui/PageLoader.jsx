import React from "react";
import { motion } from "framer-motion";

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center">
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
      className="w-10 h-10 rounded-full"
      style={{ borderWidth: "3px", borderStyle: "solid", borderColor: "#e5e7eb", borderTopColor: "#f0740d" }}
    />
  </div>
);

export default PageLoader;
