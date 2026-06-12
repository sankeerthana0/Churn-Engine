import { Customer, SegmentDetail } from "../types";

// Seedable pseudo-random generator to ensure data remains consistent
function createRandom(seed: number) {
  return function() {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
}

const random = createRandom(42);

const FIRST_NAMES = [
  "James", "Mary", "John", "Patricia", "Robert", "Jennifer", "Michael", "Linda", "William", "Elizabeth",
  "David", "Barbara", "Richard", "Susan", "Joseph", "Jessica", "Thomas", "Sarah", "Charles", "Karen",
  "Christopher", "Nancy", "Daniel", "Lisa", "Matthew", "Betty", "Anthony", "Margaret", "Mark", "Sandra",
  "Donald", "Ashley", "Steven", "Kimberly", "Paul", "Emily", "Andrew", "Donna", "Joshua", "Michelle",
  "Kenneth", "Carol", "Kevin", "Amanda", "Brian", "Dorothy", "George", "Melissa", "Timothy", "Deborah"
];

const LAST_NAMES = [
  "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez",
  "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin",
  "Lee", "Perez", "Thompson", "White", "Harris", "Sanchez", "Clark", "Ramirez", "Lewis", "Robinson",
  "Walker", "Young", "Allen", "King", "Wright", "Scott", "Torres", "Nguyen", "Hill", "Flores",
  "Green", "Adams", "Nelson", "Baker", "Hall", "Rivera", "Campbell", "Mitchell", "Carter", "Roberts"
];

const COHORTS = [
  "2025-01", "2025-02", "2025-03", "2025-04", "2025-05", "2025-06",
  "2025-07", "2025-08", "2025-09", "2025-10", "2025-11", "2025-12"
];

export function generateMockCustomers(): Customer[] {
  const dataset: Customer[] = [];

  for (let i = 1; i <= 120; i++) {
    const fn = FIRST_NAMES[Math.floor(random() * FIRST_NAMES.length)];
    const ln = LAST_NAMES[Math.floor(random() * LAST_NAMES.length)];
    const name = `${fn} ${ln}`;
    const email = `${fn.toLowerCase()}.${ln.toLowerCase()}${Math.floor(random() * 900) + 100}@enterprise.com`;

    // Pick a cohort based on index to distribute evenly
    const cohort = COHORTS[(i - 1) % COHORTS.length];

    // Align tenure months with cohort month, assuming "current time" is mid-2026 (approx tenure calculations)
    // 2025-01: ~17 months, 2025-12: ~6 months
    const cohortIdx = COHORTS.indexOf(cohort);
    let baseTenure = 18 - cohortIdx; // 18 down to 7 months
    if (i % 5 === 0) baseTenure = Math.max(1, baseTenure - 4); // add some early churn or shorter tenures

    // Assign customer groups based on modulus to simulate clustered factors
    let segment: Customer["segment"] = "Loyal Customers";
    let contract: Customer["contract"] = "One year";
    let paymentMethod: Customer["paymentMethod"] = "Credit card";
    let monthlyCharges = 65;
    let tenure = Math.max(1, baseTenure);
    let recency = 6;
    let frequency = 12;
    let supportTickets = 1;
    let loyaltyScore = 7;

    const group = i % 5;

    if (group === 0) {
      // 1. Champions (Perfect loyalty high value)
      segment = "Champions";
      contract = i % 2 === 0 ? "Two year" : "One year";
      paymentMethod = random() > 0.5 ? "Credit card" : "Bank transfer";
      monthlyCharges = 95 + Math.floor(random() * 25); // $95 - $120
      tenure = Math.floor(14 + random() * 10); // 14 - 24 months
      recency = Math.floor(1 + random() * 4); // 1-4 days
      frequency = Math.floor(18 + random() * 8); // 18-26 logins
      supportTickets = Math.floor(random() * 2); // 0 or 1
      loyaltyScore = Math.floor(9 + random() * 2); // 9 or 10
    } else if (group === 1) {
      // 2. Loyal Customers (Good revenue, reliable)
      segment = "Loyal Customers";
      contract = random() > 0.4 ? "One year" : "Two year";
      paymentMethod = random() > 0.5 ? "Credit card" : "Electronic check";
      monthlyCharges = 70 + Math.floor(random() * 25); // $70 - $95
      tenure = Math.floor(10 + random() * 8); // 10-18 months
      recency = Math.floor(4 + random() * 6); // 4-10 days
      frequency = Math.floor(11 + random() * 6); // 11-17 logins
      supportTickets = Math.floor(random() * 3); // 0-2
      loyaltyScore = Math.floor(7 + random() * 2); // 7-8
    } else if (group === 2) {
      // 3. At-Risk Premium (High ticket count, high cost, low usage)
      segment = "At-Risk Premium";
      contract = "Month-to-month"; // Crucial churn indicator
      paymentMethod = "Electronic check";
      monthlyCharges = 100 + Math.floor(random() * 20); // $100 - $120 (Highly vulnerable to price!)
      tenure = Math.floor(2 + random() * 8); // 2-10 months
      recency = Math.floor(15 + random() * 15); // 15-30 days without contact
      frequency = Math.floor(2 + random() * 6); // 2-8 logins (dropping off)
      supportTickets = Math.floor(3 + random() * 4); // 3-6 support tickets!
      loyaltyScore = Math.floor(2 + random() * 3); // 2-4 score
    } else if (group === 3) {
      // 4. Hibernating (Low interaction, low but stable bills, dormant)
      segment = "Hibernating";
      contract = random() > 0.5 ? "Month-to-month" : "One year";
      paymentMethod = "Mailed check";
      monthlyCharges = 30 + Math.floor(random() * 20); // $30 - $50
      tenure = Math.floor(6 + random() * 12); // 6-18 months
      recency = Math.floor(28 + random() * 22); // 28-50 days dormant
      frequency = Math.floor(0 + random() * 4); // 0-4 interactions
      supportTickets = Math.floor(random() * 2); // 0 or 1 passive
      loyaltyScore = Math.floor(3 + random() * 3); // 3-5 score
    } else {
      // 5. New Onboarders (Just activated)
      segment = "New Onboarders";
      contract = "Month-to-month";
      paymentMethod = random() > 0.5 ? "Electronic check" : "Credit card";
      monthlyCharges = 45 + Math.floor(random() * 30); // $45 - $75
      tenure = Math.floor(1 + random() * 3); // 1-3 months (recently acquired)
      recency = Math.floor(2 + random() * 6); // 2-8 days
      frequency = Math.floor(8 + random() * 8); // 8-16 logins
      supportTickets = Math.floor(random() * 3); // 0-2 (sometimes bumps early)
      loyaltyScore = Math.floor(5 + random() * 3); // 5-7 score
    }

    const totalCharges = Math.round(monthlyCharges * tenure * 100) / 100;

    dataset.push({
      id: `C-1${100 + i}`,
      name,
      email,
      cohort,
      contract,
      paymentMethod,
      monthlyCharges,
      totalCharges,
      tenure,
      recency,
      frequency,
      supportTickets,
      loyaltyScore,
      segment
    });
  }

  return dataset;
}

export const SEGMENTS: Record<Customer["segment"], Omit<SegmentDetail, "count" | "avgCLV" | "avgChurnRisk" | "avgMonthlyCharges" | "avgTenure">> = {
  "Champions": {
    name: "Champions",
    color: "#10b981", // Emerald Green
    description: "Your absolute best enterprise drivers. High value, super-active, and highly loyal. Proactively explore upsales or case studies.",
    keyBehavior: "Long tenures, extremely frequent monthly interactions, very low support ticket backlog, multi-year contracts."
  },
  "Loyal Customers": {
    name: "Loyal Customers",
    color: "#3b82f6", // Blue
    description: "Consistently engaged and highly profitable. Low risk but benefit from exclusive loyalty updates, feedback surveys, and webinars.",
    keyBehavior: "Healthy tenure, stable usage frequency, standard support ticketing patterns, comfortable with direct billing updates."
  },
  "At-Risk Premium": {
    name: "At-Risk Premium",
    color: "#ef4444", // Red
    description: "Highly vulnerable cash-cows. Paying maximum rates but logging massive support issues and showing a complete drop-off in interaction.",
    keyBehavior: "M2M plans, extreme support backlogs (billing conflicts/bugs), steep decline in login activity over past 3 weeks."
  },
  "Hibernating": {
    name: "Hibernating",
    color: "#f59e0b", // Amber
    description: "Apathetic customers near silent churn. Low billing, very low connection counts, mailing paper check invoices, and long inactivity.",
    keyBehavior: "Dormant login state, manual legacy payments, low platform usage depth, minimal direct support interaction."
  },
  "New Onboarders": {
    name: "New Onboarders",
    color: "#8b5cf6", // Purple
    description: "Recently acquired customers in the critical Month 1-3 window. Highly active but require product tour highlights to lock value.",
    keyBehavior: "Low tenure, spike in configuration activity, standard onboarding questions, standard month-to-month contracts."
  }
};
