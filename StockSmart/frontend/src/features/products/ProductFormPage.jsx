import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiClient } from "../../shared/api/apiClient.js";
import { PageHeader } from "../../shared/ui/PageHeader.jsx";

const emptyProduct = {
  name: "",
  sku: "",
  description: "",
  sellingPrice: "",
  costPrice: "",
  unit: "each",
  reorderLevel: "0",
  categoryId: "",
  active: true,
};

export function ProductFormPage() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyProduct);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(Boolean(productId));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const requests = [apiClient.categories()];

    if (productId) requests.push(apiClient.product(productId));

    Promise.all(requests)
      .then(([availableCategories, product]) => {
        if (!active) return;
        setCategories(availableCategories);
        if (product) {
          setForm({
            name: product.name,
            sku: product.sku,
            description: product.description ?? "",
            sellingPrice: product.sellingPrice,
            costPrice: product.costPrice ?? "",
            unit: product.unit,
            reorderLevel: product.reorderLevel,
            categoryId: product.categoryId ?? "",
            active: product.active,
          });
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [productId]);

  function updateField(event) {
    const { checked, name, type, value } = event.target;
    setForm((currentForm) => ({
      ...currentForm,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    const product = {
      ...form,
      sellingPrice: Number(form.sellingPrice),
      costPrice: form.costPrice === "" ? null : Number(form.costPrice),
      reorderLevel: Number(form.reorderLevel),
      categoryId: form.categoryId === "" ? null : Number(form.categoryId),
    };

    try {
      await apiClient.saveProduct(product, productId);
      navigate("/products", { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <PageHeader
        description="Product setup does not create stock. Record opening stock from the inventory page."
        eyebrow="CATALOG"
        title={productId ? "Edit product" : "Add product"}
      />
      <div className="form-page-back">
        <Link className="text-link" to="/products">
          ← Back to products
        </Link>
      </div>
      <section className="panel product-form-panel">
        {error && <div className="alert alert-error">{error}</div>}
        {loading ? (
          <p className="form-loading">Loading product details…</p>
        ) : (
          <form className="product-form" onSubmit={handleSubmit}>
            <label className="field-wide">
              Product name
              <input
                maxLength="160"
                name="name"
                onChange={updateField}
                required
                value={form.name}
              />
            </label>
            <label>
              SKU
              <input
                maxLength="80"
                name="sku"
                onChange={updateField}
                required
                value={form.sku}
              />
            </label>
            <label>
              Category
              <select
                name="categoryId"
                onChange={updateField}
                value={form.categoryId}
              >
                <option value="">Uncategorized</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Selling price
              <input
                min="0"
                name="sellingPrice"
                onChange={updateField}
                required
                step="0.01"
                type="number"
                value={form.sellingPrice}
              />
            </label>
            <label>
              Cost price
              <input
                min="0"
                name="costPrice"
                onChange={updateField}
                step="0.01"
                type="number"
                value={form.costPrice}
              />
            </label>
            <label>
              Unit of measure
              <input
                maxLength="30"
                name="unit"
                onChange={updateField}
                required
                value={form.unit}
              />
            </label>
            <label>
              Reorder level
              <input
                min="0"
                name="reorderLevel"
                onChange={updateField}
                required
                step="0.001"
                type="number"
                value={form.reorderLevel}
              />
            </label>
            <label className="field-wide">
              Description
              <textarea
                maxLength="4000"
                name="description"
                onChange={updateField}
                rows="4"
                value={form.description}
              />
            </label>
            <label className="checkbox-field field-wide">
              <input
                checked={form.active}
                name="active"
                onChange={updateField}
                type="checkbox"
              />
              <span>Active product</span>
            </label>
            <div className="form-actions field-wide">
              <Link className="button button-secondary" to="/products">
                Cancel
              </Link>
              <button className="button button-primary" disabled={submitting}>
                {submitting ? "Saving…" : "Save product"}
              </button>
            </div>
          </form>
        )}
      </section>
    </>
  );
}
