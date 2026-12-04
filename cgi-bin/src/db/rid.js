'use strict';

// Replication needs an append watermark, not MAX(_RID) over retained rows.
// DELETE may leave this watermark above the RID of every remaining row.
const TABLE_BOUNDS = {
  TAG: { view: 'V$STORAGE_TAG_TABLES', column: 'TABLE_END_RID' },
  LOG: { view: 'V$STORAGE_DC_TABLES', column: 'END_RID' },
};

function normalizeTableId(value) {
  if (value == null) return null;
  const text = String(value).trim();
  if (!/^\d+$/.test(text)) throw new Error('invalid RID table ID');
  return BigInt(text).toString();
}

/**
 * Return the inclusive RID boundary, or null when the storage row is absent.
 * TAG requires the physical partition ID; LOG requires the LOG table ID.
 */
async function selectTableMaxRid(client, tableType, tableId) {
  const source = TABLE_BOUNDS[tableType];
  if (!source) throw new Error(`unsupported RID table type: ${tableType}`);
  const id = normalizeTableId(tableId);
  if (id == null) return null;
  // Decimal text preserves int64 precision for native and HTTP query clients.
  // The validated numeric ID is safe as a SQL literal on both transports.
  const rows = await client.query(
    `SELECT TO_CHAR(${source.column}) AS end_rid FROM ${source.view} WHERE ID = ${id}`
  );
  if (!rows || rows.length === 0) return null;
  if (rows.length !== 1) throw new Error(`multiple RID boundaries for ${tableType} table ID ${id}`);
  const raw = rows[0].end_rid != null ? rows[0].end_rid : rows[0].END_RID;
  const text = raw == null ? '' : String(raw).trim();
  if (!/^\d+$/.test(text)) throw new Error(`invalid ${tableType} table end RID`);
  return BigInt(text) - 1n;
}

module.exports = { normalizeTableId, selectTableMaxRid };
