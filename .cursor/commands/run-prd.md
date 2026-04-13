/run-prd

Run `signal-lab-orchestrator` for the selected PRD.

Input:
- `prdPath`: required

Behavior:
- create or resume `.execution/<timestamp>/context.json`
- execute phased pipeline
- produce final report with completed/failed tasks and next steps
