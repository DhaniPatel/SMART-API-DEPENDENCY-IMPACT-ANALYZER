
import ImpactService from "../services/ImpactService.js";

export const ImpactController = {

    async analyze(req, res) {

        const { repositoryId } = req.params;
        const { fileId } = req.query;

        if (!fileId) {
            return res.status(400).json({
                success: false,
                message: "fileId query parameter is required.",
            });
        }

        const result = await ImpactService.analyze(
            repositoryId,
            fileId,
            req.auth.userId
        );

        res.json({
            success: true,
            message: "Impact analysis completed successfully.",
            data: result,
        });
    },

};
