import { useState } from "react";
import { apiClient } from "../../shared/api/apiClient.js";
import { PageHeader } from "../../shared/ui/PageHeader.jsx";
import {
  DataState,
  Feedback,
  Panel,
  Table,
  useRequest,
} from "../../shared/ui/WorkspaceUi.jsx";

import { formatDate, money } from "../../shared/ui/formatters.js";
export function ReportsPage() {
  const [dates, setDates] = useState({ from: "", to: "" });
  const request = useRequest(
    () => apiClient.reports(dates.from, dates.to),
    [dates.from, dates.to],
  );

  async function downloadCsv() {
    const response = await apiClient.inventoryCsv();
    if (!response.ok)
      throw new Error("Could not download the inventory report.");
    const blobUrl = URL.createObjectURL(await response.blob());
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = "stocksmart-inventory.csv";
    link.click();
    URL.revokeObjectURL(blobUrl);
  }

  return (
    <>
      <PageHeader
        eyebrow="ANALYTICS"
        title="Reports"
        description="Review stock valuation, sales and stock movement history."
        action={
          <button className="button button-primary" onClick={downloadCsv}>
            Export inventory CSV
          </button>
        }
      />
      <Feedback error={request.error} />
      <div className="panel form-grid">
        <label>
          From
          <input
            onChange={(event) =>
              setDates({ ...dates, from: event.target.value })
            }
            type="date"
            value={dates.from}
          />
        </label>
        <label>
          To
          <input
            onChange={(event) => setDates({ ...dates, to: event.target.value })}
            type="date"
            value={dates.to}
          />
        </label>
      </div>
      <DataState loading={request.loading} error="">
        {request.data && (
          <>
            {request.data.dateError && (
              <div className="alert alert-error">
                The end date must be on or after the start date.
              </div>
            )}
            {request.data.incompleteRange && (
              <div className="alert alert-error">
                Choose both dates to filter movements by date.
              </div>
            )}
            <div className="kpi-grid">
              <article className="kpi">
                <span>INVENTORY VALUE</span>
                <strong>{money(request.data.valuation)}</strong>
              </article>
              <article className="kpi">
                <span>COSTED RECORDS</span>
                <strong>{request.data.costedRecordCount}</strong>
              </article>
              <article className="kpi">
                <span>FULFILLED ORDERS</span>
                <strong>{request.data.fulfilledOrders}</strong>
              </article>
            </div>
            <Panel title="Fast-moving products">
              <Table headers={["Product", "Quantity sold"]}>
                {request.data.fastProducts.map((product) => (
                  <tr key={product.name}>
                    <td>{product.name}</td>
                    <td>{product.quantity}</td>
                  </tr>
                ))}
              </Table>
            </Panel>
            <Panel title="Inventory valuation">
              <Table
                headers={[
                  "Product",
                  "SKU",
                  "Location",
                  "On hand",
                  "Unit",
                  "Cost",
                  "Value",
                ]}
              >
                {request.data.inventory
                  .filter((row) => row.costPrice != null)
                  .map((row) => (
                    <tr key={row.id}>
                      <td>{row.productName}</td>
                      <td>{row.sku}</td>
                      <td>{row.locationName}</td>
                      <td>{row.quantity}</td>
                      <td>{row.unit}</td>
                      <td>{money(row.costPrice)}</td>
                      <td>
                        {money(Number(row.quantity) * Number(row.costPrice))}
                      </td>
                    </tr>
                  ))}
              </Table>
            </Panel>
            <Panel title="Stock movements">
              <Table
                headers={[
                  "Date",
                  "Product",
                  "Type",
                  "Quantity",
                  "Source",
                  "Destination",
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
