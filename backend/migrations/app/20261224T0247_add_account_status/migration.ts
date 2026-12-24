#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/c5f4bbd0453989f713775a6f4cd4230e9d8236356a46711cfa8c20e9c561ff39/contract';
import startContract from '../../snapshots/c5f4bbd0453989f713775a6f4cd4230e9d8236356a46711cfa8c20e9c561ff39/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/dd12de89817000f4fe08d3496d23e5f59f1ff49604074c2c9ebd9bcf4d8d4d4c/contract';
import endContract from '../../snapshots/dd12de89817000f4fe08d3496d23e5f59f1ff49604074c2c9ebd9bcf4d8d4d4c/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'User',
        column: col('accountStatus', 'text', {
          notNull: true,
          default: lit('ACTIVE'),
          codecRef: { codecId: 'pg/text@1' },
        }),
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'User',
        constraint: 'User_accountStatus_check_88660c49',
        expression: sql`"accountStatus" IN ('ACTIVE', 'INACTIVE')`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
