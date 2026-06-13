# Customer Churn & Segmentation Analysis Engine

An end-to-end **customer churn prediction and segmentation platform** that combines **SQL analytics, cohort retention analysis, customer clustering, and machine learning–based churn prediction** into an interactive business intelligence workflow.

Designed to simulate a **production-grade customer retention analytics system**, this platform enables teams to identify high-risk subscribers, analyze behavioral cohorts, segment customers using RFM clustering, and proactively drive retention strategies.

---

## Preview

<p align="center">
  <img src="assets/business-requirements-dashboard.png" width="95%">
</p>

---

## Problem Statement

Customer retention directly impacts recurring revenue and long-term profitability. Traditional reporting systems struggle to identify:

- Which customers are likely to churn
- High-risk contract segments
- Retention bottlenecks across cohorts
- Behavioral differences between customer groups

This platform addresses these problems by combining:

✔ **SQL-driven customer analytics**  
✔ **Cohort retention analysis**  
✔ **RFM customer segmentation**  
✔ **Machine learning churn prediction**  
✔ **Risk threshold calibration for business teams**

---

## Key Features

### Customer Churn Prediction
- Predicts customer churn probability using **Scikit-learn classification models**
- Adjustable feature weights for behavioral risk scoring
- Supports churn-risk threshold calibration

### SQL Analytics Playground
- Interactive SQL environment for customer analysis
- Query transactional and subscription-level datasets
- Generate segment-level insights instantly

### Cohort Retention Analysis
- Visualize customer drop-off patterns across time
- Analyze retention percentages across acquisition cohorts
- Detect churn acceleration periods

### Customer Segmentation (RFM + K-Means)
- Segments customers into behavioral clusters using:
  - **Recency**
  - **Frequency**
  - **Monetary value**
- Identifies:
  - Champions
  - Loyal Customers
  - At-Risk Premium Users
  - Low Engagement Segments

### Retention Risk Calibration
- Tune model sensitivity thresholds
- Prioritize business interventions
- Generate actionable retention campaigns

---

## System Workflow

```text
Business Requirements
        ↓
SQL Customer Analytics
        ↓
Cohort Retention Analysis
        ↓
RFM Segmentation
        ↓
ML Churn Prediction
        ↓
Risk Threshold Calibration
        ↓
Targeted Retention Strategy
```

---

## Tech Stack

| Category | Technologies |
|----------|--------------|
| Language | Python |
| Database | SQL / PostgreSQL |
| ML | Scikit-learn |
| Data Processing | Pandas, NumPy |
| Visualization | Matplotlib, Plotly |
| Frontend | Streamlit |
| Analytics | Cohort Analysis, RFM Modelling |
| Algorithms | K-Means, Classification Models |

---

# System Walkthrough

## 1. Business Requirements & Retention Strategy

This module defines:

- Business objectives
- Churn KPI targets
- Risk thresholding
- Strategic retention focus

<p align="center">
  <img src="assets/business-requirements-dashboard.png" width="95%">
</p>

---

## 2. SQL-Driven Customer Analytics

Interactive SQL workspace for querying customer behavior and segment-level metrics.

Capabilities include:

- Revenue aggregation
- Customer filtering
- Segment performance analysis
- Subscription pattern mining

<p align="center">
  <img src="assets/sql-analytics-playground.png" width="95%">
</p>

---

## 3. Cohort Retention Analysis

Retention heatmaps help identify:

- Subscription fatigue
- Contract churn patterns
- Customer lifetime drop-offs
- Weak retention periods

<p align="center">
  <img src="assets/cohort-retention-heatmap.png" width="95%">
</p>

---

## 4. Customer Segmentation using RFM + K-Means

Customers are grouped based on behavioral patterns.

Segments include:

| Segment | Description |
|---------|-------------|
| Champions | High-value loyal users |
| Loyal Customers | Consistent long-term customers |
| At-Risk Premium | High-value churn-prone users |
| Low Engagement | Inactive or low-spend users |

<p align="center">
  <img src="assets/customer-segmentation-rfm.png" width="95%">
</p>

---

## 5. Churn Prediction Engine

ML-powered churn prediction system using customer behavioral features.

Features analyzed:

- Support ticket burden
- Contract type
- Monthly charges
- User inactivity
- Platform engagement

Model evaluation metrics include:

- Accuracy
- F1 Score
- ROC-AUC
- Confusion Matrix
- Feature Importance

<p align="center">
  <img src="assets/ml-prediction-engine.png" width="95%">
</p>

---

## 6. Risk Calibration & Retention Thresholding

Business teams can dynamically adjust:

- Churn sensitivity
- Alert thresholds
- Campaign priorities

This enables **proactive retention intervention**.

<p align="center">
  <img src="assets/risk-threshold-calibration.png" width="95%">
</p>

---

## Project Architecture

```text
                  ┌─────────────────────┐
                  │ Raw Customer Data   │
                  └──────────┬──────────┘
                             │
                     SQL Processing
                             │
            ┌────────────────┴────────────────┐
            │                                 │
     Cohort Analysis                   RFM Segmentation
            │                                 │
            └────────────────┬────────────────┘
                             │
                    Feature Engineering
                             │
                    ML Churn Prediction
                             │
                  Risk Threshold Calibration
                             │
                    Business Recommendations
```

---

## Results & Business Impact

This platform enables organizations to:

- Identify high-risk customers proactively
- Reduce churn through targeted interventions
- Improve customer retention visibility
- Prioritize premium accounts at risk
- Convert raw customer data into business actions

---

## Future Improvements

- XGBoost / LightGBM implementation
- Real-time churn prediction API
- LLM-powered retention recommendation engine
- Auto-generated marketing campaigns
- Drift detection for model monitoring

---

## Repository Structure

```text
Customer-Churn-Segmentation/
│── assets/
│   ├── business-requirements-dashboard.png
│   ├── sql-analytics-playground.png
│   ├── cohort-retention-heatmap.png
│   ├── customer-segmentation-rfm.png
│   ├── ml-prediction-engine.png
│   └── risk-threshold-calibration.png
│
│── app.py
│── requirements.txt
│── churn_model.py
│── segmentation.py
│── sql_queries/
│── notebooks/
│── README.md
```

---

## Resume Description

**Customer Churn & Segmentation Analysis** | Python · SQL · Scikit-learn · Streamlit  
Developed an end-to-end churn analytics platform integrating SQL-based customer analysis, cohort retention tracking, RFM segmentation, and ML-powered churn prediction to identify high-risk customers and optimize retention strategies through data-driven interventions.

---

## License

MIT License
