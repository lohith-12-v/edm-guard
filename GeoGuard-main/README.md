# GeoGuard

**GeoGuard** is a GIS-driven disaster-management decision-support prototype built by **Lohith Velampudi** (`lohith-12-v`) for **PromptWars**.

GeoGuard moves beyond passive hazard alerts to support structured evacuation and relocation decisions. It identifies vulnerable habitations, evaluates relocation-site capacity, ranks suitable destinations, and tracks operational decisions through an audit trail.

**Live Demo:** https://geo-guard-orpin.vercel.app/

> **Prototype Notice:** GeoGuard is a demonstration prototype, not an official government disaster-management system. Most habitation records are simulated, and authentication currently runs client-side without a production backend.

---

## Core Workflow

1. **Identify Vulnerable Habitations** – Identify settlements exposed to environmental and disaster-related risks.
2. **Assess Vulnerability** – Calculate habitation vulnerability scores using risk and exposure inputs.
3. **Evaluate Relocation Capacity** – Assess the carrying capacity of candidate shelters and relocation zones.
4. **Rank Destinations** – Compare potential relocation sites based on capacity fit and suitability.
5. **Manage Relocation Decisions** – Approve, monitor, and track relocation decisions across operational stages.
6. **Maintain Accountability** – Record decision and status changes through an audit trail.

---

## Key Capabilities

- **10 Role-Based Portals:** Interfaces designed for distinct operational and oversight responsibilities.
- **4 Disaster-Management Centres:** Coordinate response, capacity assessment, and relocation workflows.
- **GIS-Based Visualization:** Explore geographic information through interactive mapping.
- **AI Copilot:** Provides decision-support queries and operational guidance.
- **Relocation Studio:** Supports the assessment and ranking of potential relocation destinations.
- **Scenario Simulation:** Explore disaster-management scenarios.
- **Live Environmental Feeds:** Integrates USGS earthquake data and Open-Meteo weather data alongside simulated habitation datasets.
- **Audit Trail:** Maintains records of operational decisions and status changes.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, TypeScript |
| Build Tool | Vite 5 |
| Styling | Tailwind CSS |
| Mapping | MapLibre GL JS |
| 3D Visualization | Three.js |
| Charts | Recharts |
| Icons | Lucide React |
| Deployment | Vercel |

---

## Repository Structure

The application is located inside the `GeoGuard-main` directory of the repository.

```text
edm-guard/
└── GeoGuard-main/
    ├── src/
    │   ├── components/
    │   ├── data/
    │   ├── services/
    │   ├── types/
    │   ├── App.tsx
    │   ├── index.css
    │   └── main.tsx
    ├── public/
    ├── index.html
    ├── package.json
    ├── package-lock.json
    ├── tailwind.config.js
    ├── tsconfig.json
    └── vite.config.ts
```

---

## Getting Started

### Prerequisites

- Node.js
- npm
- Git

### Installation

Clone the repository:

```bash
git clone https://github.com/lohith-12-v/edm-guard.git
```

Navigate to the application directory:

```bash
cd edm-guard/GeoGuard-main
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Build the application:

```bash
npm run build
```

---

## Data and Prototype Limitations

GeoGuard combines live external environmental feeds with simulated demonstration data.

- USGS and Open-Meteo provide integrated environmental data.
- Most habitation and relocation records are simulated.
- Authentication is client-side and is not connected to a production identity provider.
- The prototype does not currently provide a production backend or persistent database.
- Decision-support outputs should be treated as demonstrations, not authoritative evacuation instructions.

---

## Project Information

| Detail | Information |
|---|---|
| Project | GeoGuard |
| Creator | Lohith Velampudi |
| GitHub | [lohith-12-v](https://github.com/lohith-12-v) |
| Repository | [edm-guard](https://github.com/lohith-12-v/edm-guard) |
| Event | PromptWars |
| Project Type | GIS-Based Disaster-Management Decision Support |

---
## Screenshots

### 1. District Command Center (`dashboard.png`)
Real-time overview of monitored habitations, P1 urgent red zones, safe relocation site capacity, regional vulnerability breakdown, and live hazard alerts.

![District Command Center](./screenshots/dashboard.png)

---

### 2. Hazard Map & 3D Twin (`gis-map.png`)
Interactive MapLibre GL geospatial view with flood, landslide, and seismic overlays, candidate relocation sites, and habitation-level vulnerability intelligence with AI risk rationale.

![Hazard Map & 3D Twin](./screenshots/gis-map.png)

---

### 3. Hazard Intelligence Center & Disaster Management (`disaster-management.png`)
Cross-hazard monitoring across earthquakes, landslides, floods, and cyclones with multi-hazard layer toggles and a chronological hazard event timeline.

![Hazard Intelligence Center & Disaster Management](./screenshots/disaster-management.png)

---

### 4. Relocation Progress & Monitoring Dashboard (`relocation-tracker.png`)
Operational tracking of approved habitation relocations, including population moved, destination housing readiness, water/power grids, active transit buses, and medical camp status.

![Relocation Progress & Monitoring Dashboard](./screenshots/relocation-tracker.png)
