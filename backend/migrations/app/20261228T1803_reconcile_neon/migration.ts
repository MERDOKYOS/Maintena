#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/0bcd798725e8459eeb9a87c9f34f2a25464650045aab6545bf1001758f2383d6/contract';
import endContract from '../../snapshots/0bcd798725e8459eeb9a87c9f34f2a25464650045aab6545bf1001758f2383d6/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/dd12de89817000f4fe08d3496d23e5f59f1ff49604074c2c9ebd9bcf4d8d4d4c/contract';
import startContract from '../../snapshots/dd12de89817000f4fe08d3496d23e5f59f1ff49604074c2c9ebd9bcf4d8d4d4c/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'User',
        column: col('profilePhoto', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
