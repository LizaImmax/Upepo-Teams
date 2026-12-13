import { getServerSession } from "next-auth/next";
import { NextResponse } from "next/server";
import { ZodError, ZodTypeAny, z } from "zod";
import { Prisma } from "@prisma/client";
import { authOptions } from "./auth";

export class ApiError extends Error {
  constructor(public status: number, message: string, public headers?: Record<string, string>) {
    super(message);
  }
}

export const tooManyRequests = (retryAfter: number) =>
  new ApiError(429, "Too many attempts. Please wait a few minutes and try again.", { "Retry-After": String(retryAfter) });

export const unauthorized = () => new ApiError(401, "Please sign in to continue");
export const forbidden = (msg = "You don't have permission to do that") => new ApiError(403, msg);
export const notFound = (what = "Resource") => new ApiError(404, `${what} not found`);
export const badRequest = (msg: string) => new ApiError(400, msg);

/** Returns the signed-in user or throws 401. */
export async function requireUser() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw unauthorized();
  return session.user;
}

export async function getOptionalUser() {
  const session = await getServerSession(authOptions);
  return session?.user?.id ? session.user : null;
}

/** Parses the JSON body against a zod schema, throwing 400 on failure. */
export async function parseBody<S extends ZodTypeAny>(req: Request, schema: S): Promise<z.output<S>> {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    throw badRequest("Request body must be valid JSON");
  }
  return schema.parse(json);
}

/** Wraps a route handler with consistent error responses: { error: string }. */
export function handler<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      return await fn(...args);
    } catch (err) {
      if (err instanceof ApiError) {
        return NextResponse.json({ error: err.message }, { status: err.status, headers: err.headers });
      }
      if (err instanceof ZodError) {
        const first = err.issues[0];
        const field = first?.path.join(".");
        return NextResponse.json(
          { error: field ? `${field}: ${first.message}` : first?.message ?? "Invalid input", issues: err.issues },
          { status: 400 }
        );
      }
      if (err instanceof Prisma.PrismaClientKnownRequestError) {
        if (err.code === "P2025") return NextResponse.json({ error: "Not found" }, { status: 404 });
        if (err.code === "P2002") return NextResponse.json({ error: "That already exists" }, { status: 409 });
      }
      console.error(err);
      return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
    }
  };
}
