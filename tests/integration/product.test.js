// tests/integration/product.test.js
process.env.JWT_SECRET = "test-secret-at-least-32-characters-long!!";
process.env.ALGORITHM = "HS256";
process.env.ACCESS_TOKEN_EXPIRE_TIME = "300";
process.env.REFRESH_TOKEN_EXPIRE_TIME = "604800";
process.env.NODE_ENV = "test";

const request = require("supertest");
const app = require("../../src/app");
const Role = require("../../src/models/role.model");

require("../setup");

let adminToken;
let categoryId;

beforeEach(async () => {
  await Role.create([{ roleName: "user" }, { roleName: "admin" }]);

  await request(app).post("/api/v1/auth/signup").send({
    name: "Admin",
    email: "admin@example.com",
    password: "password123",
    confirmPassword: "password123",
    roles: ["admin"],
  });
  const adminRes = await request(app).post("/api/v1/auth/signin").send({
    email: "admin@example.com",
    password: "password123",
  });
  adminToken = adminRes.body.data.accessToken;

  // Create a leaf category to attach products to
  const catRes = await request(app)
    .post("/api/v1/categories")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({ name: "Electronics", slug: "electronics" });
  categoryId = catRes.body.data._id;
});

const makeProduct = (overrides = {}) => ({
  name: "Test Widget",
  slug: "test-widget",
  price: 19.99,
  categoryId,
  ...overrides,
});

describe("POST /api/v1/products", () => {
  test("201 — admin can create a product", async () => {
    const res = await request(app)
      .post("/api/v1/products")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(makeProduct());
    expect(res.status).toBe(201);
    expect(res.body.data.name).toBe("Test Widget");
  });

  test("401 — unauthenticated request is rejected", async () => {
    const res = await request(app).post("/api/v1/products").send(makeProduct());
    expect(res.status).toBe(401);
  });

  test("400 — rejects missing name/slug/categoryId", async () => {
    const res = await request(app)
      .post("/api/v1/products")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ price: 10 });
    expect(res.status).toBe(400);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  test("400 — rejects duplicate product name", async () => {
    await request(app)
      .post("/api/v1/products")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(makeProduct());
    const res = await request(app)
      .post("/api/v1/products")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(makeProduct());
    expect(res.status).toBe(400);
  });
});

describe("GET /api/v1/products", () => {
  test("200 — returns paginated products list", async () => {
    await request(app)
      .post("/api/v1/products")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(makeProduct());
    const res = await request(app).get("/api/v1/products");
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.total).toBe(1);
    expect(res.body.page).toBe(1);
    expect(res.body.pages).toBe(1);
  });

  test("200 — pagination params are respected", async () => {
    const res = await request(app).get("/api/v1/products?page=1&limit=5");
    expect(res.status).toBe(200);
    expect(res.body.page).toBe(1);
  });
});

describe("GET /api/v1/products/:productId", () => {
  test("200 — returns product by id", async () => {
    const createRes = await request(app)
      .post("/api/v1/products")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(makeProduct());
    const { _id } = createRes.body.data;
    const res = await request(app).get(`/api/v1/products/${_id}`);
    expect(res.status).toBe(200);
    expect(res.body.data._id).toBe(_id);
  });

  test("404 — unknown id returns not found", async () => {
    const res = await request(app).get(
      "/api/v1/products/000000000000000000000000",
    );
    expect(res.status).toBe(404);
  });
});

describe("PATCH /api/v1/products/:productId", () => {
  test("200 — admin can update a product", async () => {
    const createRes = await request(app)
      .post("/api/v1/products")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(makeProduct());
    const { _id } = createRes.body.data;
    const res = await request(app)
      .patch(`/api/v1/products/${_id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ price: 29.99 });
    expect(res.status).toBe(200);
    expect(res.body.data.price).toBe(29.99);
  });

  test("401 — unauthenticated request is rejected", async () => {
    const createRes = await request(app)
      .post("/api/v1/products")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(makeProduct());
    const { _id } = createRes.body.data;
    const res = await request(app)
      .patch(`/api/v1/products/${_id}`)
      .send({ price: 1 });
    expect(res.status).toBe(401);
  });
});

describe("DELETE /api/v1/products/:productId", () => {
  test("204 — admin can soft-delete a product", async () => {
    const createRes = await request(app)
      .post("/api/v1/products")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(makeProduct());
    const { _id } = createRes.body.data;
    const res = await request(app)
      .delete(`/api/v1/products/${_id}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.status).toBe(204);
  });

  test("404 — deleting a non-existent product returns 404", async () => {
    const res = await request(app)
      .delete("/api/v1/products/000000000000000000000000")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.status).toBe(404);
  });
});
