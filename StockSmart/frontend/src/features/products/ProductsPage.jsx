import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiClient } from "../../shared/api/apiClient.js";
import { PageHeader } from "../../shared/ui/PageHeader.jsx";

export function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const searchDelay = window.setTimeout(() => {
      setLoading(true);
      apiClient
        .products(query.trim(), status)
        .then((results) => {
          if (active) setProducts(results);
        })
        .catch((requestError) => {
          if (active) setError(requestError.message);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 200);

    return () => {
      active = false;
      window.clearTimeout(searchDelay);
    };
  }, [query, status]);

  return (
    <>
      <PageHeader
        action={
          <Link className="button button-primary" to="/products/new">
            <span aria-hidden="true">＋</span> Add product
          </Link>
        }
        description="Keep product details, categories and pricing in one place."
        eyebrow="CATALOG"
        title="Products"
      />
      {error && <div className="alert alert-error">{error}</div>}
      <section className="panel product-panel">
        <div className="product-toolbar">
          <label className="search-field">
            <span aria-hidden="true" className="search-icon" />
            <span className="visually-hidden">Search products</span>
            <input
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by name or SKU"
              type="search"
              value={query}
            />
          </label>
          <label className="status-filter">
            <span className="visually-hidden">Filter by status</span>
            <select
              onChange={(event) => setStatus(event.target.value)}
              value={status}
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </label>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Product</th>
                <th scope="col">SKU</th>
                <th scope="col">Category</th>
                <th scope="col">Price</th>
                <th scope="col">Reorder level</th>
                <th scope="col">Status</th>
                <th scope="col">
                  <span className="visually-hidden">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>
                    <strong className="table-primary-text">
                      {product.name}
                    </strong>
                    <span className="table-subtext">{product.unit}</span>
                  </td>
                  <td>
                    <span className="sku-text">{product.sku}</span>
                  </td>
                  <td>
                    {product.categoryName ?? (
                      <span className="table-subtext">Uncategorized</span>
                    )}
                  </td>
                  <td>{formatCurrency(product.sellingPrice)}</td>
                  <td>
                    {product.reorderLevel} {product.unit}
                  </td>
                  <td>
                    <StatusBadge active={product.active} />
                  </td>
                  <td className="table-action-cell">
                    <Link
                      className="table-action"
                      to={`/products/${product.id}/edit`}
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
              {!loading && products.length === 0 && (
                <tr>
                  <td className="empty-table" colSpan="7">
                    <strong>
                      {query ? "No matching products" : "No products yet"}
                    </strong>
                    <span>
                      {query
                        ? "Try another name or SKU."
                        : "Add a product to begin building your catalog."}
                    </span>
                  </td>
                </tr>
              )}
              {loading && (
                <tr>
                  <td className="empty-table" colSpan="7">
                    Loading products…
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <footer className="table-footer">
          <span>
            {products.length} product{products.length === 1 ? "" : "s"}
          </span>
          <span>Search updates as you type</span>
        </footer>
      </section>
      <CategoryPanel />
    </>
  );
}

function StatusBadge({ active }) {
  return (
    <span
      className={
        active ? "status-badge status-active" : "status-badge status-inactive"
      }
    >
      <span aria-hidden="true" className="status-dot" />
      {active ? "Active" : "Inactive"}
    </span>
  );
}

function CategoryPanel() {
  const [categories, setCategories] = useState([]);
  const [categoryName, setCategoryName] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  async function loadCategories() {
    try {
      setCategories(await apiClient.categories());
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  useEffect(() => {
    loadCategories();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSaved(false);

    try {
      await apiClient.addCategory(categoryName.trim());
      setCategoryName("");
      setSaved(true);
      await loadCategories();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <details className="panel categories-panel">
      <summary>
        <span>
          <strong>Product categories</strong>
          <small>Organize your catalog</small>
        </span>
        <span className="category-count">{categories.length} available</span>
      </summary>
      <div className="category-content">
        {error && <div className="alert alert-error">{error}</div>}
        {saved && <div className="alert alert-success">Category added.</div>}
        <div className="category-tags">
          {categories.map((category) => (
            <span className="category-tag" key={category.id}>
              {category.name}
            </span>
          ))}
          {categories.length === 0 && (
            <span className="table-subtext">
              No categories have been added yet.
            </span>
          )}
        </div>
        <form className="category-form" onSubmit={handleSubmit}>
          <label className="visually-hidden" htmlFor="category-name">
            New category name
          </label>
          <input
            id="category-name"
            maxLength="80"
            onChange={(event) => setCategoryName(event.target.value)}
            placeholder="New category name"
            required
            value={categoryName}
          />
          <button className="button button-secondary" type="submit">
            Add category
          </button>
        </form>
      </div>
    </details>
  );
}

export function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value ?? 0));
}
