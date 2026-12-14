import { useState } from "react";
import { apiClient } from "../../shared/api/apiClient.js";
import { PageHeader } from "../../shared/ui/PageHeader.jsx";
import { formatDate, money } from "../../shared/ui/formatters.js";
import {
  DataState,
  Feedback,
  Panel,
  Status,
  useAction,
  useRequest,
} from "../../shared/ui/WorkspaceUi.jsx";

export function PurchasingPage() {
  const request = useRequest(() => apiClient.purchasing());
  const action = useAction(request.reload);
  const [form, setForm] = useState({
    supplierId: "",
    locationId: "",
    items: [{ productId: "", quantity: "", unitCost: "" }],
  });
  const [receipt, setReceipt] = useState({});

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
    const body = {
      ...form,
      supplierId: Number(form.supplierId),
      locationId: Number(form.locationId),
      items: form.items.map((line) => ({
        productId: Number(line.productId),
        quantity: Number(line.quantity),
        unitCost: Number(line.unitCost),
      })),
    };
    const saved = await action.run(
      () => apiClient.savePurchaseOrder(body),
      "Draft purchase order created.",
    );
    if (saved)
      setForm({
        supplierId: "",
        locationId: "",
        items: [{ productId: "", quantity: "", unitCost: "" }],
      });
  }

  async function receive(orderId) {
    const values = receipt[orderId] ?? {};
    await action.run(
      () =>
        apiClient.receivePurchaseOrder(orderId, {
          itemId: Number(values.itemId),
          reference: values.reference,
          quantity: Number(values.quantity),
        }),
      "Receipt recorded.",
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="PURCHASING"
        title="Purchase orders"
        description="Order products from suppliers and record partial receipts."
      />
      <Feedback
        error={action.error || request.error}
        success={action.success}
      />
      <DataState loading={request.loading} error="">
        {request.data && (
          <>
            <Panel title="Create purchase order">
              <form className="form-stack" onSubmit={createOrder}>
                <label>
                  Supplier
                  <select
                    onChange={(event) =>
                      setForm({ ...form, supplierId: event.target.value })
                    }
                    required
                    value={form.supplierId}
                  >
                    <option value="">Select supplier</option>
                    {request.data.suppliers.map((supplier) => (
                      <option key={supplier.id} value={supplier.id}>
                        {supplier.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Destination location
                  <select
                    onChange={(event) =>
                      setForm({ ...form, locationId: event.target.value })
                    }
                    required
                    value={form.locationId}
                  >
                    <option value="">Select location</option>
                    {request.data.locations.map((location) => (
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
                        {request.data.products.map((product) => (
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
                    <label>
                      Unit cost
                      <input
                        min="0"
                        onChange={(event) =>
                          updateLine(index, "unitCost", event.target.value)
                        }
                        required
                        step="0.01"
                        type="number"
                        value={line.unitCost}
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
                        items: [
                          ...form.items,
                          { productId: "", quantity: "", unitCost: "" },
                        ],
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
            <Panel title="Purchase history">
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Order</th>
                      <th>Supplier</th>
                      <th>Destination</th>
                      <th>Items</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Actions / receipts</th>
                    </tr>
                  </thead>
                  <tbody>
                    {request.data.purchaseOrders.map((order) => (
                      <tr key={order.id}>
                        <td>
                          {order.orderNumber}
                          <small className="table-subtext">
                            {formatDate(order.createdAt)}
                          </small>
                        </td>
                        <td>{order.supplierName}</td>
                        <td>{order.locationName}</td>
                        <td>
                          {order.items
                            .map(
                              (item) =>
                                `${item.productName} ${item.receivedQuantity}/${item.orderedQuantity}`,
                            )
                            .join(", ")}
                        </td>
                        <td>{money(order.total)}</td>
                        <td>
                          <Status value={order.status} />
                        </td>
                        <td>
                          <div className="form-stack">
                            {order.status === "DRAFT" && (
                              <button
                                className="table-action"
                                onClick={() =>
                                  action.run(
                                    () =>
                                      apiClient.updatePurchaseOrder(
                                        order.id,
                                        "place",
                                      ),
                                    "Purchase order placed.",
                                  )
                                }
                              >
                                Place
                              </button>
                            )}
                            {["ORDERED", "PARTIALLY_RECEIVED"].includes(
                              order.status,
                            ) && (
                              <>
                                <select
                                  aria-label="Purchase order item"
                                  onChange={(event) =>
                                    setReceipt({
                                      ...receipt,
                                      [order.id]: {
                                        ...receipt[order.id],
                                        itemId: event.target.value,
                                      },
                                    })
                                  }
                                  value={receipt[order.id]?.itemId ?? ""}
                                >
                                  <option value="">Select item</option>
                                  {order.items
                                    .filter(
                                      (item) => Number(item.outstanding) > 0,
                                    )
                                    .map((item) => (
                                      <option key={item.id} value={item.id}>
                                        {item.productName} · {item.outstanding}{" "}
                                        outstanding
                                      </option>
                                    ))}
                                </select>
                                <input
                                  aria-label="Receipt reference"
                                  onChange={(event) =>
                                    setReceipt({
                                      ...receipt,
                                      [order.id]: {
                                        ...receipt[order.id],
                                        reference: event.target.value,
                                      },
                                    })
                                  }
                                  placeholder="Receipt reference"
                                  value={receipt[order.id]?.reference ?? ""}
                                />
                                <input
                                  aria-label="Received quantity"
                                  min="0.001"
                                  onChange={(event) =>
                                    setReceipt({
                                      ...receipt,
                                      [order.id]: {
                                        ...receipt[order.id],
                                        quantity: event.target.value,
                                      },
                                    })
                                  }
                                  placeholder="Quantity"
                                  step="0.001"
                                  type="number"
                                  value={receipt[order.id]?.quantity ?? ""}
                                />
                                <button
                                  className="table-action"
                                  onClick={() => receive(order.id)}
                                >
                                  Record receipt
                                </button>
                              </>
                            )}
                            {["DRAFT", "ORDERED"].includes(order.status) && (
                              <button
                                className="table-action"
                                onClick={() =>
                                  action.run(
                                    () =>
                                      apiClient.updatePurchaseOrder(
                                        order.id,
                                        "cancel",
                                      ),
                                    "Purchase order cancelled.",
                                  )
                                }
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
