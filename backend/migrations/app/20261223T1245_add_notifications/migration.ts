#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/6f6b2bb474d5ccaacbb64b7d10d6d4b1f65be15affcdb3dc6033bc9585c7342d/contract';
import startContract from '../../snapshots/6f6b2bb474d5ccaacbb64b7d10d6d4b1f65be15affcdb3dc6033bc9585c7342d/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/c5f4bbd0453989f713775a6f4cd4230e9d8236356a46711cfa8c20e9c561ff39/contract';
import endContract from '../../snapshots/c5f4bbd0453989f713775a6f4cd4230e9d8236356a46711cfa8c20e9c561ff39/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'Notification',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('isRead', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('message', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('title', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('type', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('userId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'Notification_type_check_7e9f8400',
            sql`"type" IN ('REPORT_SUBMITTED', 'REPORT_APPROVED', 'REPORT_REJECTED', 'REPORT_ASSIGNED', 'TASK_STARTED', 'TASK_RESOLVED', 'REPORT_REOPENED', 'REPORT_CLOSED')`,
          ),
        ],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Notification',
        index: 'Notification_userId_idx_a489d58a',
        columns: ['userId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Notification',
        foreignKey: {
          name: 'Notification_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
