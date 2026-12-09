
export const RiskEngine = Object.freeze({
  analyze(impactResult) {
    if (!impactResult || typeof impactResult.totalAffected !== "number") {
      throw new Error("Valid impact analysis result is required.");
    }

    const totalAffected = impactResult.totalAffected;

    let riskScore;
    let riskLevel;
    let description;

    if (totalAffected === 0) {
      riskScore = 0;
      riskLevel = "LOW";
      description = "No dependent files are affected.";
    } else if (totalAffected <= 2) {
      riskScore = 25;
      riskLevel = "LOW";
      description = "A small number of files may be affected.";
    } else if (totalAffected <= 5) {
      riskScore = 50;
      riskLevel = "MEDIUM";
      description = "Multiple files may be affected. Review dependencies carefully.";
    } else if (totalAffected <= 10) {
      riskScore = 75;
      riskLevel = "HIGH";
      description = "A significant number of files may be affected. Testing is strongly recommended.";
    } else {
      riskScore = 95;
      riskLevel = "CRITICAL";
      description = "A large number of files may be affected. Thorough testing is essential.";
    }

    return {
      riskScore,
      riskLevel,
      totalAffected,
      description,
    };
  },
});
