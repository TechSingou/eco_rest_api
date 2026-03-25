// tests/integration/auth.test.js
process.env.JWT_SECRET = "test-secret-at-least-32-characters-long!!";
process.env.ALGORITHM = "HS256";
process.env.ACCESS_TOKEN_EXPIRE_TIME = "300";
process.env.REFRESH_TOKEN_EXPIRE_TIME = "604800";
process.env.NODE_ENV = "test";

const request = require("supertest");
const app = require("../../src/app");
const Role = require("../../src/models/role.model");

// Shared test setup (MongoMemoryServer)
require("../setup");

beforeEach(async () => {
  // Seed roles before each test (setup.js wipes collections between tests)
  await Role.create([{ roleName: "user" }, { roleName: "admin" }]);
});

const validUser = {
  name: "Test User",
  email: "test@example.com",
  password: "password123",
  confirmPassword: "password123",
  roles: ["user"],
};

// ─── Signup ──────────────────────────────────────────────────────────────────
describe("POST /api/v1/auth/signup", () => {
  test("201 — creates a new user and omits password from response", async () => {
    const res = await request(app).post("/api/v1/auth/signup").send(validUser);
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toBeDefined();
    expect(res.body.data.password).toBeUndefined();
    expect(res.body.data.email).toBe(validUser.email);
  });

  test("400 — rejects duplicate email", async () => {
    await request(app).post("/api/v1/auth/signup").send(validUser);
    const res = await request(app).post("/api/v1/auth/signup").send(validUser);
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test("400 — rejects missing required fields", async () => {
    const res = await request(app)
      .post("/api/v1/auth/signup")
      .send({ email: "incomplete@example.com" });
    expect(res.status).toBe(400);
    expect(res.body.errors).toBeDefined();
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  test("400 — rejects password mismatch", async () => {
    const res = await request(app)
      .post("/api/v1/auth/signup")
      .send({ ...validUser, confirmPassword: "wrong" });
    expect(res.status).toBe(400);
  });

  test("400 — rejects invalid role", async () => {
    const res = await request(app)
      .post("/api/v1/auth/signup")
      .send({ ...validUser, roles: ["superuser"] });
    expect(res.status).toBe(400);
  });
});

// ─── Signin ──────────────────────────────────────────────────────────────────
describe("POST /api/v1/auth/signin", () => {
  beforeEach(async () => {
    await request(app).post("/api/v1/auth/signup").send(validUser);
  });

  test("200 — returns accessToken and sets refresh_token cookie", async () => {
    const res = await request(app)
      .post("/api/v1/auth/signin")
      .send({ email: validUser.email, password: validUser.password });
    expect(res.status).toBe(200);
    expect(res.body.data.accessToken).toBeDefined();
    expect(res.body.data.refreshToken).toBeUndefined(); // must not be in body
    const cookies = res.headers["set-cookie"] || [];
    expect(cookies.some((c) => c.startsWith("refresh_token="))).toBe(true);
  });

  test("401 — rejects wrong password", async () => {
    const res = await request(app)
      .post("/api/v1/auth/signin")
      .send({ email: validUser.email, password: "wrongpassword" });
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test("401 — rejects unknown email", async () => {
    const res = await request(app)
      .post("/api/v1/auth/signin")
      .send({ email: "nobody@example.com", password: "password123" });
    expect(res.status).toBe(401);
  });
});

// ─── Refresh token ───────────────────────────────────────────────────────────
describe("POST /api/v1/auth/refresh", () => {
  let refreshCookie;

  beforeEach(async () => {
    await request(app).post("/api/v1/auth/signup").send(validUser);
    const signinRes = await request(app)
      .post("/api/v1/auth/signin")
      .send({ email: validUser.email, password: validUser.password });
    const cookies = signinRes.headers["set-cookie"] || [];
    refreshCookie = cookies.find((c) => c.startsWith("refresh_token="));
  });

  test("200 — issues a new accessToken when called with valid refresh cookie", async () => {
    const res = await request(app)
      .post("/api/v1/auth/refresh")
      .set("Cookie", refreshCookie);
    expect(res.status).toBe(200);
    expect(res.body.data.accessToken).toBeDefined();
  });

  test("401 — rejects request with no cookie", async () => {
    const res = await request(app).post("/api/v1/auth/refresh");
    expect(res.status).toBe(401);
  });
});

// ─── Logout ──────────────────────────────────────────────────────────────────
describe("POST /api/v1/auth/logout", () => {
  let refreshCookie;

  beforeEach(async () => {
    await request(app).post("/api/v1/auth/signup").send(validUser);
    const signinRes = await request(app)
      .post("/api/v1/auth/signin")
      .send({ email: validUser.email, password: validUser.password });
    const cookies = signinRes.headers["set-cookie"] || [];
    refreshCookie = cookies.find((c) => c.startsWith("refresh_token="));
  });

  test("200 — clears the refresh_token cookie", async () => {
    const res = await request(app)
      .post("/api/v1/auth/logout")
      .set("Cookie", refreshCookie);
    expect(res.status).toBe(200);
    const cleared = res.headers["set-cookie"] || [];
    expect(cleared.some((c) => c.includes("refresh_token=;"))).toBe(true);
  });
});
