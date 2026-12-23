#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/ad5a4bd29c969ea7eae65b5aeda92147e387592d1f4710f196621836b660a623/contract';
import endContract from '../../snapshots/ad5a4bd29c969ea7eae65b5aeda92147e387592d1f4710f196621836b660a623/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/c6ca01c59b210e6a058e31b7cd6b6f443f849912c51d186e5112539dca71ba5a/contract';
import startContract from '../../snapshots/c6ca01c59b210e6a058e31b7cd6b6f443f849912c51d186e5112539dca71ba5a/contract.json' with { type: 'json' };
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
        table: 'IssueReport',
        columns: [
          col('assignedToId', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('building', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('category', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('description', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('location', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('priority', 'text', {
            notNull: true,
            default: lit('MEDIUM'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('status', 'text', {
            notNull: true,
            default: lit('PENDING'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('studentId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('title', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'IssueReport_category_check_e0fd0162',
            sql`"category" IN ('ELECTRICAL', 'PLUMBING', 'FURNITURE', 'INTERNET', 'CLASSROOM_EQUIPMENT', 'BUILDING_MAINTENANCE', 'OTHER')`,
          ),
          checkExpression(
            'IssueReport_priority_check_8918b779',
            sql`"priority" IN ('LOW', 'MEDIUM', 'HIGH', 'URGENT')`,
          ),
          checkExpression(
            'IssueReport_status_check_4da734ea',
            sql`"status" IN ('PENDING', 'APPROVED', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'REJECTED')`,
          ),
        ],
      }),
      this.createIndex({
        schema: 'public',
        table: 'IssueReport',
        index: 'IssueReport_assignedToId_idx_45a131c2',
        columns: ['assignedToId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'IssueReport',
        index: 'IssueReport_studentId_idx_bf255322',
        columns: ['studentId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'IssueReport',
        foreignKey: {
          name: 'IssueReport_assignedToId_fkey',
          columns: ['assignedToId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'IssueReport',
        foreignKey: {
          name: 'IssueReport_studentId_fkey',
          columns: ['studentId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
