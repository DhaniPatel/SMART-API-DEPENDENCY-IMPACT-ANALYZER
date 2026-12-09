
function normalizePath(filePath) {
    return String(filePath)
        .replace(/\\/g, "/")
        .replace(/^\.\//, "");
}

export const ImpactEngine = Object.freeze({

    analyze(targetFile, graph) {

        if (!targetFile) {
            throw new Error("Target file is required.");
        }

        if (!graph || !Array.isArray(graph.edges)) {
            throw new Error("A valid dependency graph is required.");
        }

        const normalizedTarget = normalizePath(targetFile);

        // Track visited files to prevent duplicate processing and cycles.
        const visited = new Set([normalizedTarget]);

        // BFS queue stores the file and its dependency distance.
        const queue = [
            {
                file: normalizedTarget,
                level: 0,
            },
        ];

        const affectedFiles = [];
        const directAffectedFiles = [];
        const indirectAffectedFiles = [];

        const impactLevels = [];

        while (queue.length > 0) {

            const current = queue.shift();

            // Find files that depend on the current file.
            const dependents = graph.edges.filter(
                edge =>
                    normalizePath(edge.target) === current.file
            );

            for (const edge of dependents) {

                const dependentFile = normalizePath(edge.source);

                // Skip already visited files.
                if (visited.has(dependentFile)) {
                    continue;
                }

                visited.add(dependentFile);

                const nextLevel = current.level + 1;

                affectedFiles.push(dependentFile);

                if (nextLevel === 1) {
                    directAffectedFiles.push(dependentFile);
                } else {
                    indirectAffectedFiles.push(dependentFile);
                }

                queue.push({
                    file: dependentFile,
                    level: nextLevel,
                });

                // Group affected files by dependency distance.
                let levelGroup = impactLevels.find(
                    item => item.level === nextLevel
                );

                if (!levelGroup) {
                    levelGroup = {
                        level: nextLevel,
                        files: [],
                    };

                    impactLevels.push(levelGroup);
                }

                levelGroup.files.push(dependentFile);
            }
        }

        return {
            target: normalizedTarget,

            affectedFiles,

            directAffectedFiles,
            indirectAffectedFiles,

            totalAffected: affectedFiles.length,

            directAffectedCount: directAffectedFiles.length,
            indirectAffectedCount: indirectAffectedFiles.length,

            impactLevels,
        };
    },

});
