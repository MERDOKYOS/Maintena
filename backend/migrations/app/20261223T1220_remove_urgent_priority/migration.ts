#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/ad5a4bd29c969ea7eae65b5aeda92147e387592d1f4710f196621836b660a623/contract';
import startContract from '../../snapshots/ad5a4bd29c969ea7eae65b5aeda92147e387592d1f4710f196621836b660a623/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/b9403c7fffe51aa43aee1be434e930e147b3ad1cf5b040a75d4c7b1c520e37ae/contract';
import endContract from '../../snapshots/b9403c7fffe51aa43aee1be434e930e147b3ad1cf5b040a75d4c7b1c520e37ae/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropCheckConstraint({
        schema: 'public',
        table: 'IssueReport',
        constraint: 'IssueReport_priority_check_8918b779',
      }),
      this.removeStoredValue({
        schema: 'public',
        table: 'IssueReport',
        column: 'priority',
        value: 'URGENT',
        codecRef: { codecId: 'pg/text@1' },
        enumValue: { namespaceId: 'public', enum: 'IssuePriority', member: 'URGENT' },
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'IssueReport',
        constraint: 'IssueReport_priority_check_759b7c5e',
        expression: sql`"priority" IN ('LOW', 'MEDIUM', 'HIGH')`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
