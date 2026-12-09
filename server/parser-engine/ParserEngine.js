
import fs from "fs";
import path from "path";
import { parse } from "@babel/parser";

const HTTP_METHODS = new Set([
    "get",
    "post",
    "put",
    "patch",
    "delete",
    "options",
    "head",
    "all",
]);

function getStaticString(node) {
    if (node?.type === "StringLiteral") {
        return node.value;
    }

    if (
        node?.type === "TemplateLiteral" &&
        node.expressions.length === 0
    ) {
        return node.quasis[0]?.value?.cooked ?? "";
    }

    return null;
}

function getHandlerName(node) {
    if (!node) return "anonymous";

    if (node.type === "Identifier") {
        return node.name;
    }

    if (node.type === "MemberExpression") {
        if (node.property?.type === "Identifier") {
            return node.property.name;
        }
    }

    if (
        node.type === "ArrowFunctionExpression" ||
        node.type === "FunctionExpression"
    ) {
        return "inline handler";
    }

    return "unknown";
}

function collectDependencies(ast) {
    const dependencies = [];

    function visit(node) {
        if (!node || typeof node !== "object") return;

        if (
            node.type === "ImportDeclaration" &&
            node.source?.value
        ) {
            dependencies.push({
                source: node.source.value,
                type: "IMPORT",
            });
        }

        if (
            (
                node.type === "ExportNamedDeclaration" ||
                node.type === "ExportAllDeclaration"
            ) &&
            node.source?.value
        ) {
            dependencies.push({
                source: node.source.value,
                type: "RE_EXPORT",
            });
        }

        if (node.type === "CallExpression") {
            const firstArg = node.arguments?.[0];

            if (firstArg?.type === "StringLiteral") {
                if (
                    node.callee?.type === "Identifier" &&
                    node.callee.name === "require"
                ) {
                    dependencies.push({
                        source: firstArg.value,
                        type: "REQUIRE",
                    });
                }

                if (node.callee?.type === "Import") {
                    dependencies.push({
                        source: firstArg.value,
                        type: "DYNAMIC_IMPORT",
                    });
                }
            }
        }

        for (const value of Object.values(node)) {
            if (Array.isArray(value)) {
                value.forEach(visit);
            } else if (
                value &&
                typeof value === "object" &&
                typeof value.type === "string"
            ) {
                visit(value);
            }
        }
    }

    visit(ast);

    return dependencies;
}


function collectImportBindings(ast) {
    const bindings = [];

    for (const node of ast.program.body) {
        if (
            node.type !== "ImportDeclaration" ||
            !node.source?.value
        ) {
            continue;
        }

        for (const specifier of node.specifiers) {
            bindings.push({
                localName: specifier.local.name,
                importedName:
                    specifier.type === "ImportSpecifier"
                        ? specifier.imported.name
                        : "default",
                source: node.source.value,
            });
        }
    }

    return bindings;
}


function collectApiRoutes(ast) {
    const routes = [];

    function visit(node) {
        if (!node || typeof node !== "object") return;

        if (
            node.type === "CallExpression" &&
            node.callee?.type === "MemberExpression"
        ) {
            const method = node.callee.property?.name?.toLowerCase();

            if (HTTP_METHODS.has(method)) {
                const routePath = getStaticString(node.arguments?.[0]);

                if (routePath !== null) {
                    routes.push({
                        method: method.toUpperCase(),
                        path: routePath,
                        handler: getHandlerName(node.arguments?.[1]),
                    });
                }
            }
        }

        for (const value of Object.values(node)) {
            if (Array.isArray(value)) {
                value.forEach(visit);
            } else if (
                value &&
                typeof value === "object" &&
                typeof value.type === "string"
            ) {
                visit(value);
            }
        }
    }

    visit(ast);

    return routes;
}

function collectRouteMounts(ast) {
    const mounts = [];

    function visit(node) {
        if (!node || typeof node !== "object") return;

        if (
            node.type === "CallExpression" &&
            node.callee?.type === "MemberExpression" &&
            node.callee.property?.name === "use"
        ) {
            const prefix = getStaticString(node.arguments?.[0]);
            const routerArgument = node.arguments?.[1];

            if (
                prefix !== null &&
                routerArgument?.type === "Identifier"
            ) {
                mounts.push({
                    prefix,
                    routerName: routerArgument.name,
                });
            }
        }

        for (const value of Object.values(node)) {
            if (Array.isArray(value)) {
                value.forEach(visit);
            } else if (
                value &&
                typeof value === "object" &&
                typeof value.type === "string"
            ) {
                visit(value);
            }
        }
    }

    visit(ast);

    return mounts;
}

export const ParserEngine = Object.freeze({

    parseFile(filePath) {
        try {
            const source = fs.readFileSync(filePath, "utf8");

            const ast = parse(source, {
                sourceType: "unambiguous",
                plugins: [
                    "jsx",
                    "typescript",
                    "decorators-legacy",
                ],
            });

            return {
                filePath: path.resolve(filePath),
                success: true,
                dependencies: collectDependencies(ast),
                apiRoutes: collectApiRoutes(ast),
                imports: collectImportBindings(ast),
                routeMounts: collectRouteMounts(ast),
                error: null,
            };

        } catch (error) {
            return {
                filePath: path.resolve(filePath),
                success: false,
                dependencies: [],
                apiRoutes: [],
                imports: [],
                routeMounts: [],
                error: error.message,
            };
        }
    },

    parseFiles(files) {
        return files.map(file => this.parseFile(file));
    },

});
