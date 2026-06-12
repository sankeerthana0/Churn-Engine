import { Customer, MLFeatures, MLModelMetrics } from "../types";

// Standard sigmoid function
function sigmoid(z: number): number {
  return 1 / (1 + Math.exp(-z));
}

/**
 * Calculates raw churn probability score (0-1) for a customer based on weights.
 */
export function predictChurnProbability(customer: Customer, weights: MLFeatures): number {
  // Normalize independent variables to similar analytical scales (0 to 2)
  const xTickets = customer.supportTickets; // e.g. 0 to 6
  const xContractM2M = customer.contract === "Month-to-month" ? 2 : (customer.contract === "One year" ? 0.3 : 0);
  const xChargesNorm = (customer.monthlyCharges - 30) / 45; // e.g. normalized offset around median $75
  const xRecencyNorm = customer.recency / 15; // e.g. weeks of silence (0 to 3)
  const xFrequencyNorm = (20 - customer.frequency) / 10; // low frequency = high risk
  const xLoyaltyOffset = (8 - customer.loyaltyScore) / 4; // low loyalty score = high risk

  // Calculate log-odds equation
  let logOdds = -0.8; // Baseline intercept
  logOdds += weights.supportTicketsWeight * xTickets * 0.45;
  logOdds += weights.monthToMonthWeight * xContractM2M * 0.55;
  logOdds += weights.priceHikeWeight * xChargesNorm * 0.4;
  logOdds += weights.inactiveDaysWeight * xRecencyNorm * 0.5;
  logOdds += weights.lowFrequencyWeight * xFrequencyNorm * 0.35;
  logOdds += (1.2 * xLoyaltyOffset); // standard loyalty weight

  return Math.round(sigmoid(logOdds) * 100) / 100;
}

/**
 * Defines 'Ground Truth' for whether a customer actually churned.
 * In a real-world project, this is determined from historical logs.
 * We correlate actual churn high in 'At-Risk Premium' and 'Hibernating' groups
 * plus minor random variations to make metrics interesting and representative.
 */
export function getActualChurnLabel(customer: Customer): boolean {
  if (customer.segment === "At-Risk Premium") return true;
  if (customer.segment === "Champions") return false;
  if (customer.segment === "New Onboarders") return false;
  
  // Moderate groups
  if (customer.segment === "Hibernating") {
    // 60% actual churn
    const seed = customer.id.charCodeAt(2) + customer.id.charCodeAt(3);
    return (seed % 10) < 6;
  }
  // Loyal Customers: 5% random churn
  const seed = customer.id.charCodeAt(2) + customer.id.charCodeAt(3);
  return (seed % 20) === 0;
}

/**
 * Trains/Re-evaluates the Logistic model, calculating key statistical validation metrics.
 */
export function evaluateMLModel(customers: Customer[], weights: MLFeatures, threshold: number): {
  scoredCustomers: Customer[];
  metrics: MLModelMetrics;
} {
  const scoredCustomers = customers.map(cust => {
    return {
      ...cust,
      churnProb: predictChurnProbability(cust, weights)
    };
  });

  let truePositive = 0;
  let falsePositive = 0;
  let trueNegative = 0;
  let falseNegative = 0;

  scoredCustomers.forEach(cust => {
    const isActual = getActualChurnLabel(cust);
    const isPredicted = (cust.churnProb || 0) >= threshold;

    if (isActual && isPredicted) truePositive++;
    else if (!isActual && isPredicted) falsePositive++;
    else if (!isActual && !isPredicted) trueNegative++;
    else if (isActual && !isPredicted) falseNegative++;
  });

  const total = scoredCustomers.length;
  const accuracy = total > 0 ? (truePositive + trueNegative) / total : 0;
  
  const precisionDenominator = truePositive + falsePositive;
  const precision = precisionDenominator > 0 ? truePositive / precisionDenominator : 0;

  const recallDenominator = truePositive + falseNegative;
  const recall = recallDenominator > 0 ? truePositive / recallDenominator : 0;

  const f1Score = (precision + recall) > 0 ? (2 * precision * recall) / (precision + recall) : 0;

  // Simple ROC-AUC approximation utilizing sorting
  // Sort customers by predicted risk DESC and calculate concordance
  const sortedByRisk = [...scoredCustomers].sort((a, b) => (b.churnProb || 0) - (a.churnProb || 0));
  let positiveRankSum = 0;
  const nPositive = scoredCustomers.filter(getActualChurnLabel).length;
  const nNegative = total - nPositive;

  if (nPositive > 0 && nNegative > 0) {
    sortedByRisk.forEach((cust, index) => {
      const isActual = getActualChurnLabel(cust);
      if (isActual) {
        // Since we sorted descending, the highest risk elements are at the front (index 0).
        // Standard AUC summation assigns ranks where highest probability receives rank N, etc.
        const rank = total - index;
        positiveRankSum += rank;
      }
    });
    // Mann-Whitney U test formula for AUC
    const uStatistic = positiveRankSum - (nPositive * (nPositive + 1)) / 2;
    var rawAuc = uStatistic / (nPositive * nNegative);
    rawAuc = Math.min(1.0, Math.max(0.5, rawAuc));
  } else {
    var rawAuc = 0.5;
  }

  // Calculate dynamic features importance based directly on slider weight value ratios
  const sumWeights = weights.supportTicketsWeight + weights.monthToMonthWeight + weights.priceHikeWeight + weights.inactiveDaysWeight + weights.lowFrequencyWeight + 1.0;
  const featureImportance = [
    { name: "Support Tickets Burden", value: Math.round((weights.supportTicketsWeight / sumWeights) * 100) },
    { name: "Month-to-Month Contract", value: Math.round((weights.monthToMonthWeight / sumWeights) * 100) },
    { name: "High Monthly Billings", value: Math.round((weights.priceHikeWeight / sumWeights) * 100) },
    { name: "User Inactivity (Recency)", value: Math.round((weights.inactiveDaysWeight / sumWeights) * 100) },
    { name: "Low Platform Interaction", value: Math.round((weights.lowFrequencyWeight / sumWeights) * 100) },
    { name: "Low Customer Loyalty", value: Math.round((1.0 / sumWeights) * 100) }
  ].sort((a, b) => b.value - a.value);

  return {
    scoredCustomers,
    metrics: {
      accuracy: Math.round(accuracy * 1000) / 1000,
      precision: Math.round(precision * 1000) / 1000,
      recall: Math.round(recall * 1000) / 1000,
      f1Score: Math.round(f1Score * 1000) / 1000,
      auc: Math.round(rawAuc * 100) / 100,
      featureImportance,
      confusionMatrix: {
        trueNegative,
        falsePositive,
        falseNegative,
        truePositive
      }
    }
  };
}
