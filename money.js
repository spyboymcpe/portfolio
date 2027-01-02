// Spending takes Win balance first, then Deposit. firestore.rules enforces the same.
const r2 = n => Math.round(n * 100) / 100;

export function planSpend(data, amount, winOnly = false) {
  const win = Number(data?.winBalance ?? data?.cashBalance ?? 0);
  const dep = Number(data?.depositBalance ?? 0);
  if (!(amount > 0)) throw new Error("Invalid amount");
  if (winOnly && win < amount) throw new Error("Not enough Win balance");
  if (r2(win + dep) < amount) throw new Error("Not enough balance");
  const winBalance = win >= amount ? r2(win - amount) : 0;
  const depositBalance = win >= amount ? dep : r2(dep - (amount - win));
  return { winBalance, depositBalance, cashBalance: r2(winBalance + depositBalance) };
}

// Balance change and the record it pays for are saved together, or not at all.
// opRef: the record being paid for. col is its top-level collection.
export async function paidWrite(F, db, uid, amount, col, opId, write) {
  await F.runTransaction(db, async tx => {
    const uRef = F.doc(db, "users", uid);
    const snap = await tx.get(uRef);
    tx.update(uRef, { ...planSpend(snap.data(), amount, col === "withdrawals"), lastOp: { col, id: opId } });
    write(tx);
  });
}

// Admin actions: act only while the record is still waiting, so money moves once.
export function settle(F, db, ref, isOpen, apply) {
  return F.runTransaction(db, async tx => {
    const snap = await tx.get(ref);
    if (!snap.data() || !isOpen(snap.data())) throw new Error("Already handled");
    await apply(tx, snap.data());
  });
}

// A second tap while the first is still working joins it instead of sending again.
const running = new Map();
export function once(key, fn) {
  if (!running.has(key)) running.set(key, Promise.resolve().then(fn).finally(() => running.delete(key)));
  return running.get(key);
}

// The same order keeps the same record id until it succeeds, so a retry after a lost
// reply is refused by the rules instead of charging again.
const ids = new Map();
export const orderId = (key, make) => ids.get(key) ?? ids.set(key, make()).get(key);
export const orderDone = key => ids.delete(key);
