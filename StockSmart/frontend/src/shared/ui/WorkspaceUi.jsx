import { useEffect, useState } from "react";

export function useRequest(loader, dependencies = []) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    loader()
      .then((result) => active && setData(result))
      .catch((requestError) => active && setError(requestError.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [...dependencies, version]);

  return {
    data,
    error,
    loading,
    reload: () => setVersion((value) => value + 1),
  };
}

export function useAction(reload) {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [working, setWorking] = useState(false);

  async function run(action, message = "Saved successfully.") {
    setError("");
    setSuccess("");
    setWorking(true);
    try {
      await action();
      setSuccess(message);
      reload();
      return true;
    } catch (requestError) {
      setError(requestError.message);
      return false;
    } finally {
      setWorking(false);
    }
  }

  return { error, success, working, run };
}

export function Feedback({ error, success }) {
  return (
    <>
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}
    </>
  );
}

export function Status({ value }) {
  return <span className="status-badge">{value?.replaceAll("_", " ")}</span>;
}

export function DataState({ loading, error, children }) {
  if (loading) return <div className="panel">Loading…</div>;
  if (error) return <div className="alert alert-error">{error}</div>;
  return children;
}

export function Panel({ title, children }) {
  return (
    <section className="panel workspace-panel">
      <h2 className="section-title">{title}</h2>
      {children}
    </section>
  );
}

export function Table({ headers, children }) {
  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead>
          <tr>
            {headers.map((header) => (
              <th key={header}>{header}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
