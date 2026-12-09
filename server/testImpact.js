import { ImpactEngine } from "./impact-engine/ImpactEngine.js";
import { RiskEngine } from "./risk-engine/RiskEngine.js";

const graph = {
    edges: [
        {
            source: "app.js",
            target: "routes/user.routes.js"
        },
        {
            source: "routes/user.routes.js",
            target: "controllers/userController.js"
        },
        {
            source: "controllers/userController.js",
            target: "services/userService.js"
        }
    ]
};

const impact = ImpactEngine.analyze(
    "services/userService.js",
    graph
);

const risk = RiskEngine.calculate(impact);

console.log("IMPACT:", impact);
console.log("RISK:", risk);