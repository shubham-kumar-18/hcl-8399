import { useState } from "react";
import { apiClient } from "../../shared/api/apiClient.js";
import { PageHeader } from "../../shared/ui/PageHeader.jsx";
import { formatDate, money } from "../../shared/ui/formatters.js";
import {
  DataState,
  Feedback,
  Panel,
  Status,
  Table,
  useAction,
  useRequest,
} from "../../shared/ui/WorkspaceUi.jsx";

export function OrdersPage() {
  const request = useRequest(() => apiClient.orders());
  const inventory = useRequest(() => apiClient.inventory());
  const action = useAction(request.reload);
  const [form, setForm] = useState({
    locationId: "",
    items: [{ productId: "", quantity: "" }],
  });

  function updateLine(index, key, value) {
    setForm((current) => ({
      ...current,
      items: current.items.map((line, lineIndex) =>
        lineIndex === index ? { ...line, [key]: value } : line,
      ),
    }));
  }

  async function createOrder(event) {
    event.preventDefault();
    const saved = await action.run(
      () =>
        apiClient.saveOrder({
          locationId: Number(form.locationId),
          items: form.items.map((line) => ({
            productId: Number(line.productId),
            quantity: Number(line.quantity),
          })),
        }),
      "Draft order created.",
    );
    if (saved)
      setForm({ locationId: "", items: [{ productId: "", quantity: "" }] });
  }

  async function updateOrder(id, status) {
    await action.run(
      () => apiClient.updateOrder(id, status),
      "Order status updated.",
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="SALES"
        title="Orders"
        description="Create orders and manage stock reservations."
      />
      <Feedback
        error={action.error || request.error || inventory.error}
        success={action.success}
      />
      <DataState loading={request.loading || inventory.loading} error="">
        {request.data && inventory.data && (
          <>
            <Panel title="Create draft order">
              <form className="form-stack" onSubmit={createOrder}>
                <label>
                  Location
                  <select
                    onChange={(event) =>
                      setForm({ ...form, locationId: event.target.value })
                    }
                    required
                    value={form.locationId}
                  >
                    <option value="">Select location</option>
                    {inventory.data.locations.map((location) => (
                      <option key={location.id} value={location.id}>
                        {location.name}
                      </option>
                    ))}
                  </select>
                </label>
                {form.items.map((line, index) => (
                  <div className="form-grid" key={index}>
                    <label>
                      Product
                      <select
                        onChange={(event) =>
                          updateLine(index, "productId", event.target.value)
                        }
                        required
                        value={line.productId}
                      >
                        <option value="">Select product</option>
                        {inventory.data.products.map((product) => (
                          <option key={product.id} value={product.id}>
                            {product.name} · {product.sku}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Quantity
                      <input
                        min="0.001"
                        onChange={(event) =>
                          updateLine(index, "quantity", event.target.value)
                        }
                        required
                        step="0.001"
                        type="number"
                        value={line.quantity}
                      />
                    </label>
                  </div>
                ))}
                <div className="form-actions">
                  <button
                    className="button button-secondary"
                    disabled={form.items.length >= 30}
                    onClick={() =>
                      setForm({
                        ...form,
                        items: [...form.items, { productId: "", quantity: "" }],
                      })
                    }
                    type="button"
                  >
                    Add product line
                  </button>
                  <button
                    className="button button-primary"
                    disabled={action.working}
                  >
                    Create draft
                  </button>
                </div>
              </form>
            </Panel>
            <Panel title="Customer orders">
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Order</th>
                      <th>Date</th>
                      <th>Location</th>
                      <th>Items</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {request.data.map((order) => (
                      <tr key={order.id}>
                        <td>{order.orderNumber}</td>
                        <td>{formatDate(order.createdAt)}</td>
                        <td>{order.locationName}</td>
                        <td>
                          {order.items
                            .map(
                              (item) =>
                                `${item.productName} × ${item.quantity}`,
                            )
                            .join(", ")}
                        </td>
                        <td>{money(order.subtotal)}</td>
                        <td>
                          <Status value={order.status} />
                        </td>
                        <td>
                          <div className="form-actions">
                            {order.status === "DRAFT" && (
                              <button
                                className="table-action"
                                onClick={() => updateOrder(order.id, "confirm")}
                              >
                                Confirm
                              </button>
                            )}
                            {order.status === "CONFIRMED" && (
                              <button
                                className="table-action"
                                onClick={() => updateOrder(order.id, "fulfill")}
                              >
                                Fulfill
                              </button>
                            )}
                            {!["FULFILLED", "CANCELLED"].includes(
                              order.status,
                            ) && (
                              <button
                                className="table-action"
                                onClick={() => updateOrder(order.id, "cancel")}
                              >
                                Cancel
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          </>
        )}
      </DataState>
    </>
  );
}
