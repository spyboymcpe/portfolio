// extras.js - Atomic Wallet Transactions, Idempotency & Safe Balance Preservation
// Preserves original depositBalance and winBalance accounting without self-service deposit exploits.
(function () {
  'use strict';

  const inflightOps = new Set();

  function getStrings() {
    return (window.SPYBOY_I18N && window.SPYBOY_I18N.wallet) || {
      insufficientWinBalance: 'Insufficient win balance for this withdrawal.',
      insufficientTotalBalance: 'Insufficient wallet balance.',
      invalidAmount: 'Please enter a valid positive amount.',
      invalidUpi: 'Please enter a valid UPI ID.',
      withdrawSubmitted: 'Withdrawal request submitted for admin approval.',
      withdrawFailed: 'Withdrawal failed. Your balance was not deducted.',
      voucherOrdered: 'Voucher order placed successfully.',
      idListingCreated: 'Game ID listing created in marketplace.',
      duplicateRequest: 'Request already submitted. Please wait.'
    };
  }

  function generateIdempotencyKey(uid, action, amount) {
    const bucket = Math.floor(Date.now() / 15000); // 15-second idempotency window
    return `${uid}_${action}_${amount}_${bucket}`;
  }

  /**
   * Atomic Withdrawal Request:
   * Deducts winBalance and creates the withdrawal + walletTx documents in a single Firestore batch/transaction
   * so balance deduction and withdrawal request succeed or fail together (zero lost money).
   */
  window.submitAtomicWithdrawal = async function ({ db, firestoreFns, uid, amount, upiId, buttonEl }) {
    const S = getStrings();
    const numAmount = Number(amount);
    const cleanUpi = String(upiId || '').trim();

    if (!uid) {
      window.showToast('Please sign in first.', 'error');
      return false;
    }
    if (!Number.isFinite(numAmount) || numAmount < 10) {
      window.showToast(S.invalidAmount, 'error');
      return false;
    }
    if (!cleanUpi || !cleanUpi.includes('@') || cleanUpi.length < 5) {
      window.showToast(S.invalidUpi, 'error');
      return false;
    }

    const opKey = generateIdempotencyKey(uid, 'withdraw', numAmount);
    if (inflightOps.has(opKey)) {
      window.showToast(S.duplicateRequest, 'info');
      return false;
    }

    inflightOps.add(opKey);
    if (buttonEl) buttonEl.disabled = true;

    try {
      const { doc, runTransaction, serverTimestamp } = firestoreFns;
      const userRef = doc(db, 'users', uid);
      const withdrawRef = doc(db, 'withdrawals', opKey);
      const txRef = doc(db, 'walletTx', opKey);

      await runTransaction(db, async (tx) => {
        const userSnap = await tx.get(userRef);
        if (!userSnap.exists()) {
          throw new Error('User profile not found.');
        }

        const existingWithdraw = await tx.get(withdrawRef);
        if (existingWithdraw.exists()) {
          throw new Error(S.duplicateRequest);
        }

        const data = userSnap.data();
        const currentWin = Number(data.winBalance || 0);
        const currentDeposit = Number(data.depositBalance || 0);

        if (currentWin < numAmount) {
          throw new Error(S.insufficientWinBalance);
        }

        const newWin = Number((currentWin - numAmount).toFixed(2));

        tx.update(userRef, {
          winBalance: newWin,
          depositBalance: currentDeposit,
          updatedAt: serverTimestamp()
        });

        tx.set(withdrawRef, {
          uid: uid,
          amount: numAmount,
          upiId: cleanUpi,
          status: 'pending',
          idempotencyKey: opKey,
          createdAt: serverTimestamp()
        });

        tx.set(txRef, {
          uid: uid,
          type: 'withdrawal',
          amount: -numAmount,
          balanceSource: 'winBalance',
          status: 'pending',
          refId: opKey,
          createdAt: serverTimestamp()
        });
      });

      window.showToast(S.withdrawSubmitted, 'success');
      return true;
    } catch (err) {
      window.showToast(err && err.message ? err.message : S.withdrawFailed, 'error');
      return false;
    } finally {
      inflightOps.delete(opKey);
      if (buttonEl) buttonEl.disabled = false;
    }
  };

  /**
   * Atomic Store / Voucher Purchase:
   * Deducts depositBalance first, then winBalance if needed, and records voucherOrder + walletTx atomically.
   */
  window.purchaseVoucherAtomic = async function ({ db, firestoreFns, uid, itemId, itemTitle, price, buttonEl }) {
    const S = getStrings();
    const numPrice = Number(price);

    if (!uid || !Number.isFinite(numPrice) || numPrice <= 0) {
      window.showToast(S.invalidAmount, 'error');
      return false;
    }

    const opKey = generateIdempotencyKey(uid, `voucher_${itemId}`, numPrice);
    if (inflightOps.has(opKey)) {
      window.showToast(S.duplicateRequest, 'info');
      return false;
    }

    inflightOps.add(opKey);
    if (buttonEl) buttonEl.disabled = true;

    try {
      const { doc, runTransaction, serverTimestamp } = firestoreFns;
      const userRef = doc(db, 'users', uid);
      const orderRef = doc(db, 'voucherOrders', opKey);
      const txRef = doc(db, 'walletTx', opKey);

      await runTransaction(db, async (tx) => {
        const userSnap = await tx.get(userRef);
        if (!userSnap.exists()) throw new Error('User profile not found.');

        const existingOrder = await tx.get(orderRef);
        if (existingOrder.exists()) throw new Error(S.duplicateRequest);

        const data = userSnap.data();
        let dep = Number(data.depositBalance || 0);
        let win = Number(data.winBalance || 0);

        if (dep + win < numPrice) {
          throw new Error(S.insufficientTotalBalance);
        }

        if (dep >= numPrice) {
          dep = Number((dep - numPrice).toFixed(2));
        } else {
          const remainder = Number((numPrice - dep).toFixed(2));
          dep = 0;
          win = Number((win - remainder).toFixed(2));
        }

        tx.update(userRef, {
          depositBalance: dep,
          winBalance: win,
          updatedAt: serverTimestamp()
        });

        tx.set(orderRef, {
          uid: uid,
          itemId: String(itemId),
          itemTitle: String(itemTitle || 'Store Item'),
          amount: numPrice,
          status: 'pending',
          createdAt: serverTimestamp()
        });

        tx.set(txRef, {
          uid: uid,
          type: 'voucher_purchase',
          amount: -numPrice,
          status: 'completed',
          refId: opKey,
          createdAt: serverTimestamp()
        });
      });

      window.showToast(S.voucherOrdered, 'success');
      return true;
    } catch (err) {
      window.showToast(err && err.message ? err.message : S.withdrawFailed, 'error');
      return false;
    } finally {
      inflightOps.delete(opKey);
      if (buttonEl) buttonEl.disabled = false;
    }
  };
})();
