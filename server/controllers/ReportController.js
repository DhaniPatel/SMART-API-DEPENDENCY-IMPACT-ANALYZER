
import ReportService from "../services/ReportService.js";

export const ReportController = Object.freeze({
  async generate(req, res) {
    const { repositoryId } = req.params;
    const { fileId } = req.query;

    const report = await ReportService.generate(
      repositoryId,
      req.auth.userId,
      fileId || null
    );

    res.status(200).json({
      success: true,
      message: "Report generated successfully.",
      data: report,
    });
  },
});
