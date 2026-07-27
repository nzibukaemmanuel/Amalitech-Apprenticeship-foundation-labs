# ASSIGNMENT (QuickLoan Governance Review Card)

**Trainee:** Emmanuel NZIBUKA

| Section | Issue / Definition | Impact | Suggested Fix / Mitigation |
|---|---|---|---|
| 1. Data Quality Risk | Incomplete and inconsistent customer data (e.g., missing income fields, inconsistent formats for phone numbers). | Leads to inaccurate ML predictions and poor loan decisions. | Implement data validation rules at input stage, enforce required fields, and standardize formats using preprocessing pipelines. |
| 2. Legal & Compliance Risk | No explicit user consent before collecting sensitive personal data. | Violates Rwanda's Law N° 058/2021 Relating to the Protection of Personal Data and Privacy ("the Data Protection Law"), risking administrative fines, NCSA enforcement action, and loss of trust. | Implement clear consent management system with opt-in checkboxes and audit logs. Apply data minimization principles. |
| Data Classification | Sensitive | Exposure of personal and financial data can cause serious harm to users. | Encrypt sensitive data, restrict access, and apply strict role-based access control (RBAC). |
| 3. Bias & Fairness Risk | Model trained on biased or incomplete demographic data. | Unfair loan approvals or rejections for certain groups. | Introduce fairness checks, monitor model outputs across demographics, and retrain with balanced datasets. |
| Source of Bias | Historical data reflecting socioeconomic inequalities. | Reinforces discrimination patterns. | Use bias detection tools and include fairness constraints in model training. |
| 4. Storytelling / Reporting Recommendation | Metric: Approval Rate by Demographic Group (percentage of approved loans per group). | Helps detect unfair treatment across groups. | Use a grouped bar chart to compare approval rates across demographics. |
| Visualization Type | Grouped Bar Chart | Clearly shows disparities between groups. | Enables easy monitoring and reporting. |
| Why It Matters | Ensures transparency and fairness in automated decision-making. | Builds trust and ensures compliance. | Supports ethical AI governance. |

## Corrected Data Flow Diagram (Annotated Fixes)

**Corrections Applied:**

- **Limit Data Collection (Step 1)**
  Only collect essential data (e.g., income, ID, credit history).
  Reason: Applies the data minimization principle.

- **Add Consent Management (Step 2 )**
  Introduce user consent verification before storing data.
  Reason: Ensures compliance with Rwanda's Law N° 058/2021 Relating to the Protection of Personal Data and Privacy, which requires clear, specific, and informed consent before personal data is collected or processed.

- **Data Classification & Retention Policy (Step 3)**
  Classify data as Sensitive and define retention period.
  Reason: Prevents unnecessary long-term storage of PII.

- **Preprocessing Standards (Step 4)**
  Add data cleaning, validation, and normalization.
  Reason: Improves data quality and model accuracy.

- **Decision Logging (Step 7)**
  Log all ML decisions with explanation metadata.
  Reason: Enables transparency and auditability, and supports the data subject's right to information/explanation regarding automated decisions under the Data Protection Law.

- **Data Masking (Step 9)**
  Mask/anonymize PII before analytics or sharing with third parties.
  Reason: Protects user privacy and prevents misuse. If any anonymized data is later re-identified without authorization, this itself constitutes an offense under the Data Protection Law.

- **Cross-Border/Storage Check (Step 10)**
  Confirm that any storage or transfer of personal data outside Rwanda has NCSA authorization before it occurs.
  Reason: Rwanda's Data Protection Law generally requires personal data to be stored within Rwanda unless the National Cyber Security Authority (NCSA) has authorized offshore storage or transfer.

## Summary of Review Process

The review process focused on analyzing the QuickLoan data pipeline using core data governance principles, particularly the data lifecycle and data classification frameworks. By examining each stage from data collection to processing, storage, and sharing—it became clear where risks were introduced. For instance, excessive data collection violated the principle of data minimization, while the absence of consent mechanisms highlighted a major compliance gap under Rwanda's Law N° 058/2021 Relating to the Protection of Personal Data and Privacy, enforced by the National Cyber Security Authority (NCSA). Classifying the data as "Sensitive" helped prioritize stricter controls such as encryption, access restrictions, and masking.

Data quality issues were identified at the preprocessing stage, where inconsistent and incomplete inputs directly impacted the reliability of the machine learning model. Addressing this required enforcing validation rules and standardization processes. Additionally, fairness concerns were traced back to biased historical data used in training the model. Without intervention, this could perpetuate systemic inequalities in loan approvals.

To ensure ongoing ethical governance, the proposed metric "Approval Rate by Demographic Group" provides a practical and transparent way to monitor fairness. By visualizing this metric using a grouped bar chart, stakeholders can easily identify disparities and take corrective action. This approach not only improves accountability but also aligns the system with ethical AI practices, ensuring decisions are both fair and explainable, and reduces QuickLoan's exposure to administrative fines and reputational harm under Rwanda's data protection framework.
