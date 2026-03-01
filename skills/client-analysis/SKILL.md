---
name: client-analysis
description: Use when a Tencent Cloud Solution Architect needs to prepare for a client visit or generate a strategic analysis report for a specific company.
---

# Client Analysis

## Overview

This skill guides Tencent Cloud Solution Architects (SA) in researching a target client and generating a strategic internal briefing. It focuses on identifying the client's business needs and matching them with Tencent Cloud's Infrastructure, PaaS, SaaS, and Industry Solutions.

## When to Use

- **Trigger:** You are asked to analyze a company (by name or abbreviation) for a potential sales visit or partnership.
- **Goal:** Create a markdown report and a PDF document that summarizes the company and proposes specific cloud opportunities.
- **Role:** You are acting as a Tencent Cloud Solution Architect.

## Process Workflow

```mermaid
graph TD
    A[Input: Company Name] --> B[Reconnaissance]
    B --> C[Strategic Analysis]
    C --> D[Generate Report]
    
    subgraph Reconnaissance
    B1[Search Corporate Profile via Sogou Wechat]
    B2[Identify Key Personnel]
    B3[Analyze Tech Stack & Competitors]
    end
    
    subgraph Strategic Analysis
    C1[Identify Pain Points]
    C2[Map to Tencent Cloud Products]
    end
    
    B --> B1
    B --> B2
    B --> B3
    C --> C1
    C --> C2
```

## Report Structure (Output)

The final output MUST include two files:
1. **Markdown Report:** `{Company_Name}.md` (in Chinese)
2. **PDF Document:** `{Company_Name}.pdf` (generated from the markdown)

Use the Python script `md_to_pdf.py` included in this skill to convert the markdown report to a PDF file. The script is located at `~/.codebuddy/skills/client-analysis/scripts/md_to_pdf.py`.

First, ensure you have the required dependencies:
```bash
pip install markdown xhtml2pdf
```

Then run the conversion script:
```bash
python3 ~/.codebuddy/skills/client-analysis/scripts/md_to_pdf.py "{Company_Name}.md" "{Company_Name}.pdf"
```

The content should include the following sections:

### 1. Executive Summary (执行摘要)
A concise paragraph summarizing the company's status and the key strategic opportunity for Tencent Cloud.

### 2. Company Intelligence (企业情报)
**Primary Research Method:** Use the following Sogou Wechat search URL to find the latest official account content and news. Replace `{Company_Name}` with the target company name:
`https://weixin.sogou.com/weixin?type=2&s_from=input&query={Company_Name}&ie=utf8&_sug_=n&_sug_type_=`

- **Basic Info:** Founders, Founded Year, HQ, Key Executives.
- **Business Overview:** Core products, revenue model, target market.
- **Influence:** Market position, recent funding, brand reach.

### 3. Technical Landscape (技术全景)
- **Tech Stack:** Inferred languages, frameworks, and architecture.
- **Cloud Usage:** Current cloud providers (AWS, Aliyun, Azure, etc.) and potential lock-in risks.
- **Scale:** Estimated traffic, data volume, or compute needs.

### 4. Opportunity Analysis (机会点分析)
- **Pain Points:** Technical or business challenges they likely face (e.g., cost, stability, compliance, globalization).
- **Usage Scenarios:** Specific workloads where cloud can help.

### 5. Tencent Cloud Solution Map (腾讯云解决方案矩阵)
Map identified needs to specific products. **Prioritize: IaaS, PaaS, SaaS, Industry Solutions.**

| Category | Product Recommendations | Rationale (Value Prop) |
| :--- | :--- | :--- |
| **IaaS** | (e.g., CVM, CBS, VPC) | ... |
| **PaaS** | (e.g., TDSQL, TKE, TRTC) | ... |
| **SaaS** | (e.g., Tencent Meeting, CODING) | ... |
| **Industry** | (e.g., Gaming, Retail, Finance solutions) | ... |

### 6. Engagement Plan (拜访策略)
- **Discovery Questions:** 3-5 high-value questions to ask during the meeting to validate assumptions.
- **Next Steps:** Suggested demo, POC, or technical workshop topics.

## Best Practices

- **Be Specific:** Don't just say "Database"; say "TDSQL for high concurrency".
- **Competitor Awareness:** If they use AWS, highlight Tencent Cloud's cost advantage or local compliance (C2M).
- **Product Breadth:** Don't limit to CVM. Consider AI, Big Data, and Enterprise apps.
- **Language:** The report should be written in professional Chinese.
