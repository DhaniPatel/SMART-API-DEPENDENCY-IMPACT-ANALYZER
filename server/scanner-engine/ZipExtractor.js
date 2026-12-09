// import AdmZip from "adm-zip";
// import fs from "fs-extra";
// import path from "path";

// export const ZipExtractor = Object.freeze({

//     async extract(zipPath){

//         const repositoryName =
//             path.basename(zipPath, ".zip");

//         const extractPath =
//             path.join("temp", repositoryName);

//         await fs.ensureDir(extractPath);

//         const zip = new AdmZip(zipPath);

//         zip.extractAllTo(extractPath, true);

//         return extractPath;

//     }

// });

import AdmZip from "adm-zip";
import fs from "fs-extra";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const ZipExtractor = Object.freeze({

    async extract(zipPath) {

        console.log("=================================");
        console.log("ZIP EXTRACTION STARTED");
        console.log("ZIP path:", zipPath);

        const repositoryName =
            path.basename(zipPath, ".zip");

        const extractPath =
            path.resolve(__dirname, "..", "temp", repositoryName);

        console.log("Extraction path:", extractPath);

        await fs.ensureDir(extractPath);

        const zip = new AdmZip(zipPath);

        console.log("ZIP entries:", zip.getEntries().length);

        zip.extractAllTo(extractPath, true);

        console.log("ZIP extraction completed");
        console.log("=================================");

        return extractPath;
    }

});