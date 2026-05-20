const resolveName = jest.fn();

jest.mock("ethers", () => ({
  constants: { AddressZero: "0x0000000000000000000000000000000000000000" },
  ethers: {
    providers: {
      JsonRpcProvider: jest.fn().mockImplementation((url: string) => ({ url, resolveName })),
    },
    utils: {
      verifyMessage: jest.fn(),
      getAddress: jest.fn((address: string) => address),
    },
  },
}));

import { ethers } from "ethers";
import { resolveAddress } from "../handlers/comment/handlers/wallet";

describe("resolveAddress", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    resolveName.mockReset();
  });

  it("falls back to a public Ethereum RPC when the primary ENS RPC fails", async () => {
    const expected = "0x82AcFE58e0a6bE7100874831aBC56Ee13e2149e7";
    resolveName.mockRejectedValueOnce(new Error("primary down")).mockResolvedValueOnce(expected);

    await expect(resolveAddress("pavlovcik.eth")).resolves.toBe(expected);

    expect(ethers.providers.JsonRpcProvider).toHaveBeenCalledTimes(2);
    expect(ethers.providers.JsonRpcProvider).toHaveBeenNthCalledWith(1, "https://rpc-bot.ubq.fi/v1/mainnet");
    expect(ethers.providers.JsonRpcProvider).toHaveBeenNthCalledWith(2, "https://ethereum.publicnode.com");
    expect(resolveName).toHaveBeenCalledTimes(2);
  });
});
