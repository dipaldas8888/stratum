import mongoose from "mongoose";

export interface IDataset {
  title: string;
  description: string;
  category: string;
  format: string;
  size: string;
  license: string;
  provenance: string;
  price: number;
  sampleKey?: string;
  fileKey?: string;
  status: "draft" | "published" | "archived";
}

const datasetSchema = new mongoose.Schema<IDataset>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: { type: String, required: true, trim: true, index: true },
    format: { type: String, required: true, trim: true, index: true },
    size: { type: String, required: true, trim: true },
    license: { type: String, required: true, trim: true },
    provenance: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    sampleKey: { type: String, default: "" },
    fileKey: { type: String, default: "" },
    status: { type: String, enum: ["draft", "published", "archived"], default: "published" },
  },
  { timestamps: true }
);

export const Dataset = mongoose.model<IDataset>("Dataset", datasetSchema);
