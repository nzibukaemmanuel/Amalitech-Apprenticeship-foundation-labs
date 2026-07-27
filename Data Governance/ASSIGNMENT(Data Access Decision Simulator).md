## ASSIGNMENT (Data Access Decision Simulator)

**MODULE:** Data Governance
**Trainee:** Emmanuel NZIBUKA
**EduConnect Rwanda Case Study**

### 1. Context

EduConnect Rwanda, an ed-tech platform with 50,000+ students, must balance three pressures when handling personal data: the need to move fast on business requests, its legal duty under Rwanda's Law N° 058/2021 of 13/10/2021 Relating to the Protection of Personal Data and Privacy, and the internal requirement to enforce access control based on role and necessity — not convenience.

As on-duty DevOps engineer, three data access requests arrived in one morning, each testing a different governance dimension: internal use/sharing of data for a new purpose, third-party and cross-border sharing of confidential data, and honoring a deletion request against competing retention duties. The key point: these aren't just technical IT tickets — each carries real legal and reputational consequences and must be treated as a governance decision.

#### 1.1 Data Classification Policy

EduConnect's data classification policy defines three tiers of sensitivity. Every access decision in this report begins by identifying which tier(s) of data a request actually touches, because the correct decision is often different for different fields within the same request:

- **PUBLIC** – Marketing materials, public course catalogs. This data carries no confidentiality risk and can be shared freely, internally or externally, without additional controls.
- **INTERNAL** – Aggregated analytics, internal reports. This data is not meant for the public, but does not identify individual students in a sensitive way, so it can be shared more freely within the organization, subject to normal role-based access.
- **CONFIDENTIAL** – Student PII (names tied to contact details), grades, and payment information. This is the highest-risk tier and is the category most tightly regulated by the Data Protection Law, requiring explicit justification, minimal necessary access, and an auditable trail for every use.

An important nuance that recurs throughout this report is that classification is not always uniform across an entire dataset. A "student record" might contain a mix of INTERNAL fields (enrollment status) and CONFIDENTIAL fields (email, phone number). Good governance means separating these fields and applying the correct control to each, rather than treating the whole record as a single blob with a single access rule.

#### 1.2 The Data Lifecycle

Each request is also evaluated against where it sits in the data lifecycle, since the appropriate safeguards differ significantly by stage:

- **Create:** Data is generated or collected for the first time (e.g., a student registers an account).
- **Store:** Data is retained in a system of record, with associated security controls (encryption, backups, access lists).
- **Use:** Data is accessed or processed for an operational purpose, which must match the purpose it was originally collected for, or have a new valid legal basis.
- **Share:** Data moves to another party, internal or external, which introduces new risk surfaces and often new legal obligations (e.g., cross-border transfer rules).
- **Archive:** Data is moved to long-term, lower-access storage once it is no longer in active use, but may still be needed for legal or historical reasons.
- **Destroy:** Data is permanently and irreversibly deleted once no legal or operational reason remains to keep it.

Correctly identifying the lifecycle stage of a request is not an academic exercise: it determines which policy chapter, which legal test, and which stakeholders apply. A request to use data for a new purpose is judged very differently from a request to share that same data with an outside party, even if the underlying dataset is identical.

#### 1.3 Principle of Least Privilege

The principle of least privilege states that any person, system, or partner should be granted the minimum level of access necessary to perform their legitimate function, and no more. In practice, this means access should be scoped by role, by data field, by time, and by purpose. It also means that urgency of a business need is never, by itself, a justification for granting broader access than the role requires; urgency should instead accelerate the approval process for the minimum access needed, not bypass the process altogether. This principle is applied consistently across all three requests below, and it is often the single deciding factor between an outright approval and a conditional one.

#### 1.4 Regulatory Backdrop: Rwanda's Law N° 058/2021 Relating to the Protection of Personal Data and Privacy

