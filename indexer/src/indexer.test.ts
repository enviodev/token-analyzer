import { describe, it } from "vitest";
import { createTestIndexer, TestHelpers } from "envio";
const { Addresses } = TestHelpers;

const UNI = "0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984";
const ZERO = "0x0000000000000000000000000000000000000000";

describe("Transfers", () => {
  it("moves balance from sender to receiver and records mints", async (t) => {
    const indexer = createTestIndexer();
    const [a, b] = [Addresses.mockAddresses[0]!, Addresses.mockAddresses[1]!];

    await indexer.process({
      chains: {
        1: {
          simulate: [
            { contract: "ERC20", event: "Transfer", srcAddress: UNI, params: { from: ZERO, to: a, value: 5n } },
            { contract: "ERC20", event: "Transfer", srcAddress: UNI, params: { from: a, to: b, value: 3n } },
          ],
        },
      },
    });

    const accounts = await indexer.Account.getAll();
    const bal = (addr: string) => accounts.find((x) => x.id.toLowerCase() === `${addr}-${UNI}`.toLowerCase())?.balance;
    t.expect(bal(a)).toBe(2n);
    t.expect(bal(b)).toBe(3n);
    const mints = await indexer.Mints.getAll();
    t.expect(mints.length).toBe(1);
    t.expect(mints[0]!.value).toBe(5n);
  });
});
