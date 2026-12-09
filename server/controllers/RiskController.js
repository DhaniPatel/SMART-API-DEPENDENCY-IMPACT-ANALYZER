
import RiskService from "../services/RiskService.js";

export const RiskController = {
  async analyze(req, res) {
    const { repositoryId } = req.params;
    const { fileId } = req.query;

    if (!fileId) {
      return res.status(400).json({
        success: false,
        message: "fileId query parameter is required.",
      });
    }

    const result = await RiskService.analyze(
      repositoryId,
      fileId,
      req.auth.userId
    );

    res.json({
      success: true,
      message: "Risk analysis completed successfully.",
      data: result,
    });
  },
};