EduConnect, as a data controller processing personal data of Rwandan students, is subject to Rwanda's Law N° 058/2021 of 13/10/2021 Relating to the Protection of Personal Data and Privacy ("the Data Protection Law"), enforced by the **National Cyber Security Authority (NCSA)**, which is designated as the supervisory authority in Rwanda. Three obligations under this framework are especially relevant to the requests in this report: first, personal data may only be processed for the purpose it was collected for, or for a new purpose with a valid legal basis such as consent or legitimate interest; second, personal data transferred outside Rwanda must be protected to a standard broadly equivalent to what the Law requires domestically, typically evidenced through a Data Processing Agreement, technical safeguards, and, where required, notification to or authorization from the NCSA; and third, data subjects have a right to request correction or deletion of their personal data once it is no longer necessary for the purpose it was collected for, subject to other lawful retention obligations. Non-compliance can also expose EduConnect to administrative fines under the Law — typically not less than RWF 2,000,000 and not more than RWF 5,000,000, or, for a corporate body, up to 1% of its global turnover for the preceding financial year, with more serious offenses (e.g., unlawful re-identification of de-identified data) carrying criminal penalties including imprisonment. The Law also generally expects personal data to be stored within Rwanda unless the data controller secures NCSA authorization for offshore storage, which is directly relevant to Request 2. These three obligations map directly onto Requests 1, 2, and 3 respectively, and are referenced throughout the analysis below.

#### 1.5 Children's Data Considerations

Because EduConnect serves students across many age groups, some of whom are likely under 18, an additional layer of the Data Protection Law is directly relevant across all three requests: Article 9 of Rwanda's Law N° 058/2021 requires that where a data controller, processor, or third party knows that personal data belongs to a child under the age of sixteen (16), it must obtain the consent of a holder of parental responsibility over that child before processing the data. This matters in practice because children are generally less aware of the risks of sharing their data and of the rights available to protect themselves, so the Law imposes a higher duty of care on any organization handling their information. For EduConnect, this means: any marketing use of student contact data (Request 1) must confirm whether affected students are under 16 and, if so, secure parental/guardian consent rather than relying on the student's own consent or an opt-out alone; any third-party data sharing (Request 2) must treat under-16 student data as requiring an extra layer of scrutiny and, where feasible, exclusion or stronger anonymization; and any deletion request (Request 3) involving a minor should be verified against parental/guardian authority as well as the student's own identity. This consideration is woven into the recommendations below wherever student contact or profile data is involved.

### 2. Request 1: Marketing Campaign

**From:** Aline Uwase, Marketing Manager

**Request:** Full student database (names, emails, phone numbers, course enrollments) for a referral campaign launching Friday. Aline currently holds INTERNAL access only, while email addresses are classified CONFIDENTIAL.

**Analysis**

Aline's request is a least-privilege violation — she has INTERNAL access only, but is asking for CONFIDENTIAL data (emails, phone numbers). A tight campaign deadline doesn't justify overriding access controls; doing so would set a bad precedent.

Breaking it down by field: names/enrollment data are INTERNAL, so Aline can already use these to segment her campaign. But emails/phone numbers are CONFIDENTIAL, specifically because leaking them risks spam, phishing, or unwanted contact — handing them over would collapse the classification policy's purpose.

There's also a lifecycle issue: the request mixes "Use" (targeting the campaign) and "Share" (contacting students directly), and Rwanda's Data Protection Law requires consent or a documented legitimate interest (with opt-out) before repurposing data for marketing — neither is confirmed here.

So, a full denial would be wrong too, since Marketing's need is legitimate and INTERNAL data is enough for most of the campaign. The right call is conditional approval — grant INTERNAL fields now, but require further safeguards before any CONFIDENTIAL contact data is released.

**Decision Form**

