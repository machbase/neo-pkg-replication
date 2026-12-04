'use strict';

const path = require('path');
const process = require('process');
const TESTS_DIR = path.resolve(path.dirname(process.argv[1]));
const { suite, test, assert, run } = require(TESTS_DIR + '/test.js');
const { normalizeTableId, buildRidRangeHint, selectTableMaxRid } = require(TESTS_DIR + '/../src/db/rid.js');

suite('Storage RID boundary', () => {
  test('RID hint omits the owner and preserves the inclusive int64 boundary', () => {
    assert.equal(buildRidRangeHint('SYS.LOG_SRC', 5n, 9n), 'RID_RANGE(LOG_SRC, 5, 10)');
    assert.equal(buildRidRangeHint('_TAG_DATA_0', 0n, 0n), 'RID_RANGE(_TAG_DATA_0, 0, 1)');
    assert.equal(buildRidRangeHint('SYS.LOG_SRC', 9007199254740993123n, 9007199254740993124n),
      'RID_RANGE(LOG_SRC, 9007199254740993123, 9007199254740993125)');
  });

  test('normalizes numeric IDs without accepting SQL fragments', () => {
    assert.equal(normalizeTableId(null), null);
    assert.equal(normalizeTableId(' 00012 '), '12');
    for (const value of ['', '-1', '1.5', '1 OR 1=1']) {
      assert.throws(() => normalizeTableId(value));
    }
  });

  for (const type of ['TAG', 'LOG']) {
    test(type + ' uses the table view and preserves int64 precision', async () => {
      let sql = '';
      const client = { query(q) { sql = q; return [{ end_rid: '9007199254740993124' }]; } };
      assert.equal(await selectTableMaxRid(client, type, '12'), 9007199254740993123n);
      assert.ok(sql.includes(type === 'TAG' ? 'V$STORAGE_TAG_TABLES' : 'V$STORAGE_DC_TABLES'));
      assert.ok(sql.includes('WHERE ID = 12'));
      assert.ok(!sql.includes('MAX(_RID)'));
    });

    test(type + ' handles empty tables and absent storage rows separately', async () => {
      assert.equal(await selectTableMaxRid({ query() { return [{ END_RID: '0' }]; } }, type, '1'), -1n);
      assert.equal(await selectTableMaxRid({ query() { return []; } }, type, '1'), null);
    });

    test(type + ' rejects invalid or ambiguous watermarks', async () => {
      for (const end of [null, '-1', '1.5', 'not-a-number']) {
        await assert.rejects(() => selectTableMaxRid({ query() { return [{ end_rid: end }]; } }, type, '1'));
      }
      await assert.rejects(() => selectTableMaxRid({ query() { return [{ end_rid: '1' }, { end_rid: '2' }]; } }, type, '1'));
    });
  }

  test('does not hide query failures or fall back to a data scan', async () => {
    let calls = 0;
    const client = { query() { calls++; throw new Error('query failed'); } };
    await assert.rejects(() => selectTableMaxRid(client, 'TAG', '1'));
    assert.equal(calls, 1);
    await assert.rejects(() => selectTableMaxRid(client, 'UNSUPPORTED', '1'));
  });

  test('LOG uses the cached catalog tablespace as well as the table ID', async () => {
    let sql = '';
    const client = { query(q) { sql = q; return [{ end_rid: '8' }]; } };
    assert.equal(await selectTableMaxRid(client, 'LOG', '12', '0'), 7n);
    assert.ok(sql.includes('WHERE ID = 12 AND TABLESPACE_ID = 0'));
    await assert.rejects(() => selectTableMaxRid(client, 'LOG', '12', '0 OR 1=1'));
  });
});

run();
