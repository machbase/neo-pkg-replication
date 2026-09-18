---
title: Monitoring and Logs
weight: 40
---

#

After a job has started, check its status from the dashboard and review log files when needed.

## Items Shown on the Dashboard

When you select a job, status information appears in the detail area on the right.

Main items to check:

- Job name
- Current status badge
- SOURCE / TARGET server and table
- Rows processed (`ROWS PROCESSED`) and processing rate (`rows/s`)
- Source / target row count, when available
- Total `GAP` and per-partition gap, when checkpoint data is available
- Warning messages
- Logging settings
- Live Logs button

These values describe different parts of the job:

- The status badge shows whether the service is running or stopped.
- `REPLICATING` and `IDLE STATE` describe current activity while the service is running.
- `ROWS PROCESSED` is the cumulative processed count recorded in checkpoints, and `rows/s` is the recent processing rate.
- `GAP` is the sum of checkpoint progress gaps for all partitions, not the difference between the Source and Target table row counts.
- SOURCE / TARGET row counts are separate, best-effort table counts and may be temporarily unavailable.
- Warning messages identify Source or Target tables that could not be found.

![Job detail dashboard screen](/images/dashboard-main.png)

## Status Meanings

The most common states shown in the dashboard and sidebar are:

- `running`
  - The job is running.
- `stopped`
  - The job is stopped.
- `REPLICATING`
  - The job is actively replicating data.
- `IDLE STATE`
  - The job is running, but there is not much new data to process right now.

## Warning Messages

If a Source or Target table cannot be found, a warning appears at the top of the dashboard. Read the message and check the table name and server settings.

## SOURCE / TARGET Row Count

The current row count for each Source and Target table is shown as `ROWS`. Use these counts to check how much data is stored in each table.

The count may not appear if the connection method does not support row counts, or if a connection or query fails. This can happen without a warning at the top of the dashboard, so also check the connection in Server Settings.

## Live Logs

Click **Live Logs** at the top of the dashboard to open the active log for the running job in a separate popup.

The live log connection starts when the popup opens and ends when it closes.

Characteristics of Live Logs:

- It follows the current active log file for the selected job.
- It mainly shows new lines appended after the popup opens and does not replay the full history.
- Up to 100 recent lines are kept on the screen.
- The panel may appear empty if the log level is restrictive, such as `WARN` or `ERROR`, or if very few new logs are being produced.
- Drag the title area to move the popup, or drag an edge or the lower-right corner to resize it.

Available actions in the UI:

- `Pause` / `Resume`
- `Clear`
- Connection status check (`CONNECTED` / `DISCONNECTED`)
- Close

Live Logs are best for checking current activity, while **Log Files** are better for reviewing or saving older logs.

![Live Logs screen](/images/dashboard-live-logs.png)

## Open Log Files

Click **Log Files** in the Logging Controls area to open the log file list for the current job.

Deleting a job does not remove its existing log files from the host. However, after deletion there is no job detail screen from which to open **Log Files**, so download any required logs before deleting the job.

## Log File List

The first view shows the list of log files related to that job.

Typical items shown are:

- File name
- File size
- Download button

If older rotated files exist, they may also appear in the list.

![Log file list screen](/images/log-files-list.png)

Log files are managed according to these rules:

- Log timestamps use the local time zone of the host running Machbase Neo.
- When the active log file reaches 10MB, it is rotated to a file whose name includes a timestamp.
- `File Limit` is the maximum total number of active and rotated files to retain.

## View Log File Contents

After selecting a file, you can view the full log content page by page.

Available actions:

- Previous / next page
- Line wrap
- Reload
- Back
- File download is done from the file list screen

Log level tags are highlighted in the form TRACE, DEBUG, INFO, WARN, and ERROR.

![Log file detail screen](/images/log-file-detail.png)

## Recommended Check Order During Operation

If a problem is suspected, the following order is usually helpful:

1. Check whether the job is `running`.
2. Check whether any warning message is shown.
3. Check whether the source / target row count looks reasonable.
4. Check the current activity in Live Logs.
5. If needed, open or download older logs from Log Files.

## Notes

- Live Logs are for checking current activity, while Log Files are for keeping or downloading older logs.
- Live Logs do not replay old history. They are meant to show currently generated log lines.
- The Live Logs connection starts when the popup opens and ends when it closes.
- If the log level is restrictive, Live Logs may show little or no output.
- If the logs are large, file contents may be split into pages.
- If the log level is set too low, log files may grow quickly.

## Navigation

- [Previous: Create and Run Jobs]({{< relref "create-and-run-job" >}})
- [Back to Index]({{< relref "/" >}})
- [Next: Troubleshooting]({{< relref "troubleshooting" >}})