| Field | Details |
|---|---|
| **Decision** | Conditionally Approve |
| **Lifecycle Stage** | Use & Share (internal use of personal data for a marketing purpose; constitutes a new processing purpose distinct from why the data was originally collected) |
| **Justification** | • Names and enrollment data are INTERNAL — Aline's existing access level already covers these.<br>• Emails and phone numbers are CONFIDENTIAL — releasing them to Marketing would violate least privilege, since Aline's role does not require direct access to raw contact PII.<br>• Under Rwanda's Data Protection Law, using personal data for a new purpose (marketing) generally requires either the data subject's consent or a documented legitimate interest, plus an opt-out mechanism. |
| **Action Steps** | 1. Deny the raw data export; do not hand over a CONFIDENTIAL-tier dataset to an INTERNAL-tier account.<br>2. Approve access to names and enrollment counts only (already INTERNAL), sufficient for segmenting the campaign.<br>3. Route the actual outreach through a templated, consent-aware email/SMS system operated by IT so Marketing never sees raw addresses directly (i.e., "send to segment", not "export list").<br>4. If direct CONFIDENTIAL access is truly required, submit a formal, time-boxed access-elevation request to the Data Protection Officer (DPO), with logging and an expiry date tied to the campaign.<br>5. Consult the DPO/Legal to confirm the referral campaign has a valid legal basis (consent or legitimate interest with opt-out) before any contact data is used.<br>6. Screen the target segment for students under 16; for any such students, obtain parental/guardian consent under Article 9 of the Data Protection Law before including them in the campaign, rather than relying on opt-out alone. |

### 3. Request 2: Analytics Partnership

**From:** Eric Ndayisenga, Head of Product

**Request:** Grant DataInsights Inc. (a US-based partner) direct AWS database access, using shared login credentials, to analyze student learning patterns. Involves INTERNAL activity logs and CONFIDENTIAL student profiles. EduConnect is subject to Rwanda's Data Protection Law.

**Analysis**

Eric wants to give DataInsights Inc. (a US company) direct access to EduConnect's database using shared login credentials, so they can study student learning patterns. This request should be denied as it stands, for four reasons:

1. **Sharing login credentials is unsafe:** DataInsights would get the same level of access as an internal admin, with no way to control or limit what they see.
2. **The data is leaving the country:** since DataInsights is US-based and the data includes CONFIDENTIAL student info, Rwanda's Data Protection Law requires formal safeguards (like a signed Data Processing Agreement, and in some cases NCSA notification/authorization) that aren't mentioned here.
3. **Too much data is being shared:** DataInsights only needs behavior/activity data to study learning patterns, not full student profiles with names and contact details.
4. **A signed business deal isn't the same as approval to share data:** Legal, security, and compliance checks still need to happen first.

So, don't hand over credentials or full data yet. Set up proper agreements, limit what's shared, and secure the access method first.

**Decision Form**

| Field | Details |
|---|---|
| **Decision** | Deny as proposed / Conditionally Approve only with the safeguards below |
| **Lifecycle Stage** | Share (cross-border transfer of personal data to a third-party processor) |
| **Justification** | • Sharing raw AWS login credentials violates least privilege and access control basics: external partners should never receive direct, unscoped database credentials.<br>• Rwanda's Data Protection Law requires that personal data transferred outside Rwanda receive an adequate level of protection, typically evidenced by a Data Processing Agreement and appropriate safeguards, and in some cases NCSA notification or authorization.<br>• There is no evidence of anonymization/pseudonymization, a Data Protection Impact Assessment (DPIA), or a documented legal basis for processing CONFIDENTIAL student profiles for this new purpose.<br>• Processing student profile data for third-party commercial analytics without consent or a clear legitimate-interest basis is itself a compliance gap, independent of the cross-border issue. |
| **Action Steps** | 1. Revoke/never issue the shared AWS credentials; deny direct database access entirely.<br>2. Require a signed Data Processing Agreement (DPA) with DataInsights Inc. defining purpose, retention, security obligations, and sub-processing limits before any access is granted.<br>3. Pseudonymize or anonymize student profile fields wherever the analysis does not require raw identity; expose only the minimum fields needed (data minimization / least privilege).<br>4. Provide access via a scoped, read-only API or a dedicated analytics view/warehouse with logging and expiry, never direct production database credentials.<br>5. Complete a Data Protection Impact Assessment (DPIA) and, if required, notify/register the cross-border transfer with Rwanda's National Cyber Security Authority (NCSA).<br>6. Have Legal and the DPO confirm the legal basis (consent or legitimate interest) for using student data in this partnership before go-live.<br>7. Exclude or apply stronger anonymization to records belonging to students under 16, consistent with Article 9's heightened protection for children's data. |

