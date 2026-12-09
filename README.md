# FloodWatch — Nairobi

A responsive, interactive demonstration of an urban flood-monitoring and early-warning operations platform, built from scratch for the FloodWatch hackathon.

## Run locally

```bash
npm install
npm run dev
```

Open the local Vite URL shown in the terminal. To verify a production build:

```bash
npm run build
npm run preview
```

## What the demo includes

- Operations overview for a Nairobi City County case study.
- Seven illustrative monitoring points across Westlands, Kamukunji, Mathare, Embakasi South, Kibra, Dagoretti North and Njiru.
- Schematic city map with selectable sensor markers.
- Water-level telemetry, recent trend charts, sensor status and battery/signal indicators.
- Scenario simulator: normal conditions, heavy rainfall and upstream river surge.
- Rule-driven risk bands and a priority alert queue that respond to the selected scenario.
- Light/dark theme toggle and responsive mobile navigation.

## Important data notice

This repository is a **frontend simulation**. Sensor values, battery levels, timestamps, trends, alerts and map marker positions are synthetic demonstration data. The map is schematic, not a surveyed GIS layer. The interface does not connect to live sensors, official emergency systems, weather feeds, SMS gateways or a production database. It must not be used to make real-world safety decisions or presented as a live warning service.

The Nairobi case-study areas are informed by publicly reported flood-prone locations, including areas identified by Kenya's National Disaster Operations Centre. The locations in this demo are illustrative, not a precise official hotspot inventory.

## Suggested next engineering steps

1. Replace synthetic telemetry with authenticated device ingestion and validated sensor readings.
2. Integrate authoritative GIS layers, drainage assets, river networks and verified shelter locations.
3. Implement a backend rules engine with threshold confirmation, hysteresis, stale-reading detection and audit trails.
4. Add role-based access, incident acknowledgement and response workflows.
5. Integrate an approved alerting provider and test delivery, consent, retries and delivery receipts.
6. Validate thresholds and public-facing message templates with relevant county and emergency-response stakeholders.

## Stack

- React + TypeScript
- Vite
- Lucide icons
- Custom CSS; no mapping or charting service required for the demo

## Case-study reference

The National Disaster Operation Center has publicly identified several Nairobi flood-prone areas, including Westlands–Parklands, Nairobi River sections around Grogan and Gikomba, Kawangware, Kibra, Embakasi South–Mukuru, Makadara–Viwandani and Njiru–Ruai. This project uses a subset of those place names to frame its illustrative demo, not to assert official sensor locations or live risk classifications.

Reference: [National Disaster Operation Center — Multi-Agency Disaster Emergency Response Meeting Held in Nairobi](https://ndoc.go.ke/multi-agency-disaster-emergency-response-meeting-held-nairobi).
