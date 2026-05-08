# AGENTS.md

## Repository Purpose
Smart warehouse management system.

## Architecture Decisions
- Database: SQL Server 
- Prisma ORM
- Hybrid inventory model
- inventory table = current state
- movement/audit logs = history
- Serialized inventory only for MVP
- 1 QR = 1 physical item

## Read Order
1. docs/00-overview/SYSTEM_OVERVIEW.md
2. docs/00-overview/IMPLEMENTATION_ROADMAP.md
3. docs/02-architecture/modules.md
4. docs/02-architecture/entity-schema.md
5. docs/02-architecture/detailed-dataflow.md

## Architecture Rules
- Controller contains no business logic
- Prisma only in repository layer
- Service layer handles business logic

## Workflow Rules
- Never generate full system at once
- Work module-by-module
- Schema before API
- Backend before frontend

## Architecture Decisions
- SQL Server 2019+
- Prisma ORM
- Hybrid inventory model
- inventory = current state
- inventory_movements = history
- audit_logs = user/system actions
- Serialized inventory only for MVP
- 1 QR = 1 physical item

## Domain Rules
- No inventory.qty in MVP
- Quantity only exists in document lines
- Backend enforces workflow transitions
- inventory_movements is separate from audit_logs