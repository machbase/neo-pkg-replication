## LS release: 1.0.6-ls

This release requires **Machbase Neo 8.5.14 or later in the 8.5 series** and is maintained on `for-8.5.14-ls`, based on version 1.0.6.
The regular release line and its `main` branch are maintained separately.

This version supports the Neo 8.5 native Appender API and improves RID boundary polling, checkpoint handling, and recovery after source table recreation. See [LS release notes](LS-RELEASE.md) for details.

## Replication

Replication copies data from a source table to a target in near real time.
It is designed for moving selected data between Machbase systems or to MQTT-based targets while keeping replication progress with checkpoints.
You can configure jobs from the web UI, monitor their status from the dashboard, and review logs when you need to check current activity or troubleshoot a problem.

## Key Features

- **Web-based job setup**  
  Create and manage replication jobs from the UI without editing configuration files directly.

- **Independent source and target selection**  
  Choose source and target servers separately, including Machbase and supported MQTT-based targets.

- **Flexible schema mapping**  
  Map source columns to different target columns when the table structures do not match exactly.

- **Selective replication**  
  Replicate only the rows you need by applying conditions and simple transformation rules.

- **Operational visibility**  
  Check running status, warnings, row count information, and live logs from the dashboard.

- **Checkpoint-based recovery**  
  Resume replication from the last saved progress point after restart or temporary interruption.
