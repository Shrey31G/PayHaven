// The simulated bank keeps its balance in memory (in rupees). It lives in one module so
// /api/balance and /api/payment share it; before, each route had its own copy and the
// balance shown on the page never went down.
const INITIAL_BALANCE = 100000000;

const store = globalThis as unknown as { __bankBalance?: number; __processedTokens?: Set<string> };
store.__bankBalance ??= INITIAL_BALANCE;
store.__processedTokens ??= new Set<string>();

export const bank = {
  get balance() {
    return store.__bankBalance!;
  },
  set balance(value: number) {
    store.__bankBalance = value;
  },
  reset() {
    store.__bankBalance = INITIAL_BALANCE;
  },
  processedTokens: store.__processedTokens!,
};
