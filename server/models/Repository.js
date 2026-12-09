
import mongoose from "mongoose";

const repositorySchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    uploadType: {
      type: String,
      enum: ["ZIP", "GITHUB"],
      required: true,
    },

    githubUrl: {
      type: String,
      default: "",
      trim: true,
    },

    fileName: {
      type: String,
      default: "",
      trim: true,
    },

    filePath: {
      type: String,
      default: "",
      trim: true,
    },

    status: {
      type: String,
      enum: ["UPLOADED", "SCANNING", "COMPLETED", "FAILED"],
      default: "UPLOADED",
    },

    scanStatus: {
      type: String,
      enum: ["UPLOADED", "SCANNING", "SCANNED", "FAILED"],
      default: "UPLOADED",
    },

    // Basic scan statistics
    scanSummary: {
      totalFiles: {
        type: Number,
        default: 0,
      },

      javascriptFiles: {
        type: Number,
        default: 0,
      },

      routeFiles: {
        type: Number,
        default: 0,
      },

      controllerFiles: {
        type: Number,
        default: 0,
      },

      serviceFiles: {
        type: Number,
        default: 0,
      },
    },

    // Complete dependency analysis and graph
    scanAnalysis: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

export const Repository = mongoose.model(
  "Repository",
  repositorySchema
);
