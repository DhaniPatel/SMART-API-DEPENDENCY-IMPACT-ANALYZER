
import path from "path";

import RepositoryRepository from "../repositories/RepositoryRepository.js";

import { ZipExtractor } from "../scanner-engine/ZipExtractor.js";
import { FileExplorer } from "../scanner-engine/FileExplorer.js";

import { ParserEngine } from "../parser-engine/ParserEngine.js";
import { DependencyEngine } from "../dependency-engine/DependencyEngine.js";
import { GraphEngine } from "../graph-engine/GraphEngine.js";

function normalizePath(filePath) {
    return path.normalize(path.resolve(filePath));
}

function joinRoutePaths(prefix, routePath) {
    const combined = `/${prefix}/${routePath}`
        .replace(/\/+/g, "/");

    if (combined.length > 1) {
        return combined.replace(/\/$/, "");
    }

    return "/";
}

function discoverApiEndpoints(parsedFiles) {
    const successfulFiles = parsedFiles.filter(file => file.success);

    const endpoints = [];

    for (const appFile of successfulFiles) {
        if (!appFile.routeMounts?.length) continue;

        for (const mount of appFile.routeMounts) {
            // Find the import that corresponds to this router variable.
            const routerImport = appFile.imports?.find(
                item => item.localName === mount.routerName
            );

            if (!routerImport) continue;

            const routeFilePath = normalizePath(
                path.resolve(
                    path.dirname(appFile.filePath),
                    routerImport.source
                )
            );

            const routeFile = successfulFiles.find(
                file => normalizePath(file.filePath) === routeFilePath
            );

            if (!routeFile) continue;

            for (const route of routeFile.apiRoutes || []) {
                // Find the named controller import matching the handler.
                const controllerImport = routeFile.imports?.find(
                    item => item.localName === route.handler
                );

                let controllerFile = null;

                if (controllerImport) {
                    controllerFile = path
                        .relative(
                            path.dirname(routeFile.filePath),
                            path.resolve(
                                path.dirname(routeFile.filePath),
                                controllerImport.source
                            )
                        )
                        .split(path.sep)
                        .join("/");
                }

                const fullPath = joinRoutePaths(
                    mount.prefix,
                    route.path
                );

                endpoints.push({
                    method: route.method,
                    path: fullPath,
                    handler: route.handler,
                    routeFile: path
                        .relative(
                            path.dirname(appFile.filePath),
                            routeFile.filePath
                        )
                        .split(path.sep)
                        .join("/"),
                    controllerFile,
                });
            }
        }
    }

    // Remove duplicate endpoints.
    const uniqueEndpoints = new Map();

    for (const endpoint of endpoints) {
        const key = `${endpoint.method}:${endpoint.path}`;
        uniqueEndpoints.set(key, endpoint);
    }

    return [...uniqueEndpoints.values()];
}

class ScannerService {

    async start(repositoryId) {

        console.log("========== SCAN STARTED ==========");

        try {

            const repository =
                await RepositoryRepository.findById(repositoryId);

            if (!repository) {
                throw new Error("Repository not found");
            }

            await RepositoryRepository.update(
                repositoryId,
                {
                    status: "SCANNING",
                    scanStatus: "SCANNING",
                }
            );

            // STEP 1: Extract ZIP
            const extractedPath =
                await ZipExtractor.extract(repository.filePath);

            // STEP 2: Discover all files
            const files =
                FileExplorer.scan(extractedPath);

            // STEP 3: Identify JavaScript files
            const javascriptFiles = files.filter(file => {
                const lowerFile = file.toLowerCase();

                return (
                    lowerFile.endsWith(".js") ||
                    lowerFile.endsWith(".mjs") ||
                    lowerFile.endsWith(".cjs")
                );
            });

            // STEP 4: Classify files
            const routeFiles = javascriptFiles.filter(file =>
                file.toLowerCase().includes("route")
            );

            const controllerFiles = javascriptFiles.filter(file =>
                file.toLowerCase().includes("controller")
            );

            const serviceFiles = javascriptFiles.filter(file =>
                file.toLowerCase().includes("service")
            );

            // STEP 5: Parse JavaScript files
            const parsedFiles =
                ParserEngine.parseFiles(javascriptFiles);

            // STEP 6: Resolve dependencies
            const dependencyData = DependencyEngine.analyze(
                parsedFiles,
                extractedPath
            );

            // STEP 7: Build dependency graph
            const graph =
                GraphEngine.build(dependencyData);

            // STEP 8: Discover Express API endpoints
            const apiEndpoints =
                discoverApiEndpoints(parsedFiles);

            // STEP 9: Generate summary
            const summary = {
                totalFiles: files.length,
                javascriptFiles: javascriptFiles.length,
                routeFiles: routeFiles.length,
                controllerFiles: controllerFiles.length,
                serviceFiles: serviceFiles.length,
            };

            // STEP 10: Generate analysis
            const analysis = {
                parsedFiles: parsedFiles.length,

                successfulParses: parsedFiles.filter(
                    file => file.success
                ).length,

                failedParses: parsedFiles.filter(
                    file => !file.success
                ).length,

                totalDependencies: dependencyData.totalEdges,

                totalApiEndpoints: apiEndpoints.length,

                graph,
                apiEndpoints,
            };

            // STEP 11: Save all scan results
            await RepositoryRepository.update(repositoryId, {
                status: "COMPLETED",
                scanStatus: "SCANNED",
                scanSummary: summary,

                scanAnalysis: {
                    graph,
                    totalDependencies: dependencyData.totalEdges,
                    totalNodes: dependencyData.totalNodes,
                    apiEndpoints,
                    totalApiEndpoints: apiEndpoints.length,
                },
            });

            console.log("SCAN SUMMARY:", summary);

            console.log("DISCOVERED API ENDPOINTS:", apiEndpoints);

            console.log("ANALYSIS:", {
                parsedFiles: analysis.parsedFiles,
                successfulParses: analysis.successfulParses,
                failedParses: analysis.failedParses,
                totalDependencies: analysis.totalDependencies,
                totalApiEndpoints: analysis.totalApiEndpoints,
            });

            console.log("========== SCAN COMPLETED ==========");

            return {
                ...summary,
                analysis,
            };

        } catch (error) {

            await RepositoryRepository.update(
                repositoryId,
                {
                    status: "FAILED",
                    scanStatus: "FAILED",
                }
            );

            console.error("SCANNER ERROR:", error);

            throw error;
        }
    }
}

export default new ScannerService();
