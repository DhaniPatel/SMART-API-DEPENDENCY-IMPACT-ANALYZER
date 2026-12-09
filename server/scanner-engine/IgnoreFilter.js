const ignoredFolders = [

    "node_modules",
    ".git",
    "dist",
    "build",
    ".next",
    "coverage",
    ".vscode"

];

export function shouldIgnore(name){

    return ignoredFolders.includes(name);

}