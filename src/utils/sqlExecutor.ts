import { Customer, SQLResult } from "../types";

export function executeSQL(queryText: string, customers: Customer[]): SQLResult {
  const startTime = performance.now();
  const cleanQuery = queryText.replace(/\s+/g, " ").trim();
  const lowerQuery = cleanQuery.toLowerCase();

  // Baseline structures
  const result: SQLResult = {
    headers: [],
    rows: [],
    count: 0,
    executionTimeMs: 0,
    query: queryText,
  };

  try {
    if (!lowerQuery.startsWith("select")) {
      throw new Error("Only SELECT statements are supported on this analytics read-only replica.");
    }

    // Check basic from clause
    if (!lowerQuery.includes("from customers")) {
      throw new Error("Table reference exception: Only the 'customers' table exists in the current analytical schema.");
    }

    // Split SELECT and FROM
    const selectPart = cleanQuery.slice(6, cleanQuery.toLowerCase().indexOf("from")).trim();
    
    // Check for WHERE clause
    let remaining = cleanQuery.slice(cleanQuery.toLowerCase().indexOf("from") + 14).trim();
    let wherePart = "";
    let groupByPart = "";
    let orderByPart = "";

    // Parse ORDER BY
    const orderByIdx = remaining.toLowerCase().indexOf("order by");
    if (orderByIdx !== -1) {
      orderByPart = remaining.slice(orderByIdx + 8).trim();
      remaining = remaining.slice(0, orderByIdx).trim();
    }

    // Parse GROUP BY
    const groupByIdx = remaining.toLowerCase().indexOf("group by");
    if (groupByIdx !== -1) {
      groupByPart = remaining.slice(groupByIdx + 8).trim();
      remaining = remaining.slice(0, groupByIdx).trim();
    }

    // Parse WHERE
    if (remaining.toLowerCase().startsWith("where")) {
      wherePart = remaining.slice(5).trim();
    }

    // Step 1: Filter customers based on WHERE
    let filtered = [...customers];
    if (wherePart) {
      filtered = applyWhereFilter(filtered, wherePart);
    }

    // Step 2: Handle GROUP BY aggregation if present
    if (groupByPart) {
      const groupCol = mapSQLColumnToJS(groupByPart.trim());
      const selectCols = selectPart.split(",").map(c => c.trim());
      
      const aggregates: Record<string, { groupVal: any; count: number; sumCharges: number; sumTotal: number; sumTenure: number }> = {};
      
      filtered.forEach(cust => {
        const keyVal = String((cust as any)[groupCol] || "Unknown");
        if (!aggregates[keyVal]) {
          aggregates[keyVal] = {
            groupVal: (cust as any)[groupCol],
            count: 0,
            sumCharges: 0,
            sumTotal: 0,
            sumTenure: 0
          };
        }
        aggregates[keyVal].count++;
        aggregates[keyVal].sumCharges += cust.monthlyCharges;
        aggregates[keyVal].sumTotal += cust.totalCharges;
        aggregates[keyVal].sumTenure += cust.tenure;
      });

      // Build rows based on SELECT functions
      result.headers = selectCols.map(col => {
        if (col.toLowerCase() === groupByPart.toLowerCase()) return groupByPart;
        return col;
      });

      Object.values(aggregates).forEach(agg => {
        const row = selectCols.map(col => {
          const cLower = col.toLowerCase();
          if (cLower === groupByPart.toLowerCase() || mapSQLColumnToJS(col) === groupCol) {
            return agg.groupVal;
          }
          if (cLower === "count(*)" || cLower === "count(1)") {
            return agg.count;
          }
          if (cLower.includes("avg(monthlycharges)") || cLower.includes("avg(monthly_charges)")) {
            return Math.round((agg.sumCharges / agg.count) * 100) / 100;
          }
          if (cLower.includes("avg(tenure)")) {
            return Math.round((agg.sumTenure / agg.count) * 10) / 10;
          }
          if (cLower.includes("sum(monthlycharges)") || cLower.includes("sum(monthly_charges)")) {
            return Math.round(agg.sumCharges * 100) / 100;
          }
          if (cLower.includes("sum(totalcharges)") || cLower.includes("sum(total_charges)")) {
            return Math.round(agg.sumTotal * 100) / 100;
          }
          return 0;
        });
        result.rows.push(row);
      });
    } else {
      // Step 3: Regular SELECT columns
      if (selectPart === "*") {
        result.headers = ["id", "name", "email", "cohort", "segment", "contract", "monthlyCharges", "tenure", "supportTickets", "loyaltyScore"];
        result.rows = filtered.map(cust => [
          cust.id,
          cust.name,
          cust.email,
          cust.cohort,
          cust.segment,
          cust.contract,
          cust.monthlyCharges,
          cust.tenure,
          cust.supportTickets,
          cust.loyaltyScore
        ]);
      } else {
        const selectCols = selectPart.split(",").map(c => c.trim());
        result.headers = selectCols;
        result.rows = filtered.map(cust => {
          return selectCols.map(col => {
            const mappedCol = mapSQLColumnToJS(col);
            return (cust as any)[mappedCol] !== undefined ? (cust as any)[mappedCol] : null;
          });
        });
      }
    }

    // Apply Order By if requested
    if (orderByPart) {
      applyOrderBy(result, orderByPart);
    }

    result.count = result.rows.length;
  } catch (err: any) {
    // Generate a structured query error fallback so the playground behaves realistically
    result.headers = ["Error Log", "Details"];
    result.rows = [
      ["SQL_SYNTAX_ERROR", err.message || "Unknown schema query error"],
      ["SUGGESTED_SYNTAX", "Click on any of the pre-loaded query templates below to run valid analytics SQL."]
    ];
    result.count = 0;
  }

  result.executionTimeMs = Math.round((performance.now() - startTime) * 100) / 100;
  return result;
}

