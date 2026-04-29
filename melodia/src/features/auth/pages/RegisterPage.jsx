// src/features/auth/pages/RegisterPage.jsx
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import toast from "react-hot-toast";
import { registerUser, clearError, selectAuthLoading, selectAuthError, selectIsAuthenticated } from "../slice";
import { Spinner, Logo } from "../../../components/ui/index";
import { validators } from "../../../utils";

const RegisterPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isLoading = useSelector(selectAuthLoading);
  const error = useSelector(selectAuthError);
  const isAuthenticated = useSelector(selectIsAuthenticated);

  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isAuthenticated) navigate("/", { replace: true });
    return () => dispatch(clearError());
  }, [isAuthenticated, navigate, dispatch]);

  const validate = () => {
    const errs = {};
    if (!validators.required(form.name)) errs.name = "Full name is required";
    if (!validators.email(form.email)) errs.email = "Enter a valid email address";
    if (!validators.password(form.password)) errs.password = "Password must be at least 6 characters";
    if (form.password !== form.confirm) errs.confirm = "Passwords do not match";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    const result = await dispatch(registerUser({ name: form.name, email: form.email, password: form.password }));
    if (registerUser.fulfilled.match(result)) {
      toast.success("Account created! Welcome to JustSoulfulStore 🎵");
    }
  };

  return (
    <>
      <Helmet><title>Create Account – JustSoulfulStore</title></Helmet>
      <div className="min-h-screen bg-gray-50 dark:bg-dark-bg flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2 mb-6">
              <Logo className="justify-center" />
            </Link>
            <h1 className="font-display text-3xl font-bold text-gray-900 dark:text-white">Create Account</h1>
            <p className="text-gray-500 mt-2">Join the JustSoulfulStore community</p>
          </div>

          <div className="card p-8">
            {error && (
              <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl p-4 mb-6 text-sm text-red-600 dark:text-red-400">{error}</div>
            )}
            <form onSubmit={handleSubmit} className="space-y-5">
              {[
                { key: "name", label: "Full Name", type: "text", placeholder: "Your Name", autoComplete: "name" },
                { key: "email", label: "Email Address", type: "email", placeholder: "you@example.com", autoComplete: "email" },
                { key: "password", label: "Password", type: "password", placeholder: "Min. 6 characters", autoComplete: "new-password" },
                { key: "confirm", label: "Confirm Password", type: "password", placeholder: "Repeat your password", autoComplete: "new-password" },
              ].map(({ key, label, type, placeholder, autoComplete }) => (
                <div key={key}>
                  <label className="label">{label}</label>
                  <input
                    type={type}
                    value={form[key]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    placeholder={placeholder}
                    autoComplete={autoComplete}
                    className={`input-field ${errors[key] ? "border-red-400 focus:ring-red-300" : ""}`}
                  />
                  {errors[key] && <p className="text-xs text-red-500 mt-1">{errors[key]}</p>}
                </div>
              ))}
              <button type="submit" disabled={isLoading} className="btn-primary w-full py-3.5 text-base rounded-xl">
                {isLoading ? <Spinner size="sm" /> : "Create Account"}
              </button>
            </form>
          </div>

          <p className="text-center text-sm text-gray-500 mt-6">
            Already have an account?{" "}
            <Link to="/login" className="text-brand-500 hover:text-brand-600 font-medium">Sign in</Link>
          </p>
        </motion.div>
      </div>
    </>
  );
};

export default RegisterPage;
