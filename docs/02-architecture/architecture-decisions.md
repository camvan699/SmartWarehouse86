# Architecture Decisions

## Database
- SQL Server 2019+
- Prisma ORM

## Inventory Strategy
- Hybrid inventory model
- inventory table stores current state
- movement logs store history
- audit logs store user/system actions

## Serialized Inventory
- MVP uses serialized inventory only
- 1 QR = 1 physical item

## Workflow Enforcement
- Backend service layer enforces workflow transitions

## Offline Strategy
- Queue + retry for MVP