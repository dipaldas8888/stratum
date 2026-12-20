import { LedgerEntry, Payout, Wallet } from "../../models/finance.model";
import { ApiError } from "../../utils/ApiError";

const MIN_PAYOUT_AMOUNT = 10;

export class PaymentsService {
  async getEarnings(userId: string) {
    const [wallet, ledger, payouts] = await Promise.all([
      Wallet.findOne({ userId }).lean(),
      LedgerEntry.find({ userId }).sort({ createdAt: -1 }).limit(50).lean(),
      Payout.find({ userId }).sort({ createdAt: -1 }).limit(20).lean(),
    ]);

    return {
      wallet: wallet || { pendingBalance: 0, approvedBalance: 0, paidBalance: 0 },
      ledger,
      payouts,
    };
  }

  async requestPayout(userId: string, amount: number, method = "manual_bank_transfer") {
    if (amount < MIN_PAYOUT_AMOUNT) {
      throw new ApiError(
        400,
        `Minimum payout amount is $${MIN_PAYOUT_AMOUNT}`,
        "MIN_PAYOUT_NOT_MET"
      );
    }

    const wallet = await Wallet.findOne({ userId });
    if (!wallet || wallet.approvedBalance < amount) {
      throw new ApiError(400, "Insufficient approved balance", "INSUFFICIENT_BALANCE");
    }

    wallet.approvedBalance -= amount;
    await wallet.save();

    const payout = await Payout.create({
      userId,
      amount,
      method,
      status: "requested",
    });

    await LedgerEntry.create({
      userId,
      type: "payout",
      amount: -amount,
      refType: "payout",
      refId: payout._id.toString(),
      note: "Payout requested",
    });

    return payout;
  }
}
