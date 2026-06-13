import { NextResponse } from "next/server";
import { ZodError } from "zod";

/** Wraps a route handler with uniform error → HTTP mapping. */
export function withErrorHandling<Args extends unknown[]>(
  handler: (...args: Args) => Promise<NextResponse>,
) {
  return async (...args: Args): Promise<NextResponse> => {
    try {
      return await handler(...args);
    } catch (error) {
      if (error instanceof ZodError) {
        return NextResponse.json(
          { error: "Invalid input", issues: error.issues },
          { status: 400 },
        );
      }
      const status =
        typeof error === "object" &&
        error !== null &&
        "status" in error &&
        typeof error.status === "number"
          ? error.status
          : 500;
      const message =
        error instanceof Error && status !== 500
          ? error.message
          : "Something went wrong";
      if (status === 500) console.error("[api]", error);
      return NextResponse.json({ error: message }, { status });
    }
  };
}
