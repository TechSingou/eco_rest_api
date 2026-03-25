// tests/integration/category.test.js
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
let userToken;

beforeEach(async () => {
  await Role.create([{ roleName: "user" }, { roleName: "admin" }]);

  // Register and sign in an admin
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

  // Register and sign in a plain user
  await request(app).post("/api/v1/auth/signup").send({
    name: "User",
    email: "user@example.com",
    password: "password123",
    confirmPassword: "password123",
    roles: ["user"],
  });
  const userRes = await request(app).post("/api/v1/auth/signin").send({
    email: "user@example.com",
    password: "password123",
  });
  userToken = userRes.body.data.accessToken;
});

const newCat = { name: "Electronics", slug: "electronics" };

describe("POST /api/v1/categories", () => {
  test("201 — admin can create a category", async () => {
    const res = await request(app)
      .post("/api/v1/categories")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(newCat);
    expect(res.status).toBe(201);
    expect(res.body.data.name).toBe("Electronics");
  });

  test("403 — plain user cannot create a category", async () => {
    const res = await request(app)
      .post("/api/v1/categories")
      .set("Authorization", `Bearer ${userToken}`)
      .send(newCat);
    expect(res.status).toBe(403);
  });

  test("401 — unauthenticated request is rejected", async () => {
    const res = await request(app).post("/api/v1/categories").send(newCat);
    expect(res.status).toBe(401);
  });

  test("400 — rejects duplicate category name", async () => {
    await request(app)
      .post("/api/v1/categories")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(newCat);
    const res = await request(app)
      .post("/api/v1/categories")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(newCat);
    expect(res.status).toBe(400);
  });
});

describe("GET /api/v1/categories", () => {
  test("200 — returns category tree for authenticated user", async () => {
    await request(app)
      .post("/api/v1/categories")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(newCat);
    const res = await request(app)
      .get("/api/v1/categories")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBe(1);
  });

  test("401 — unauthenticated request is rejected", async () => {
    const res = await request(app).get("/api/v1/categories");
    expect(res.status).toBe(401);
  });
});

describe("PATCH /api/v1/categories/:categoryId", () => {
  test("200 — admin can update a category", async () => {
    const createRes = await request(app)
      .post("/api/v1/categories")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(newCat);
    const { _id } = createRes.body.data;
    const res = await request(app)
      .patch(`/api/v1/categories/${_id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ name: "Updated Electronics" });
    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe("Updated Electronics");
  });

  test("403 — plain user cannot update a category", async () => {
    const createRes = await request(app)
      .post("/api/v1/categories")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(newCat);
    const { _id } = createRes.body.data;
    const res = await request(app)
      .patch(`/api/v1/categories/${_id}`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ name: "Hacked" });
    expect(res.status).toBe(403);
  });
});

describe("DELETE /api/v1/categories/:categoryId", () => {
  test("204 — admin can soft-delete a category", async () => {
    const createRes = await request(app)
      .post("/api/v1/categories")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(newCat);
    const { _id } = createRes.body.data;
    const res = await request(app)
      .delete(`/api/v1/categories/${_id}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.status).toBe(204);
  });

  test("403 — plain user cannot delete a category", async () => {
    const createRes = await request(app)
      .post("/api/v1/categories")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(newCat);
    const { _id } = createRes.body.data;
    const res = await request(app)
      .delete(`/api/v1/categories/${_id}`)
      .set("Authorization", `Bearer ${userToken}`);
    expect(res.status).toBe(403);
  });
});
