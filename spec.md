# Uptime Monitor Pro

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Backend: Monitor data model (id, url, name, status, responseTime, uptimePercent, lastChecked, createdAt)
- Backend: Incident model (id, monitorId, startTime, endTime, duration)
- Backend: CRUD for monitors (addMonitor, deleteMonitor, getMonitors)
- Backend: HTTP outcall function to check a URL's health (checkUrl)
- Backend: Periodic check logic triggered by frontend polling every 10s
- Backend: Incident recording when status changes UP->DOWN or DOWN->UP
- Backend: Summary stats query (total, up, down, avgResponseTime)
- Frontend: Dashboard with summary stats bar (Total, Up, Down, Avg Response Time)
- Frontend: Add Monitor form with URL input and optional name
- Frontend: Monitor cards grid showing status badge, URL, response time, uptime %, last checked
- Frontend: Incident history panel per monitor (expandable)
- Frontend: Dark/light mode toggle
- Frontend: Auto-polling every 10s to trigger checks and refresh data
- Frontend: Smooth animations on status change
- Frontend: Mobile-responsive layout

### Modify
N/A

### Remove
N/A

## Implementation Plan
1. Select http-outcalls component for backend HTTP checks
2. Generate Motoko backend with Monitor and Incident types, CRUD, checkUrl via HTTP outcall, getStats
3. Build React frontend:
   - Dashboard layout with header and theme toggle
   - Stats summary row
   - Add Monitor form (URL + name input)
   - Monitor cards with UP/DOWN badge, response time, uptime %, last checked
   - Expandable incident history per card
   - 10s polling loop to call backend check + refresh
   - Tailwind dark mode classes throughout
