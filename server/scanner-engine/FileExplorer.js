// import fs from "fs";
// import path from "path";
// import { shouldIgnore } from "./IgnoreFilter.js";

// function walk(directory, files = []){

//     const entries =
//         fs.readdirSync(directory);

//     for(const entry of entries){

//         const fullPath =
//             path.join(directory, entry);

//         const stat =
//             fs.statSync(fullPath);

//         if(stat.isDirectory()){

//             if(shouldIgnore(entry))
//                 continue;

//             walk(fullPath, files);

//         }

//         else{

//             if(

//                 fullPath.endsWith(".js") ||

//                 fullPath.endsWith(".mjs") ||

//                 fullPath.endsWith(".cjs")

//             ){

//                 files.push(fullPath);

//             }

//         }

//     }

//     return files;

// }

// export const FileExplorer = Object.freeze({

//     scan(root){

//         return walk(root);

//     }

// });
import fs from "fs";
import path from "path";
import { shouldIgnore } from "./IgnoreFilter.js";

function walk(directory, files = []) {

    const entries = fs.readdirSync(directory);

    for (const entry of entries) {

        const fullPath = path.join(directory, entry);

        const stat = fs.statSync(fullPath);

        if (stat.isDirectory()) {

            if (shouldIgnore(entry)) {
                continue;
            }

            walk(fullPath, files);

        } else {

            files.push(fullPath);

        }
    }

    return files;
}

export const FileExplorer = Object.freeze({

    scan(root) {

        console.log("=================================");
        console.log("FILE SCAN STARTED");
        console.log("Root:", root);

        const files = walk(root);

        console.log("Total files found:", files.length);

        console.log("=================================");

        return files;
    }

});