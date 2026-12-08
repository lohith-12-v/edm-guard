# GeoGuard

GIS-driven disaster-management decision-support prototype built by **Lohith Velampudi** (`lohith-12-v`) for **PromptWars**.

GeoGuard moves past passive hazard alerts to support structured evacuation and relocation decisions—ranking destination sites against carrying capacity, routing across role-based portals, and recording decisions in an audit trail.

> **Prototype Notice:** Most habitation records are simulated for demonstration purposes, and authentication runs client-side without a production backend. Demo credentials included below are strictly for prototype testing.

---

## Core Workflow

1. **Identify vulnerable habitations** exposed to environmental or hazard risks.
2. **Calculate habitation vulnerability scores** from risk and exposure inputs.
3. **Assess relocation-site carrying capacity** across candidate shelters and zones.
4. **Rank suitable relocation destinations** by capacity fit and suitability.
5. **Approve and track relocation decisions** across operational stages.
6. **Maintain an audit trail** of decision and status changes.

---

## Key Capabilities

* **10 Role-Based Portals** tailored to distinct operational and oversight responsibilities.
* **4 Disaster-Management Centres** coordinating response, capacity, and relocation workflows.
* **AI Copilot** for decision-support queries and operational guidance.
* **Live Environmental Feeds** integrated with **USGS** and **Open-Meteo** alongside simulated habitation datasets.

---

## Repository Structure

This project lives inside the `GeoGuard-main` subdirectory of `lohith-12-v/edm-guard`:

```text
edm-guard/
└── GeoGuard-main/
    ├── src/          # Application source, portals, scoring logic, and views
    ├── public/       # Static assets
    └── package.json  # Dependencies and scripts
