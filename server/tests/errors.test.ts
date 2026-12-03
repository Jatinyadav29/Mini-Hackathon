import express from "express";
import mongoose from "mongoose";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { AppError } from "../src/lib/AppError.js";
import { errorHandler } from "../src/middleware/errorHandler.js";
import { validate } from "../src/middleware/validate.js";

// A throwaway app wired with the real middleware, so no test-only routes ship in src/.
function buildTestApp() {
  const app = express();
  app.use(express.json());

  app.post(
    "/items/:id",
    validate({
      params: z.object({ id: z.coerce.number().int().positive() }),
      query: z.object({ dryRun: z.enum(["true", "false"]).default("false") }),
      body: z.object({ name: z.string().min(1), qty: z.number().int().default(1) }),
    }),
    (req, res) => {
      res.json({ data: { params: req.params, query: req.query, body: req.body } });
    },
  );

  // Express 5 forwards rejected promises from async handlers to the error handler.
  app.get("/async-app-error", async () => {
    await Promise.resolve();
    throw AppError.conflict("Already exists");
  });
  app.get("/async-crash", async () => {
    await Promise.resolve();
    throw new Error("db exploded");
  });
  app.get("/zod-throw", () => {
    z.object({ n: z.number() }).parse({ n: "x" });
  });

  app.use(errorHandler);
  return app;
}

const app = buildTestApp();

describe("validate()", () => {
  it("replaces params, query and body with parsed values", async () => {
    const res = await request(app).post("/items/7").send({ name: "Pedri" });

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({
      params: { id: 7 },
      query: { dryRun: "false" },
      body: { name: "Pedri", qty: 1 },
    });
  });

  it("returns 400 VALIDATION_ERROR listing every failing field", async () => {
    const res = await request(app).post("/items/abc?dryRun=maybe").send({ name: "" });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
    const paths = res.body.error.details.map((d: { path: string }) => d.path);
    expect(paths).toEqual(["params.id", "query.dryRun", "body.name"]);
  });
});

describe("errorHandler", () => {
  it("catches AppErrors thrown from async handlers", async () => {
    const res = await request(app).get("/async-app-error");

    expect(res.status).toBe(409);
    expect(res.body.error).toMatchObject({ code: "CONFLICT", message: "Already exists" });
  });

  it("turns unknown errors into a generic 500", async () => {
    const res = await request(app).get("/async-crash");

    expect(res.status).toBe(500);
    expect(res.body.error).toMatchObject({
      code: "INTERNAL_ERROR",
      message: "Something went wrong",
    });
    // Not production, so the stack is included for debugging.
    expect(res.body.error.stack).toContain("db exploded");
  });

  it("maps a thrown ZodError to 400 VALIDATION_ERROR", async () => {
    const res = await request(app).get("/zod-throw");

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
    expect(res.body.error.details[0].path).toBe("n");
  });
});

describe("errorHandler with Mongoose errors", () => {
  const Thing = mongoose.model(
    "ErrorTestThing",
    new mongoose.Schema({ name: { type: String, required: true } }),
  );

  const mongoApp = express();
  mongoApp.get("/validation", async () => {
    await new Thing({}).validate();
  });
  mongoApp.get("/cast", () => {
    throw new mongoose.Error.CastError("ObjectId", "nope", "_id");
  });
  mongoApp.get("/duplicate", () => {
    throw Object.assign(new Error("E11000 duplicate key"), {
      code: 11000,
      keyValue: { email: "a@x.io" },
    });
  });
  mongoApp.use(errorHandler);

  it("maps a ValidationError to 400 VALIDATION_ERROR", async () => {
    const res = await request(mongoApp).get("/validation");

    expect(res.status).toBe(400);
    expect(res.body.error).toMatchObject({
      code: "VALIDATION_ERROR",
      details: [{ path: "name", message: expect.any(String) }],
    });
  });

  it("maps a bad ObjectId to 400 INVALID_ID", async () => {
    const res = await request(mongoApp).get("/cast");

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("INVALID_ID");
  });

  it("maps a duplicate key to 409 CONFLICT without echoing the value", async () => {
    const res = await request(mongoApp).get("/duplicate");

    expect(res.status).toBe(409);
    expect(res.body.error).toEqual({
      code: "CONFLICT",
      message: "email already exists",
      details: { fields: ["email"] },
    });
  });
});
