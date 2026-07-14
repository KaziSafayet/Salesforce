# Product Plan -- Salesforce Executive Dashboard (v1)

## Short answer: Power BI App vs Template

-   **Power BI Template (.pbit):** A reusable file that customers
    download, connect to **their own Salesforce**, and refresh. This is
    the correct format for selling a reusable analytics product.
-   **Power BI App:** A packaged experience published from a Power BI
    workspace for users within a tenant. It is mainly for distributing
    reports after data has already been configured.

**Recommendation:** Build and sell a **.pbit** first. Later, you can
also offer a managed Power BI App for enterprise customers.

------------------------------------------------------------------------

# Vision

Deliver a one-click Salesforce Executive Dashboard where a customer:

1.  Opens the template.
2.  Signs in using the native Salesforce Objects connector.
3.  Refreshes.
4.  Immediately receives executive dashboards.

No custom OAuth. No custom connector. No SOQL required for v1.

------------------------------------------------------------------------

# Guiding Principles

-   Use only native Salesforce Objects connector.
-   Support scheduled refresh in Power BI Service.
-   Standard Salesforce objects only.
-   Star schema.
-   Fast deployment.
-   Beautiful executive dashboards.

------------------------------------------------------------------------

# Scope (v1)

Objects: - Account - Contact - Lead - Opportunity - Campaign - Task -
Case

Out of scope: - Custom objects - Custom SOQL - Einstein - Forecasting -
Bulk API

------------------------------------------------------------------------

# Data Model

Dimensions - Dim Account - Dim Contact - Dim Owner - Dim Date - Dim
Campaign

Facts - Fact Opportunities - Fact Leads - Fact Tasks - Fact Cases

------------------------------------------------------------------------

# Dashboards

## Executive Overview

-   Revenue Pipeline
-   Open Pipeline
-   Win Rate
-   Avg Deal Size
-   Active Accounts
-   Open Cases

## Sales Pipeline

-   Pipeline by Stage
-   Pipeline by Owner
-   Pipeline Trend
-   Top Opportunities

## Lead Analytics

-   New Leads
-   Conversion Rate
-   Lead Source
-   Funnel

## Account Insights

-   Account Growth
-   Industry
-   Geography

## Activity Dashboard

-   Tasks
-   Activities by Rep
-   Completion %

## Service Dashboard

-   Cases Open
-   Cases Closed
-   Resolution Trend

------------------------------------------------------------------------

# KPIs

-   Total Accounts
-   Total Contacts
-   Total Leads
-   Qualified Leads
-   Open Opportunities
-   Closed Won
-   Closed Lost
-   Win Rate
-   Avg Deal Size
-   Pipeline Value
-   Sales Cycle
-   Tasks Completed
-   Open Cases

------------------------------------------------------------------------

# Technical Architecture

Salesforce Objects Connector ↓ Power Query ↓ Transformations ↓ Star
Schema ↓ DAX Measures ↓ Power BI Report ↓ PBIT Distribution

------------------------------------------------------------------------

# Demo Data Strategy

Current challenge: Your Salesforce trial is almost empty.

Recommended approach: 1. Populate the trial org with realistic demo CRM
data. 2. Create Accounts first. 3. Add Contacts. 4. Add Leads. 5.
Convert some Leads into Opportunities. 6. Create Campaigns. 7. Create
Tasks and Cases.

Target: - 300 Accounts - 1,000 Contacts - 800 Leads - 500
Opportunities - 100 Campaigns - 2,000 Tasks - 500 Cases

Synthetic data is sufficient for v1 demonstrations.

------------------------------------------------------------------------

# Milestones

Phase 1 - Connect to Salesforce - Import objects - Clean model

Phase 2 - Build star schema - Relationships - Measures

Phase 3 - Executive dashboard

Phase 4 - Sales dashboards

Phase 5 - Polish - Documentation - Publish PBIT

------------------------------------------------------------------------

# Success Criteria

-   Connect in under 2 minutes.
-   Scheduled refresh supported.
-   No custom connector.
-   Professional visuals.
-   Reusable template ready for customers.