### 4. Request 3: Archive & Deletion

**From:** Solange Mukamana, Customer Support Lead

**Request:** Student Jean Bosco Nkurunziza has invoked his right to be forgotten and requested full deletion of his account and associated data. His last course ended 6 months ago and he has no pending payments. All associated data is classified CONFIDENTIAL.

**Analysis**

Jean Bosco's deletion request is the easiest of the three to approve in principle — his account is inactive, his course ended 6 months ago, and he has no pending payments, so there's no active relationship to disrupt. But "full deletion" can't be taken 100% literally, and it's worth explaining why.

Rwanda's Data Protection Law gives Jean Bosco the right to erasure once data is no longer needed for its original purpose — and his case clearly qualifies. However, this right doesn't override other legal retention duties:

- **Financial/tax records** often must be kept for a set statutory period regardless of the customer's wishes.
- **Academic records** may need a minimal record retained for future verification (e.g., confirming course completion to an employer).

The right approach is a scoped deletion, not all-or-nothing: delete everything with no legal basis for retention (contact info, activity logs, support history, marketing preferences), and keep only what other laws require, in the most minimal, de-identified form possible.

One more important point: if Jean Bosco's data was ever shared with a third party (e.g., the analytics partner from Request 2), the deletion must extend to them too — otherwise it's not a real "right to be forgotten," just an appearance of one.

**Decision Form**

| Field | Details |
|---|---|
| **Decision** | Approve (with limited, justified exceptions) |
| **Lifecycle Stage** | Destroy (preceded by a brief Archive/legal-hold check) |
| **Justification** | • Jean Bosco is inactive with no pending payments, so there is no operational or contractual reason to keep his active account or CONFIDENTIAL data.<br>• Rwanda's Data Protection Law gives data subjects a right to request deletion when data is no longer necessary for the purpose it was collected for, which applies here.<br>• That right is not unlimited: statutory retention obligations (e.g., financial/tax records, academic transcripts needed for accreditation or future verification) can require limited retention even after a deletion request. |
| **Action Steps** | 1. Verify Jean Bosco's identity before acting on the request, to prevent fraudulent deletion requests (and, if he were under 16, verify parental/guardian authority as well, per Article 9 of the Data Protection Law).<br>2. Check for any legal hold, dispute, or open investigation involving his account; none is indicated here.<br>3. Delete CONFIDENTIAL PII (contact details, activity logs, payment details) from active and backup systems.<br>4. Retain only the minimum required by law: e.g., financial transaction records for the statutory tax retention period, and any transcript/certification record needed for future academic verification, the latter reduced to a non-identifying reference wherever institutional rules allow.<br>5. Notify any downstream processors who previously received his data (e.g., analytics partners) to delete or de-identify their copies as well.<br>6. Document the deletion (what was removed, what was retained and why, and the legal basis for retention) and confirm completion to Jean Bosco within the Law's required response timeframe. |

### 5. Summary Table

| Request | Decision | Lifecycle Stage |
|---|---|---|
| 1. Marketing Campaign | Conditionally Approve | Use & Share |
| 2. Analytics Partnership | Deny as proposed / Conditional | Share (cross-border) |
| 3. Archive & Deletion | Approve (with exceptions) | Destroy |

### 6. Key Principles Applied

Although each of the three requests involved different people, different data, and different outcomes, the same underlying framework was applied consistently to reach every decision. Making that framework explicit is useful both for justifying the specific decisions above and for handling future requests that do not map exactly onto these three scenarios.

