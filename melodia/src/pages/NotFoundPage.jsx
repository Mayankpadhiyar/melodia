// src/pages/NotFoundPage.jsx
import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";

const NotFoundPage = () => (
  <>
    <Helmet><title>404 – Page Not Found – JustSoulfulStore</title></Helmet>
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-dark-bg px-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-md"
      >
        <motion.div
          animate={{ y: [0, -16, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="text-8xl mb-6"
        >
          🎸
        </motion.div>
        <h1 className="font-display text-7xl font-bold text-gray-900 dark:text-white mb-3">404</h1>
        <h2 className="font-display text-2xl font-semibold text-gray-700 dark:text-gray-300 mb-4">
          This page is out of tune
        </h2>
        <p className="text-gray-500 mb-10 leading-relaxed">
          The page you're looking for doesn't exist or has been moved.
          Let's get you back on track.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/" className="btn-primary px-8 py-3 rounded-xl">
            Go Home
          </Link>
          <Link to="/products" className="btn-secondary px-8 py-3 rounded-xl">
            Browse Instruments
          </Link>
        </div>
      </motion.div>
    </div>
  </>
);

export default NotFoundPage;
