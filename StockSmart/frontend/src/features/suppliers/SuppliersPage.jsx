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

export function SuppliersPage() {
  const [query, setQuery] = useState("");
  const request = useRequest(() => apiClient.suppliers(query), [query]);
  const action = useAction(request.reload);
  const [editing, setEditing] = useState(null);
  const [details, setDetails] = useState(null);
  const [showForm, setShowForm] = useState(false);

  async function saveSupplier(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    values.active = event.currentTarget.elements.active.checked;
    const saved = await action.run(
      () => apiClient.saveSupplier(values, editing?.id),
      "Supplier saved.",
    );
    if (saved) setShowForm(false);
  }

  return (
    <>
      <PageHeader
        eyebrow="PURCHASING"
        title="Suppliers"
        description="Manage supplier details and purchase history."
        action={
          <button
            className="button button-primary"
            onClick={() => {
              setEditing(null);
              setShowForm(true);
            }}
          >
            Add supplier
          </button>
        }
      />
      <Feedback
        error={action.error || request.error}
        success={action.success}
      />
      {showForm && (
        <Panel title={editing ? "Edit supplier" : "Add supplier"}>
          <form className="form-stack" onSubmit={saveSupplier}>
            <label>
              Name
              <input
                defaultValue={editing?.name ?? ""}
                maxLength="160"
                name="name"
                required
              />
            </label>
            <label>
              Contact person
              <input
                defaultValue={editing?.contactPerson ?? ""}
                maxLength="120"
                name="contactPerson"
              />
            </label>
            <label>
              Email
              <input
                defaultValue={editing?.email ?? ""}
                maxLength="254"
                name="email"
                type="email"
              />
            </label>
            <label>
              Phone
              <input
                defaultValue={editing?.phone ?? ""}
                maxLength="50"
                name="phone"
              />
            </label>
            <label>
              Address
              <textarea
                defaultValue={editing?.address ?? ""}
                maxLength="500"
                name="address"
              />
            </label>
            <label>
              Notes
              <textarea
                defaultValue={editing?.notes ?? ""}
                maxLength="4000"
                name="notes"
              />
            </label>
            <label className="check">
              <input
                defaultChecked={editing?.active ?? true}
                name="active"
                type="checkbox"
              />
              Active supplier
            </label>
            <button className="button button-primary" disabled={action.working}>
              Save supplier
            </button>
          </form>
        </Panel>
      )}
      {details && (
        <Panel title={`${details.supplier.name} · Purchase history`}>
          <p>
            {details.supplier.contactPerson || "No contact person recorded"}
          </p>
          <p>{details.supplier.email || "No email recorded"}</p>
          <p>{details.supplier.phone || "No phone recorded"}</p>
          <p>{details.supplier.address || "No address recorded"}</p>
          <Table headers={["Order", "Date", "Location", "Status", "Total"]}>
            {details.purchaseOrders.map((order) => (
              <tr key={order.id}>
                <td>{order.orderNumber}</td>
                <td>{formatDate(order.createdAt)}</td>
                <td>{order.locationName}</td>
                <td>{order.status}</td>
                <td>{money(order.total)}</td>
              </tr>
            ))}
          </Table>
        </Panel>
      )}
      <Panel title="Supplier list">
        <label className="search-field">
          <span className="visually-hidden">Search suppliers</span>
          <input
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search suppliers"
            value={query}
          />
        </label>
        <DataState loading={request.loading} error="">
          <Table
            headers={[
              "Supplier",
              "Contact",
              "Email",
              "Phone",
              "Status",
              "Actions",
            ]}
          >
            {request.data?.map((supplier) => (
              <tr key={supplier.id}>
                <td>{supplier.name}</td>
                <td>{supplier.contactPerson || "—"}</td>
                <td>{supplier.email || "—"}</td>
                <td>{supplier.phone || "—"}</td>
                <td>
                  <Status value={supplier.active ? "Active" : "Inactive"} />
                </td>
                <td>
                  <div className="form-actions">
                    <button
                      className="table-action"
                      onClick={() => {
                        setEditing(supplier);
                        setShowForm(true);
                      }}
                    >
                      Edit
                    </button>
                    <button
                      className="table-action"
                      onClick={async () =>
                        setDetails(await apiClient.supplier(supplier.id))
                      }
                    >
                      History
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </Table>
        </DataState>
      </Panel>
    </>
  );
}
