import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthProvider.jsx";

export function LoginPage() {
  const { user, loading, signIn } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (loading) return null;
  if (user) return <Navigate to="/dashboard" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await signIn(email.trim(), password);
      navigate("/dashboard", { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Brand />
        <p className="eyebrow auth-eyebrow">YOUR INVENTORY WORKSPACE</p>
        <h1>Welcome back</h1>
        <p className="auth-description">
          Sign in to manage your products and stock.
        </p>
        {error && <div className="alert alert-error">{error}</div>}
        <form className="form-stack" onSubmit={handleSubmit}>
          <label>
            Email address
            <input
              autoComplete="email"
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
          </label>
          <label>
            Password
            <input
              autoComplete="current-password"
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </label>
          <button
            className="button button-primary button-wide"
            disabled={submitting}
          >
            {submitting ? "Signing in…" : "Sign in"}
          </button>
        </form>
        <p className="auth-footer">
          New to StockSmart? <Link to="/register">Create an account</Link>
        </p>
      </section>
    </main>
  );
}

export function Brand() {
  return (
    <Link aria-label="StockSmart home" className="brand" to="/">
      <span aria-hidden="true" className="brand-mark">
        S
      </span>
      <span>StockSmart</span>
    </Link>
  );
}
