import { Dataset } from "../../models/dataset.model";
import { Order } from "../../models/commerce.model";
import { ApiError } from "../../utils/ApiError";
import { getPagination } from "../../utils/pagination";

export class DatasetsService {
  async listPublic(query: Record<string, unknown>) {
    const { page, limit, skip } = getPagination(query);
    const filter: Record<string, unknown> = { status: "published" };

    if (query.category) filter.category = String(query.category);
    if (query.format) filter.format = String(query.format);
    if (query.q) {
      filter.$or = [
        { title: { $regex: String(query.q), $options: "i" } },
        { description: { $regex: String(query.q), $options: "i" } },
      ];
    }

    const [items, total] = await Promise.all([
      Dataset.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Dataset.countDocuments(filter),
    ]);

    return { items, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  }

  async getById(id: string) {
    const dataset = await Dataset.findById(id).lean();
    if (!dataset) {
      throw new ApiError(404, "Dataset not found", "DATASET_NOT_FOUND");
    }
    return dataset;
  }

  async orderDataset(datasetId: string, companyId: string) {
    const dataset = await Dataset.findById(datasetId).lean();
    if (!dataset || dataset.status !== "published") {
      throw new ApiError(404, "Dataset not available", "DATASET_UNAVAILABLE");
    }

    return Order.create({
      companyId,
      datasetId: dataset._id,
      amount: dataset.price,
      status: "pending_payment",
    });
  }
}
