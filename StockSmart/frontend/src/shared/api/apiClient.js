const defaultHeaders = {
  Accept: "application/json",
};

async function getCsrfToken() {
  const response = await fetch("/api/auth/csrf", {
    credentials: "include",
    headers: defaultHeaders,
  });

  if (!response.ok) {
    throw new Error("Could not start a secure session. Refresh and try again.");
  }

  const payload = await response.json();
  return payload.token;
}

async function request(path, options = {}) {
  const method = options.method ?? "GET";
  const headers = new Headers(defaultHeaders);
  const hasBody = options.body !== undefined;

  if (hasBody) {
    headers.set("Content-Type", "application/json");
  }

  if (method !== "GET" && method !== "HEAD") {
    headers.set("X-XSRF-TOKEN", await getCsrfToken());
  }

  const response = await fetch(path, {
    ...options,
    method,
    headers,
    credentials: "include",
  });

  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get("content-type") ?? "";
  const payload = contentType.includes("application/json")
    ? await response.json()
    : null;

  if (!response.ok) {
    const error = new Error(
      payload?.message ?? "The request could not be completed.",
    );
    error.status = response.status;
    throw error;
  }

  return payload;
}

async function login(email, password) {
  const token = await getCsrfToken();
  const body = new URLSearchParams({
    username: email,
    password,
  });
  const response = await fetch("/login", {
    method: "POST",
    credentials: "include",
    redirect: "manual",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "X-XSRF-TOKEN": token,
    },
    body,
  });

  if (!response.ok && response.type !== "opaqueredirect") {
    throw new Error("Sign in failed. Check your email and password.");
  }

  try {
    return await request("/api/auth/me");
  } catch (error) {
    if (error.status === 401) {
      throw new Error("Sign in failed. Check your email and password.");
    }

    throw error;
  }
}

export const apiClient = {
  currentUser: () => request("/api/auth/me"),
  login,
  register: (form) =>
    request("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(form),
    }),
  logout: () => request("/logout", { method: "POST" }),
  dashboard: () => request("/api/dashboard"),
  products: (query, status) => {
    const parameters = new URLSearchParams();
    if (query) parameters.set("query", query);
    parameters.set("status", status);
    return request(`/api/products?${parameters.toString()}`);
  },
  product: (id) => request(`/api/products/${id}`),
  saveProduct: (form, id) =>
    request(id ? `/api/products/${id}` : "/api/products", {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(form),
    }),
  categories: () => request("/api/categories"),
  addCategory: (name) =>
    request("/api/categories", {
      method: "POST",
      body: JSON.stringify({ name }),
    }),
  locations: () => request("/api/locations"),
  saveLocation: (form, id) =>
    request(id ? `/api/locations/${id}` : "/api/locations", {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(form),
    }),
  inventory: () => request("/api/inventory"),
  stockOperation: (operation, form) =>
    request(`/api/inventory/${operation}`, {
      method: "POST",
      body: JSON.stringify(form),
    }),
  orders: () => request("/api/orders"),
  saveOrder: (form) =>
    request("/api/orders", {
      method: "POST",
      body: JSON.stringify(form),
    }),
  updateOrder: (id, action) =>
    request(`/api/orders/${id}/${action}`, { method: "POST" }),
  suppliers: (query = "") =>
    request(`/api/suppliers?${new URLSearchParams({ query })}`),
  supplier: (id) => request(`/api/suppliers/${id}`),
  saveSupplier: (form, id) =>
    request(id ? `/api/suppliers/${id}` : "/api/suppliers", {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(form),
    }),
  purchasing: () => request("/api/purchase-orders"),
  savePurchaseOrder: (form) =>
    request("/api/purchase-orders", {
      method: "POST",
      body: JSON.stringify(form),
    }),
  updatePurchaseOrder: (id, action) =>
    request(`/api/purchase-orders/${id}/${action}`, { method: "POST" }),
  receivePurchaseOrder: (id, form) =>
    request(`/api/purchase-orders/${id}/receipts`, {
      method: "POST",
      body: JSON.stringify(form),
    }),
  reports: (from, to) => {
    const parameters = new URLSearchParams();
    if (from) parameters.set("from", from);
    if (to) parameters.set("to", to);
    return request(`/api/reports?${parameters.toString()}`);
  },
  inventoryCsv: () =>
    fetch("/api/reports/inventory.csv", { credentials: "include" }),
};
