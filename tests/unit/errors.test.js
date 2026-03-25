// tests/unit/errors.test.js
const {
  BadRequestError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
} = require("../../src/utils/errors");

describe("Custom error classes", () => {
  test("BadRequestError has statusCode 400 and stores errors array", () => {
    const err = new BadRequestError("bad input", ["field required"]);
    expect(err).toBeInstanceOf(Error);
    expect(err.statusCode).toBe(400);
    expect(err.name).toBe("BadRequestError");
    expect(err.errors).toEqual(["field required"]);
  });

  test("BadRequestError defaults errors to empty array", () => {
    const err = new BadRequestError("bad input");
    expect(err.errors).toEqual([]);
  });

  test("UnauthorizedError has statusCode 401", () => {
    const err = new UnauthorizedError("no token");
    expect(err.statusCode).toBe(401);
    expect(err.name).toBe("UnauthorizedError");
  });

  test("ForbiddenError has statusCode 403", () => {
    const err = new ForbiddenError("denied");
    expect(err.statusCode).toBe(403);
    expect(err.name).toBe("ForbiddenError");
  });

  test("NotFoundError has statusCode 404", () => {
    const err = new NotFoundError("not found");
    expect(err.statusCode).toBe(404);
    expect(err.name).toBe("NotFoundError");
  });

  test("All errors have a stack trace", () => {
    [BadRequestError, UnauthorizedError, ForbiddenError, NotFoundError].forEach(
      (Cls) => {
        const err = new Cls("msg");
        expect(err.stack).toBeDefined();
      },
    );
  });
});
