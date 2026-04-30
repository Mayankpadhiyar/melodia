// src/components/layout/Footer.jsx
import React from "react";
import { Link } from "react-router-dom";
import { Logo } from "../../components/ui";

const Footer = () => (
  <footer className="glass border-t border-gray-200/50 dark:border-dark-border/50 text-gray-500 dark:text-gray-400 mt-auto border-x-0 border-b-0 relative z-10">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
        {/* Brand */}
        <div className="md:col-span-2">
          <Link to="/" className="flex items-center gap-2 mb-4">
            <Logo />
          </Link>
          <p className="text-sm leading-relaxed mb-6 max-w-xs">
            Your premier destination for professional musical instruments.
            Trusted by musicians worldwide since 2026.
          </p>

        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-white font-medium mb-4 text-sm uppercase tracking-wide">Shop</h4>
          <ul className="space-y-2">
            {[
              { to: "/products?category=guitars", label: "Guitars" },
              { to: "/products?category=pianos", label: "Pianos & Keys" },
              { to: "/products?category=drums", label: "Drums" },
            ].map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="text-sm hover:text-brand-400 transition-colors">{link.label}</Link>
              </li>
            ))}
          </ul>
        </div>


      </div>

      <div className="border-t border-gray-200/50 dark:border-dark-border/50 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-xs">© {new Date().getFullYear()} JustSoulfulStore Music Store. All rights reserved.</p>

      </div>
    </div>
  </footer>
);

export default Footer;
