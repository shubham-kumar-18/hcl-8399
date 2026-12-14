import { useState } from "react";
import { apiClient } from "../../shared/api/apiClient.js";
import { PageHeader } from "../../shared/ui/PageHeader.jsx";
import {
  DataState,
  Feedback,
  Panel,
  Status,
  Table,
  useAction,
  useRequest,
} from "../../shared/ui/WorkspaceUi.jsx";

function LocationEditor({ initialValue, onSave, onCancel, working }) {
  const [form, setForm] = useState(
    initialValue ?? {
      name: "",
      code: "",
      address: "",
      type: "WAREHOUSE",
      contactInfo: "",
      active: true,
    },
  );

  function update(event) {
    const { name, value, checked, type } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  return (
    <form
      className="form-stack"
      onSubmit={(event) => {
        event.preventDefault();
        onSave(form);
      }}
    >
      <label>
        Location name
        <input
          name="name"
          maxLength="120"
          onChange={update}
          required
          value={form.name}
        />
      </label>
      <label>
        Location code
        <input
          name="code"
          maxLength="40"
          onChange={update}
          required
          value={form.code}
        />
      </label>
      <label>
        Type
        <select name="type" onChange={update} value={form.type}>
          <option value="WAREHOUSE">Warehouse</option>
          <option value="STORE">Store</option>
        </select>
      </label>
      <label>
        Contact information
        <input
          name="contactInfo"
          maxLength="160"
          onChange={update}
          value={form.contactInfo ?? ""}
        />
      </label>
      <label>
        Address
        <textarea
          name="address"
          maxLength="500"
          onChange={update}
          rows="3"
          value={form.address ?? ""}
        />
      </label>
      <label className="check">
        <input
          checked={form.active}
          name="active"
          onChange={update}
          type="checkbox"
        />
        Active location
      </label>
      <div className="form-actions">
        <button className="button button-primary" disabled={working}>
          Save location
        </button>
        {onCancel && (
          <button
            className="button button-secondary"
            onClick={onCancel}
            type="button"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export function LocationsPage() {
  const request = useRequest(() => apiClient.locations());
  const action = useAction(request.reload);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const locations = Array.isArray(request.data) ? request.data : [];

  async function save(form) {
    const saved = await action.run(
      () => apiClient.saveLocation(form, editing?.id),
      "Location saved.",
    );
    if (saved) {
      setEditing(null);
      setShowForm(false);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="WORKSPACE"
        title="Locations"
        description="Manage your stores and warehouses."
        action={
          <button
            className="button button-primary"
            onClick={() => {
              setEditing(null);
              setShowForm(true);
            }}
          >
            Add location
          </button>
        }
      />
      <Feedback error={action.error} success={action.success} />
      {showForm && (
        <Panel title={editing ? "Edit location" : "Add location"}>
          <LocationEditor
            initialValue={editing}
            onSave={save}
            onCancel={() => setShowForm(false)}
            working={action.working}
          />
        </Panel>
      )}
      <DataState loading={request.loading} error={request.error}>
        <Panel title="Locations">
          <Table headers={["Name", "Code", "Type", "Contact", "Status", ""]}>
            {locations.map((location) => (
              <tr key={location.id}>
                <td>{location.name}</td>
                <td>{location.code}</td>
                <td>{location.type}</td>
                <td>{location.contactInfo || "—"}</td>
                <td>
                  <Status value={location.active ? "Active" : "Inactive"} />
                </td>
                <td>
                  <button
                    className="table-action"
                    onClick={() => {
                      setEditing(location);
                      setShowForm(true);
                    }}
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </Table>
        </Panel>
      </DataState>
    </>
  );
}
