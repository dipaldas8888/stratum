import { Inquiry, Order, Quote } from "../../models/commerce.model";
import { Dataset } from "../../models/dataset.model";
import { ApiError } from "../../utils/ApiError";

export class CompanyService {
  async submitInquiry(
    input: {
      contactName: string;
      contactEmail: string;
      companyName: string;
      type: "custom_data_collection" | "annotation_project" | "dataset_purchase" | "partnership";
      message: string;
      budget?: string;
    },
    companyId?: string
  ) {
    return Inquiry.create({
      ...input,
      companyId: companyId || null,
      status: "new",
    });
  }

  async getMyInquiries(companyId: string) {
    return Inquiry.find({ companyId }).sort({ createdAt: -1 }).lean();
  }

  async getMyQuotes(companyId: string) {
    return Quote.find({ companyId }).populate("inquiryId").sort({ createdAt: -1 }).lean();
  }

  async acceptQuote(quoteId: string, companyId: string) {
    const quote = await Quote.findOne({ _id: quoteId, companyId });
    if (!quote) {
      throw new ApiError(404, "Quote not found", "QUOTE_NOT_FOUND");
    }
    if (quote.status !== "sent") {
      throw new ApiError(400, "Quote can no longer be accepted", "INVALID_QUOTE_STATUS");
    }

    quote.status = "accepted";
    await quote.save();

    await Inquiry.findByIdAndUpdate(quote.inquiryId, { $set: { status: "won" } });

    const order = await Order.create({
      companyId,
      quoteId: quote._id,
      amount: quote.amount,
      status: "in_progress",
    });

    return { quote, order };
  }

  async getMyOrders(companyId: string) {
    return Order.find({ companyId })
      .populate("datasetId", "title category format")
      .populate("quoteId", "amount terms")
      .sort({ createdAt: -1 })
      .lean();
  }

  async getOrderDownloadLink(orderId: string, companyId: string) {
    const order = await Order.findOne({ _id: orderId, companyId }).lean();
    if (!order) {
      throw new ApiError(404, "Order not found", "ORDER_NOT_FOUND");
    }
    if (!["paid", "delivered", "approved"].includes(order.status)) {
      throw new ApiError(403, "Order payment or delivery is not complete yet", "ORDER_NOT_READY");
    }

    let fileKey = order.downloadUrl;
    if (!fileKey && order.datasetId) {
      const ds = await Dataset.findById(order.datasetId).lean();
      fileKey = ds?.fileKey || "";
    }

    return {
      orderId: order._id.toString(),
      downloadUrl: fileKey || `/api/v1/downloads/placeholder/${order._id.toString()}`,
      expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
    };
  }
}
