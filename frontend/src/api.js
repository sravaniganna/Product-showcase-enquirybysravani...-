const BASE_URL = "/api";

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = data.error || "Request failed";
    throw new Error(message);
  }
  return data;
}

export const api = {
  getProducts: ({ search = "", category = "", page = 1, limit = 8 } = {}) => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (category) params.set("category", category);
    params.set("page", page);
    params.set("limit", limit);
    return request(`/products?${params.toString()}`);
  },
  getProduct: (id) => request(`/products/${id}`),
  createEnquiry: (payload) =>
    request("/enquiries", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getEnquiries: (adminToken) =>
    request("/enquiries", {
      headers: adminToken ? { "x-admin-token": adminToken } : {},
    }),
};