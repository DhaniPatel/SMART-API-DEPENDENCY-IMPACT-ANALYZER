import ScannerService from "../services/ScannerService.js";

export const ScannerController = {

    async start(req, res) {

        const summary =
            await ScannerService.start(
                req.params.repositoryId
            );

        res.json({

            success: true,

            message:
                "Repository scanned successfully.",

            summary,

        });

    },

};