// Convert SQL typical columns to JS properties
function mapSQLColumnToJS(col: string): string {
  const norm = col.trim().replace(/['"`]/g, "").toLowerCase();
  if (norm === "monthly_charges" || norm === "monthlycharges") return "monthlyCharges";
  if (norm === "total_charges" || norm === "totalcharges") return "totalCharges";
  if (norm === "payment_method" || norm === "paymentmethod") return "paymentMethod";
  if (norm === "loyalty_score" || norm === "loyaltyscore") return "loyaltyScore";
  if (norm === "support_tickets" || norm === "supporttickets") return "supportTickets";
  return col.trim(); // works directly for id, name, email, cohort, segment, contract, tenure, recency, frequency
}

function applyWhereFilter(customers: Customer[], whereClause: string): Customer[] {
  // Break into simple components
  // Standard format: columns comparison operators and values e.g. "support_tickets > 2"
  const cleanClause = whereClause.replace(/['"`]/g, "").trim();
  
  // Find Comparison Operators
  let operator = "";
  if (cleanClause.includes(">=")) operator = ">=";
  else if (cleanClause.includes("<=")) operator = "<=";
  else if (cleanClause.includes("!=")) operator = "!=";
  else if (cleanClause.includes("<>")) operator = "<>";
  else if (cleanClause.includes(">")) operator = ">";
  else if (cleanClause.includes("<")) operator = "<";
  else if (cleanClause.includes("=")) operator = "=";
  else if (cleanClause.toLowerCase().includes("like")) operator = "like";

  if (!operator) {
    throw new Error(`Unsupported filter predicate in WHERE clause: "${whereClause}". Ready to support =, >, <, >=, <=, and LIKE.`);
  }

  const parts = cleanClause.split(operator === "like" ? /like/i : operator);
  const sqlCol = parts[0].trim();
  const valueStr = parts[1].trim();
  const jsCol = mapSQLColumnToJS(sqlCol);

  return customers.filter(cust => {
    const custVal = (cust as any)[jsCol];
    if (custVal === undefined) return false;

    // Is numeric check
    const isNumeric = !isNaN(Number(custVal)) && !isNaN(parseFloat(custVal));
    const paramVal = isNumeric ? Number(valueStr) : valueStr;
    const itemVal = isNumeric ? Number(custVal) : String(custVal).toLowerCase();

    const compareVal = isNumeric ? paramVal : String(paramVal).toLowerCase();

    if (operator === "=") return itemVal === compareVal;
    if (operator === "!=" || operator === "<>") return itemVal !== compareVal;
    if (operator === ">") return (itemVal as number) > (compareVal as number);
    if (operator === "<") return (itemVal as number) < (compareVal as number);
    if (operator === ">=") return (itemVal as number) >= (compareVal as number);
    if (operator === "<=") return (itemVal as number) <= (compareVal as number);
    if (operator === "like") {
      const matchPattern = String(compareVal).replace(/%/g, "");
      return String(itemVal).includes(matchPattern);
    }
    return false;
  });
}

function applyOrderBy(result: SQLResult, orderByClause: string) {
  const parts = orderByClause.trim().split(" ");
  const colName = parts[0];
  const isDesc = parts[1] && parts[1].toLowerCase() === "desc";

  // Find column index
  const colIdx = result.headers.findIndex(h => h.toLowerCase() === colName.toLowerCase() || mapSQLColumnToJS(h).toLowerCase() === mapSQLColumnToJS(colName).toLowerCase());
  
  if (colIdx === -1) return; // Order by column not in projection, bypass

  result.rows.sort((a, b) => {
    const valA = a[colIdx];
    const valB = b[colIdx];

    if (valA === valB) return 0;
    
    const isNum = typeof valA === "number";
    if (isNum) {
      return isDesc ? (valB as number) - (valA as number) : (valA as number) - (valB as number);
    } else {
      const strA = String(valA).toLowerCase();
      const strB = String(valB).toLowerCase();
      if (strA < strB) return isDesc ? 1 : -1;
      if (strA > strB) return isDesc ? -1 : 1;
      return 0;
    }
  });
}

export const PRESET_QUERIES = [
  {
    name: "Revenue by Segment Matrix",
    description: "Summarize accounts, monthly recurring revenue, and average tenure per segment.",
    sql: "SELECT segment, COUNT(*), AVG(monthly_charges), SUM(monthly_charges) FROM customers GROUP BY segment ORDER BY SUM(monthly_charges) DESC"
  },
  {
    name: "Red-Alert At-Risk Accounts",
    description: "Surface critical clients with month-to-month terms, more than 3 unresolved tickets, and low activity.",
    sql: "SELECT id, name, monthly_charges, support_tickets, tenure, loyalty_score FROM customers WHERE support_tickets > 3 ORDER BY monthly_charges DESC"
  },
  {
    name: "Contract Cohort Performance",
    description: "Group customers by contract category to query subscriber values and support exposure.",
    sql: "SELECT contract, COUNT(*), AVG(monthly_charges), AVG(support_tickets) FROM customers GROUP BY contract"
  },
  {
    name: "Dormant Accounts Exposure",
    description: "Filter all premium accounts inactive for more than 20 days with substantial monthly billings to flag for proactive reach-out.",
    sql: "SELECT id, name, monthly_charges, recency FROM customers WHERE recency > 20 ORDER BY monthly_charges DESC"
  }
];
