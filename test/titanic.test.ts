// The Titanic in detail: as high as she should be, light enough, and the same each time.
import { expect, test } from "vitest";
import { Part } from "../scripts/detail/kit.ts";
import { TITANIC, TITANIC_BITS } from "../scripts/detail/titanic.ts";
import { TITANIC_TOP } from "../src/pieces.ts";

async function make() {
  const part = new Part();
  TITANIC.make(part);
  return { size: part.size, bytes: await part.glb(TITANIC.title, TITANIC.changes, TITANIC_BITS) };
}
test("the detailed model is the same ship, under 8 MB", async () => {
  const [{ size, bytes }, again] = [await make(), await make()];
  expect(bytes.length).toBeLessThan(8 * 1024 * 1024);
  expect(Buffer.compare(bytes, again.bytes)).toBe(0);
  expect(Math.abs(size.from)).toBeLessThan(0.2);
  expect(Math.abs(size.to - TITANIC_TOP)).toBeLessThan(1);
});
