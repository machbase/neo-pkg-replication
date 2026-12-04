# Replication 1.0.6-ls

This LS release is based on Replication 1.0.6 and requires **Machbase Neo 8.5.14 or later in the 8.5 series**. Install the `neo-pkg-replication-1.0.6-ls.zip` release asset. The archive contains one top-level `neo-pkg-replication` directory.

The `for-8.5.14-ls` branch is maintained separately from `main`. Changes to database selection in the regular 8.7 release line are outside this LS release.

## Changes

- Support the Neo 8.5 native Appender when `withInputColumns()` is unavailable. Map requested columns to physical Appender columns by name, including metadata and LOG arrival-time slots. Unmapped slots receive `null`.
- Poll the append boundary through `V$STORAGE_TAG_TABLES.TABLE_END_RID` for TAG partitions and `V$STORAGE_DC_TABLES.END_RID` for LOG tables. Both boundaries are exclusive: subtract one for the last included RID. Preserve integer precision with decimal text and `BigInt`.
- Cache physical table IDs for the connection lifetime. Refresh a missing table ID and preserve the source-recreation signal so a new table is copied from its beginning even when its RID exceeds the previous checkpoint.
- Treat `next RID == last RID + 1` as normal caught-up idle. Keep detection of actual RID regression.
- Exclude `meta-sync.json` and `meta-name-map.json` from data-partition checkpoint validation.
- During steady replication, advance only to the end of a successfully queried empty RID range. Avoid searching the entire unread tail for the next surviving RID. Startup integrity retains its separate recovery path; failed SQL does not advance the checkpoint.

## Operational notes

The boundary is an append progress watermark. After DELETE or Retention, it can remain above every retained row. It is not a retained row count.

This release does not introduce the experimental Go replication engine. Throughput depends on source queries, mapping, target writes, retention activity, and the available CPU and storage. The fixes do not guarantee full replication of 4,096 tags every 10ms on a two-core PLC.

Existing Job configuration and checkpoints follow the 1.0.6 format. Stop replication jobs before replacing package files; preserve `cgi-bin/conf.d`, `cgi-bin/data`, and operational logs when updating an installation.

## Validation

RID helpers have JSH regression tests in `cgi-bin/tests/rid.test.js`. Run them with the intended Machbase Neo executable. Database integration tests require isolated source and target tables and the connection settings described in `cgi-bin/tests/fixtures.js`.
