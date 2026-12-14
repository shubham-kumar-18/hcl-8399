import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthProvider.jsx";
import { Brand } from "./LoginPage.jsx";

const emptyForm = {
  fullName: "",
  email: "",
  password: "",
  confirmPassword: "",
  organizationName: "",
};

export function RegisterPage() {
  const { user, loading, signUp } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (loading) return null;
  if (user) return <Navigate to="/dashboard" replace />;

  function updateField(event) {
    setForm((currentForm) => ({
      ...currentForm,
      [event.target.name]: event.target.value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await signUp(form);
      navigate("/login?registered", { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card auth-card-wide">
        <Brand />
        <p className="eyebrow auth-eyebrow">GET STARTED</p>
        <h1>Create your workspace</h1>
        <p className="auth-description">
          Set up your account and invite your team later.
        </p>
        {error && <div className="alert alert-error">{error}</div>}
        <form className="form-stack" onSubmit={handleSubmit}>
          <label>
            Your name
            <input
              autoComplete="name"
              maxLength="120"
              name="fullName"
              onChange={updateField}
              required
              value={form.fullName}
            />
          </label>
          <label>
            Workspace name
            <input
              maxLength="120"
              name="organizationName"
              onChange={updateField}
              required
              value={form.organizationName}
            />
          </label>
          <label>
            Email address
            <input
              autoComplete="email"
              maxLength="254"
              name="email"
              onChange={updateField}
              required
              type="email"
              value={form.email}
            />
          </label>
          <div className="form-columns">
            <label>
              Password
              <input
                autoComplete="new-password"
                maxLength="72"
                minLength="8"
                name="password"
                onChange={updateField}
                required
                type="password"
                value={form.password}
              />
            </label>
            <label>
              Confirm password
              <input
                autoComplete="new-password"
                maxLength="72"
                minLength="8"
                name="confirmPassword"
                onChange={updateField}
                required
                type="password"
                value={form.confirmPassword}
              />
            </label>
          </div>
          <button
            className="button button-primary button-wide"
            disabled={submitting}
          >
            {submitting ? "Creating workspace…" : "Create account"}
          </button>
        </form>
        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </section>
    </main>
  );
}
