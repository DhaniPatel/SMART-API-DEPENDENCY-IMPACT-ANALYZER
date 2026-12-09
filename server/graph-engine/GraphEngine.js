
export const GraphEngine = Object.freeze({

    build(dependencyData) {

        const { nodes, edges } = dependencyData;

        const graphNodes = nodes.map(node => ({
            id: node.id,
            label: node.name,
            type: node.type,
        }));

        const graphEdges = edges.map((edge, index) => ({
            id: `edge-${index + 1}`,
            source: edge.source,
            target: edge.target,
            label: edge.type,
        }));

        return {
            nodes: graphNodes,
            edges: graphEdges,
            statistics: {
                totalNodes: graphNodes.length,
                totalEdges: graphEdges.length,
            },
        };
    },

});
