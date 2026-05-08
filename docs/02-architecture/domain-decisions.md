# Domain Decisions

## Inventory Model
- inventory table stores current state per item
- No inventory.qty in MVP
- Quantity exists only in document lines

## Inventory Movements
- inventory_movements is separate from audit_logs

## Inventory States
- PENDING_QR
- ACTIVE
- RESERVED
- IN_TRANSIT
- EXPORTED
- MAINTENANCE
- DISPOSED

## Movement Types
- SEEDING
- IMPORT
- EXPORT
- TRANSFER
- INVENTORY_ADJUSTMENT
- VOID
- STATUS_CHANGE

## Void Rules
- VOID restores exact item identity, location, and previous state

## Export Workflow
- ACTIVE -> RESERVED during PDA picking
- RESERVED -> EXPORTED on submit
- RESERVED -> ACTIVE on cancel/void
- IN_TRANSIT deferred after MVP

## Reservation Strategy
- Items reserved during PDA scan/picking
- Not during issue creation

## Receipt Workflow
- Item + QR created during scan/import confirmation
- inventory state becomes ACTIVE only after submit

## Document Item Linking
- receipt_item_units links receipt lines to physical item identities
- issue_item_units links issue lines to physical item identities

## Item State Ownership
- inventory.current_state is the single source of truth
- items table does not store operational state

## Inventory Movement Fields
- item_id
- movement_type
- from_state
- to_state
- from_location_id
- to_location_id
- document_type
- document_id
- actor_id
- idempotency_key
- created_at

## Pending Inventory Lifecycle
- inventory row is created immediately during scan/import confirmation
- initial inventory.current_state = PENDING_QR
- submit transitions PENDING_QR -> ACTIVE

## Current Location Strategy
- inventory.current_location_id stores current location directly
- inventory_movements stores historical location changes
- separate item_locations history table deferred after MVP

## Void Strategy
- VOID uses compensating movements
- historical movements are immutable
- VOID does not edit old movement rows

## Offline Reservation Policy
- export reservation requires online server confirmation
- offline reservation is not supported in MVP
- offline mode is allowed for inventory checking only

## Cancel vs Void
- CANCEL applies before submit
- VOID applies after submit

## Movement Ordering
- inventory_movements uses BIGINT IDENTITY ordering
- timestamp alone is insufficient for ordering

## Document Unit Tables
- receipt_item_units links receipt lines to physical item identities
- issue_item_units links issue lines to physical item identities

## Pending Inventory Lifecycle
- inventory row is created immediately during scan/import confirmation
- initial inventory.current_state = PENDING_QR
- submit transitions PENDING_QR -> ACTIVE

## Void Strategy
- VOID uses compensating movements
- historical movements are immutable
- VOID does not edit old movement rows