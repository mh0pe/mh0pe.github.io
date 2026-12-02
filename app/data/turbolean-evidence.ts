// The published receipt was generated from the measured revision, not from
// the later commit that records the receipt or from a moving upstream branch.
export const turboLeanReceipt = {
  receiptCommit: "33edb2ddad34fcc6c7d834f1b4e6d17f51b2c0ae",
  measuredRevision: "00045873f1a13ecc38c519f1b0b5b6557570ef08",
  toolchain: "Lean 4.35.0",
  rows: [
    { id: "targeted", label: "Targeted C1 tests", total: 902, proved: 880, loweredUnproved: 0, rejected: 22 },
    { id: "stdlib", label: "Std/Init + C2", total: 1805, proved: 48, loweredUnproved: 65, rejected: 1692 },
    { id: "batteries", label: "Pinned Batteries", total: 10658, proved: 53, loweredUnproved: 1066, rejected: 9539 },
  ],
} as const;

export const turboLeanEssayPath = "/blog/where-the-proof-stops/";
export const formatDeclarationCount = (value: number) => value.toLocaleString("en-US");
