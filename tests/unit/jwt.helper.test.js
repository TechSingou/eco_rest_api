// tests/unit/jwt.helper.test.js
process.env.JWT_SECRET = "test-secret-at-least-32-characters-long!!";
process.env.ALGORITHM = "HS256";
process.env.ACCESS_TOKEN_EXPIRE_TIME = "300";
process.env.REFRESH_TOKEN_EXPIRE_TIME = "604800";

const {
  hashToken,
  createJti,
  signAccessToken,
  signRefreshToken,
  verifyToken,
} = require("../../src/utils/jwt.helper");

const fakeUser = { _id: "64a1b2c3d4e5f6789abcdef0", email: "test@example.com" };

describe("jwt.helper", () => {
  test("hashToken returns a consistent SHA-256 hex string", () => {
    const hash1 = hashToken("my-token");
    const hash2 = hashToken("my-token");
    expect(hash1).toBe(hash2);
    expect(hash1).toHaveLength(64);
    expect(hash1).toMatch(/^[a-f0-9]+$/);
  });

  test("hashToken produces different hashes for different tokens", () => {
    expect(hashToken("token-a")).not.toBe(hashToken("token-b"));
  });

  test("createJti returns a 32-char hex string", () => {
    const jti = createJti();
    expect(jti).toHaveLength(32);
    expect(jti).toMatch(/^[a-f0-9]+$/);
  });

  test("createJti returns unique values", () => {
    const a = createJti();
    const b = createJti();
    expect(a).not.toBe(b);
  });

  test("signAccessToken produces a verifiable JWT", async () => {
    const token = signAccessToken(fakeUser);
    expect(typeof token).toBe("string");
    const decoded = await verifyToken(token);
    expect(decoded.id).toBe(fakeUser._id);
    expect(decoded.email).toBe(fakeUser.email);
  });

  test("signRefreshToken embeds jti in payload", async () => {
    const jti = createJti();
    const token = signRefreshToken(fakeUser, jti);
    const decoded = await verifyToken(token);
    expect(decoded.jti).toBe(jti);
    expect(decoded.id).toBe(fakeUser._id);
  });

  test("verifyToken rejects a tampered token", async () => {
    const token = signAccessToken(fakeUser);
    await expect(verifyToken(token + "x")).rejects.toThrow();
  });
});
