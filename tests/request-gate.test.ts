import { describe, expect, it } from "vitest";

import {
  createRequestGate,
  RequestLimitError,
} from "@/src/request-gate";

describe("request gate", () => {
  it("rejects accepted calls beyond the fixed-window limit", async () => {
    const gate = createRequestGate({
      maxRequests: 2,
      windowMs: 60_000,
      maxConcurrent: 1,
      now: () => 1_000,
    });

    await gate.run(async () => "first");
    await gate.run(async () => "second");

    await expect(gate.run(async () => "third")).rejects.toEqual(
      new RequestLimitError(60),
    );
  });

  it("rejects calls above the concurrency cap and releases the slot", async () => {
    const gate = createRequestGate({
      maxRequests: 10,
      windowMs: 60_000,
      maxConcurrent: 1,
    });
    let release!: () => void;
    const first = gate.run(
      () => new Promise<void>((resolve) => (release = resolve)),
    );

    await expect(gate.run(async () => "second")).rejects.toEqual(
      new RequestLimitError(1),
    );
    release();
    await first;

    await expect(gate.run(async () => "third")).resolves.toBe("third");
  });

  it("releases concurrency capacity after an operation fails", async () => {
    const gate = createRequestGate({
      maxRequests: 10,
      windowMs: 60_000,
      maxConcurrent: 1,
    });

    await expect(
      gate.run(async () => {
        throw new Error("upstream failed");
      }),
    ).rejects.toThrow("upstream failed");

    await expect(gate.run(async () => "recovered")).resolves.toBe("recovered");
  });
});
