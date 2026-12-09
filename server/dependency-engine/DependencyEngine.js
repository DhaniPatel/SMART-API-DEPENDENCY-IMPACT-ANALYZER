
import path from "path";

const extensions = [
    "",
    ".js",
    ".mjs",
    ".cjs",
    ".jsx",
    ".ts",
    ".tsx",
    ".json",
];

// Normalize absolute file paths.
function normalizeAbsolutePath(filePath) {
    return path.normalize(path.resolve(filePath));
}

// Convert absolute paths into relative paths.
function toRelativePath(filePath, rootPath) {
    return path
        .relative(rootPath, filePath)
        .split(path.sep)
        .join("/");
}

// Resolve relative imports to actual project files.
function resolveDependency(sourceFile, importPath, fileSet) {

    // Ignore external npm packages.
    if (!importPath.startsWith(".")) {
        return null;
    }

    const basePath = path.resolve(
        path.dirname(sourceFile),
        importPath
    );

    const candidates = [
        ...extensions.map(ext => basePath + ext),

        ...extensions.map(ext =>
            path.join(basePath, "index" + ext)
        ),
    ];

    return candidates.find(candidate =>
        fileSet.has(normalizeAbsolutePath(candidate))
    ) || null;
}

export const DependencyEngine = Object.freeze({

    analyze(parsedFiles, rootPath) {

        if (!Array.isArray(parsedFiles)) {
            throw new Error("parsedFiles must be an array.");
        }

        if (!rootPath) {
            throw new Error("Repository extraction root path is required.");
        }

        const absoluteRoot = normalizeAbsolutePath(rootPath);

        // Store absolute paths internally for dependency resolution.
        const fileSet = new Set(
            parsedFiles.map(file =>
                normalizeAbsolutePath(file.filePath)
            )
        );

        const nodes = [];
        const edges = [];

        for (const parsed of parsedFiles) {

            if (!parsed.filePath || !parsed.success) {
                continue;
            }

            const sourceFile = normalizeAbsolutePath(
                parsed.filePath
            );

            // Use relative paths as graph identifiers.
            const sourceRelativePath = toRelativePath(
                sourceFile,
                absoluteRoot
            );

            nodes.push({
                id: sourceRelativePath,
                name: path.basename(sourceFile),
                type: "FILE",
                parsed: parsed.success,

                // Keep absolute path for internal file operations.
                filePath: sourceFile,
            });

            for (const dependency of parsed.dependencies || []) {

                const targetFile = resolveDependency(
                    sourceFile,
                    dependency.source,
                    fileSet
                );

                if (!targetFile) {
                    continue;
                }

                const targetRelativePath = toRelativePath(
                    targetFile,
                    absoluteRoot
                );

                edges.push({
                    source: sourceRelativePath,
                    target: targetRelativePath,
                    type: dependency.type,

                    // Absolute paths retained internally.
                    sourcePath: sourceFile,
                    targetPath: targetFile,
                });
            }
        }

        return {
            nodes,
            edges,
            totalNodes: nodes.length,
            totalEdges: edges.length,
        };
    },

});
