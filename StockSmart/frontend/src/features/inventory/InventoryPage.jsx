import { useState } from "react";
import { apiClient } from "../../shared/api/apiClient.js";
import { PageHeader } from "../../shared/ui/PageHeader.jsx";
import { formatDate } from "../../shared/ui/formatters.js";
import {
  DataState,
  Feedback,
  Panel,
  Table,
  useAction,
  useRequest,
} from "../../shared/ui/WorkspaceUi.jsx";

function StockOperationForm({
  title,
  actionName,
  data,
  fields,
  onSubmit,
  working,
}) {
  const [form, setForm] = useState({
    productId: "",
    locationId: "",
    quantity: "",
    reference: "",
    reason: "",
    destinationLocationId: "",
  });

  function update(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  async function submit(event) {
    event.preventDefault();
    const saved = await onSubmit(actionName, {
      ...form,
      productId: Number(form.productId),
      locationId: Number(form.locationId),
      destinationLocationId: form.destinationLocationId
        ? Number(form.destinationLocationId)
        : null,
    });
    if (saved)
      setForm((current) => ({
        ...current,
        quantity: "",
        reference: "",
        reason: "",
      }));
  }

  return (
    <details className="operation-card">
      <summary>{title}</summary>
      <form className="operation-form" onSubmit={submit}>
        <label>
          Product
          <select
            name="productId"
            onChange={update}
            required
            value={form.productId}
          >
            <option value="">Select product</option>
            {data.products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name} · {product.sku}
              </option>
            ))}
          </select>
        </label>
        <label>
          Location
          <select
            name="locationId"
            onChange={update}
            required
            value={form.locationId}
          >
            <option value="">Select location</option>
            {data.locations.map((location) => (
              <option key={location.id} value={location.id}>
                {location.name}
              </option>
            ))}
          </select>
        </label>
        {fields.destination && (
          <label>
            Destination
            <select
              name="destinationLocationId"
              onChange={update}
              required
              value={form.destinationLocationId}
            >
              <option value="">Select destination</option>
              {data.locations
                .filter((location) => String(location.id) !== form.locationId)
                .map((location) => (
                  <option key={location.id} value={location.id}>
                    {location.name}
                  </option>
                ))}
            </select>
          </label>
        )}
        <label>
          Quantity
          <input
            max="999999999.999"
            min="0.001"
            name="quantity"
            onChange={update}
            required
            step="0.001"
            type="number"
            value={form.quantity}
          />
        </label>
        {fields.reference && (
          <label>
            Reference
            <input
              maxLength="120"
              name="reference"
              onChange={update}
              required
              value={form.reference}
            />
          </label>
        )}
        {fields.reason && (
          <label>
            Reason
            <input
              maxLength="500"
              name="reason"
              onChange={update}
              required={fields.reasonRequired}
              value={form.reason}
            />
          </label>
        )}
        <button className="button button-primary" disabled={working}>
          Record operation
        </button>
      </form>
    </details>
  );
}

export function InventoryPage() {
  const request = useRequest(() => apiClient.inventory());
  const action = useAction(request.reload);

  async function submitOperation(name, form) {
    return action.run(
      () => apiClient.stockOperation(name, form),
      "Stock operation recorded.",
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="STOCK CONTROL"
        title="Inventory"
        description="View balances and record stock movements."
      />
      <Feedback
        error={action.error || request.error}
        success={action.success}
      />
      <DataState loading={request.loading} error="">
        {request.data && (
          <>
            <div className="kpi-grid">
              <article className="kpi">
                <span>TOTAL ON HAND</span>
                <strong>{request.data.totalUnits}</strong>
              </article>
              <article className="kpi">
                <span>LOW STOCK</span>
                <strong>{request.data.lowStockCount}</strong>
              </article>
              <article className="kpi">
                <span>OUT OF STOCK</span>
                <strong>{request.data.outOfStockCount}</strong>
              </article>
              <article className="kpi">
                <span>TRACKED PAIRS</span>
                <strong>{request.data.inventory.length}</strong>
              </article>
            </div>
            <Panel title="Stock by location">
              <Table
                headers={[
                  "Product",
                  "SKU",
                  "Location",
                  "On hand",
                  "Reserved",
                  "Available",
                  "Reorder level",
                ]}
              >
                {request.data.inventory.map((row) => (
                  <tr key={row.id}>
                    <td>{row.productName}</td>
                    <td>{row.sku}</td>
                    <td>{row.locationName}</td>
                    <td>
                      {row.quantity} {row.unit}
                    </td>
                    <td>
                      {row.reservedQuantity} {row.unit}
                    </td>
                    <td>
                      {row.availableQuantity} {row.unit}
                    </td>
                    <td>
                      {row.reorderLevel} {row.unit}
                    </td>
                  </tr>
                ))}
              </Table>
            </Panel>
            <Panel title="Record stock operation">
              <div className="operation-grid">
                <StockOperationForm
                  actionName="opening"
                  data={request.data}
                  fields={{ reason: true, reasonRequired: true }}
                  onSubmit={submitOperation}
                  title="Opening stock"
                  working={action.working}
                />
                <StockOperationForm
                  actionName="receipts"
                  data={request.data}
                  fields={{ reference: true, reason: true }}
                  onSubmit={submitOperation}
                  title="Receive stock"
                  working={action.working}
                />
                <StockOperationForm
                  actionName="adjustments/in"
                  data={request.data}
                  fields={{ reason: true, reasonRequired: true }}
                  onSubmit={submitOperation}
                  title="Add adjustment"
                  working={action.working}
                />
                <StockOperationForm
                  actionName="adjustments/out"
                  data={request.data}
                  fields={{ reason: true }}
                  onSubmit={submitOperation}
                  title="Remove adjustment"
                  working={action.working}
                />
                <StockOperationForm
                  actionName="transfers"
                  data={request.data}
                  fields={{
                    destination: true,
                    reference: true,
                    reason: true,
                    reasonRequired: true,
                  }}
                  onSubmit={submitOperation}
                  title="Transfer stock"
                  working={action.working}
                />
              </div>
            </Panel>
            <Panel title="Recent movements">
              <Table
                headers={[
                  "Date",
                  "Product",
                  "Movement",
                  "Quantity",
                  "From",
                  "To",
                  "Reference",
                ]}
              >
                {request.data.movements.map((movement) => (
                  <tr key={movement.id}>
                    <td>{formatDate(movement.createdAt)}</td>
                    <td>{movement.productName}</td>
                    <td>{movement.movementType.replaceAll("_", " ")}</td>
                    <td>{movement.quantity}</td>
                    <td>{movement.sourceLocation || "—"}</td>
                    <td>{movement.destinationLocation || "—"}</td>
                    <td>{movement.reference || "—"}</td>
                  </tr>
                ))}
              </Table>
            </Panel>
          </>
        )}
      </DataState>
    </>
  );
}
