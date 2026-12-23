#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/6f6b2bb474d5ccaacbb64b7d10d6d4b1f65be15affcdb3dc6033bc9585c7342d/contract';
import endContract from '../../snapshots/6f6b2bb474d5ccaacbb64b7d10d6d4b1f65be15affcdb3dc6033bc9585c7342d/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/b9403c7fffe51aa43aee1be434e930e147b3ad1cf5b040a75d4c7b1c520e37ae/contract';
import startContract from '../../snapshots/b9403c7fffe51aa43aee1be434e930e147b3ad1cf5b040a75d4c7b1c520e37ae/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropCheckConstraint({
        schema: 'public',
        table: 'IssueReport',
        constraint: 'IssueReport_status_check_4da734ea',
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'IssueReport',
        constraint: 'IssueReport_status_check_704cd826',
        expression: sql`"status" IN ('PENDING', 'APPROVED', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'REOPENED', 'REJECTED')`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