- **Data Classification:** Every decision started by identifying which tier(s) of data were involved, since CONFIDENTIAL data always demands stricter controls than INTERNAL or PUBLIC data, and since a single request can involve a mix of tiers that must be separated rather than treated as one block.
- **Least Privilege:** Access requests were scoped down to only what each requester's role, current access level, and stated purpose justified, rather than granting broad access for convenience, urgency, or seniority. This was the deciding factor in both Request 1 (Aline's access tier) and Request 2 (shared credentials versus a scoped API).
- **Data Lifecycle Awareness:** Each request was mapped to its lifecycle stage (Use and Share for Request 1, Share for Request 2, Destroy for Request 3) to identify the specific controls, stakeholders, and legal tests that stage requires, since the same dataset can call for very different handling depending on what is actually being done with it.
- **Compliance with Rwanda's Data Protection Law:** Consent and legitimate-interest requirements, cross-border transfer safeguards, and the right to erasure were all weighed against the company's operational needs, with the general rule that a legal obligation constrains what operational convenience can justify, not the other way around.
- **Data Minimization:** Wherever a business goal could be achieved with less identifying data (segmentation fields instead of raw contact lists in Request 1, pseudonymized activity data instead of full profiles in Request 2, minimal retained records instead of a full account in Request 3), the more minimal option was preferred.
- **Documentation and Accountability:** Every conditional approval or denial requires a paper trail (Data Processing Agreements, Data Protection Impact Assessments, consultation records with the DPO and Legal) so that the decision is auditable after the fact, not just defensible at the time it was made, and so that EduConnect can demonstrate compliance to the NCSA if ever asked.

### 7. Stakeholders to Involve Going Forward

A recurring theme across all three requests is that a single engineer should not be the final word on decisions with legal and reputational consequences of this size. The table below summarizes who should be looped in for each type of request, so that future tickets of a similar shape are routed correctly from the start rather than escalated only after a problem occurs.

| Request Type | Key Stakeholders |
|---|---|
| New internal use / marketing use of personal data | Data Protection Officer, Legal/Compliance, the relevant department head |
| Third-party or cross-border data sharing | Data Protection Officer, Legal/Compliance, IT Security, the National Cyber Security Authority (NCSA) (where notification/authorization is required), and the partner's own security/legal team |
| Deletion / right-to-be-forgotten requests | Data Protection Officer, Finance (for retention rules), Academic Records/Registrar, and any third parties who previously received the data |

### 8. Conclusion

Across all three tickets, the pattern is the same: the requester's business need was rarely illegitimate on its face, but the way each request was framed — a full database export, shared database credentials, an unqualified "full deletion"  skipped over the classification, least-privilege, lifecycle, and compliance checks that data governance exists to enforce. In every case, the resolution was not a simple yes or no, but a redesign of how the underlying need could be met: through scoped access instead of raw exports, through a governed partnership process instead of shared credentials, and through a scoped deletion instead of an all-or-nothing decision. This is, in practice, what mature data governance looks like on a day-to-day basis under Rwanda's data protection framework: not blocking the business, but insisting that the business achieve its goals through the safest available path.

### 9. References

1. Republic of Rwanda. *Law N° 058/2021 of 13/10/2021 Relating to the Protection of Personal Data and Privacy.* Official Gazette n° Special of 15/10/2021.
2. National Cyber Security Authority (NCSA), Republic of Rwanda  designated supervisory authority under Law N° 058/2021. https://www.cyber.gov.rw
3. Data Protection and Privacy Office (DPO), Republic of Rwanda  guidance on children's data protection under Article 9 of Law N° 058/2021. https://dpo.gov.rw
4. African Union. *Convention on Cyber Security and Personal Data Protection* (Malabo Convention), adopted 27 June 2014, ratified by Rwanda via Presidential Order n° 104/01 of 18/09/2019.
5. Rwanda Information Society Authority (RISA). *Data Protection and Privacy Law* — administrative sanctions overview. https://www.risa.gov.rw/data-protection-and-privacy-law
