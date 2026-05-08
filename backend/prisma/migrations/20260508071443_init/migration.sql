BEGIN TRY

BEGIN TRAN;

-- CreateTable
CREATE TABLE [dbo].[users] (
    [id] NVARCHAR(1000) NOT NULL,
    [username] NVARCHAR(100) NOT NULL,
    [password_hash] NVARCHAR(255) NOT NULL,
    [full_name] NVARCHAR(200) NOT NULL,
    [role] NVARCHAR(50) NOT NULL,
    [is_active] BIT NOT NULL CONSTRAINT [users_is_active_df] DEFAULT 1,
    [created_at] DATETIME2 NOT NULL CONSTRAINT [users_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    [updated_at] DATETIME2 NOT NULL,
    CONSTRAINT [users_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [users_username_key] UNIQUE NONCLUSTERED ([username])
);

-- CreateTable
CREATE TABLE [dbo].[catalog_standards] (
    [id] NVARCHAR(1000) NOT NULL,
    [code] NVARCHAR(50) NOT NULL,
    [name] NVARCHAR(255) NOT NULL,
    [unit] NVARCHAR(50),
    [level] INT,
    [parent_id] NVARCHAR(1000),
    [is_active] BIT NOT NULL CONSTRAINT [catalog_standards_is_active_df] DEFAULT 1,
    [created_at] DATETIME2 NOT NULL CONSTRAINT [catalog_standards_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    [updated_at] DATETIME2 NOT NULL,
    CONSTRAINT [catalog_standards_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [catalog_standards_code_key] UNIQUE NONCLUSTERED ([code])
);

-- CreateTable
CREATE TABLE [dbo].[catalog_extensions] (
    [id] NVARCHAR(1000) NOT NULL,
    [standard_id] NVARCHAR(1000) NOT NULL,
    [extension_slug] NVARCHAR(3) NOT NULL,
    [full_code] NVARCHAR(80) NOT NULL,
    [name] NVARCHAR(255) NOT NULL,
    [unit] NVARCHAR(50) NOT NULL,
    [item_type_tag] NVARCHAR(50) NOT NULL,
    [spec_notes] NVARCHAR(1000),
    [is_active] BIT NOT NULL CONSTRAINT [catalog_extensions_is_active_df] DEFAULT 1,
    [created_at] DATETIME2 NOT NULL CONSTRAINT [catalog_extensions_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    [updated_at] DATETIME2 NOT NULL,
    CONSTRAINT [catalog_extensions_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [catalog_extensions_full_code_key] UNIQUE NONCLUSTERED ([full_code]),
    CONSTRAINT [catalog_extensions_standard_id_extension_slug_key] UNIQUE NONCLUSTERED ([standard_id],[extension_slug])
);

-- CreateTable
CREATE TABLE [dbo].[catalog_price_history] (
    [id] NVARCHAR(1000) NOT NULL,
    [catalog_extension_id] NVARCHAR(1000) NOT NULL,
    [unit_price] DECIMAL(18,2) NOT NULL,
    [effective_from] DATETIME2 NOT NULL,
    [effective_to] DATETIME2,
    [source] NVARCHAR(50) NOT NULL,
    [created_by_id] NVARCHAR(1000) NOT NULL,
    [created_at] DATETIME2 NOT NULL CONSTRAINT [catalog_price_history_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [catalog_price_history_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[zones] (
    [id] NVARCHAR(1000) NOT NULL,
    [code] NVARCHAR(50) NOT NULL,
    [name] NVARCHAR(150) NOT NULL,
    [created_at] DATETIME2 NOT NULL CONSTRAINT [zones_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    [updated_at] DATETIME2 NOT NULL,
    CONSTRAINT [zones_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [zones_code_key] UNIQUE NONCLUSTERED ([code])
);

-- CreateTable
CREATE TABLE [dbo].[aisles] (
    [id] NVARCHAR(1000) NOT NULL,
    [zone_id] NVARCHAR(1000) NOT NULL,
    [code] NVARCHAR(50) NOT NULL,
    [name] NVARCHAR(150) NOT NULL,
    [created_at] DATETIME2 NOT NULL CONSTRAINT [aisles_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    [updated_at] DATETIME2 NOT NULL,
    CONSTRAINT [aisles_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [aisles_zone_id_code_key] UNIQUE NONCLUSTERED ([zone_id],[code])
);

-- CreateTable
CREATE TABLE [dbo].[shelves] (
    [id] NVARCHAR(1000) NOT NULL,
    [aisle_id] NVARCHAR(1000) NOT NULL,
    [code] NVARCHAR(50) NOT NULL,
    [name] NVARCHAR(150) NOT NULL,
    [created_at] DATETIME2 NOT NULL CONSTRAINT [shelves_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    [updated_at] DATETIME2 NOT NULL,
    CONSTRAINT [shelves_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [shelves_aisle_id_code_key] UNIQUE NONCLUSTERED ([aisle_id],[code])
);

-- CreateTable
CREATE TABLE [dbo].[levels] (
    [id] NVARCHAR(1000) NOT NULL,
    [shelf_id] NVARCHAR(1000) NOT NULL,
    [code] NVARCHAR(50) NOT NULL,
    [name] NVARCHAR(150) NOT NULL,
    [capacity] INT,
    [created_at] DATETIME2 NOT NULL CONSTRAINT [levels_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    [updated_at] DATETIME2 NOT NULL,
    CONSTRAINT [levels_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [levels_shelf_id_code_key] UNIQUE NONCLUSTERED ([shelf_id],[code])
);

-- CreateTable
CREATE TABLE [dbo].[items] (
    [id] NVARCHAR(1000) NOT NULL,
    [catalog_extension_id] NVARCHAR(1000) NOT NULL,
    [qr_code] NVARCHAR(150) NOT NULL,
    [serial_number] NVARCHAR(100),
    [created_at] DATETIME2 NOT NULL CONSTRAINT [items_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    [updated_at] DATETIME2 NOT NULL,
    CONSTRAINT [items_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [items_qr_code_key] UNIQUE NONCLUSTERED ([qr_code])
);

-- CreateTable
CREATE TABLE [dbo].[inventory] (
    [id] NVARCHAR(1000) NOT NULL,
    [item_id] NVARCHAR(1000) NOT NULL,
    [current_state] NVARCHAR(50) NOT NULL,
    [current_location_id] NVARCHAR(1000),
    [reserved_by_issue_id] NVARCHAR(1000),
    [reserved_by_issue_item_id] NVARCHAR(1000),
    [created_at] DATETIME2 NOT NULL CONSTRAINT [inventory_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    [updated_at] DATETIME2 NOT NULL,
    CONSTRAINT [inventory_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [inventory_item_id_key] UNIQUE NONCLUSTERED ([item_id])
);

-- CreateTable
CREATE TABLE [dbo].[inventory_movements] (
    [id] BIGINT NOT NULL IDENTITY(1,1),
    [item_id] NVARCHAR(1000) NOT NULL,
    [movement_type] NVARCHAR(50) NOT NULL,
    [from_state] NVARCHAR(50),
    [to_state] NVARCHAR(50) NOT NULL,
    [from_location_id] NVARCHAR(1000),
    [to_location_id] NVARCHAR(1000),
    [document_type] NVARCHAR(50) NOT NULL,
    [document_id] NVARCHAR(1000),
    [document_line_id] NVARCHAR(1000),
    [voids_movement_id] BIGINT,
    [actor_id] NVARCHAR(1000) NOT NULL,
    [idempotency_key] NVARCHAR(150) NOT NULL,
    [reason] NVARCHAR(500),
    [metadata_json] NVARCHAR(4000),
    [created_at] DATETIME2 NOT NULL CONSTRAINT [inventory_movements_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [inventory_movements_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [inventory_movements_idempotency_key_key] UNIQUE NONCLUSTERED ([idempotency_key])
);

-- CreateTable
CREATE TABLE [dbo].[receipts] (
    [id] NVARCHAR(1000) NOT NULL,
    [receipt_no] NVARCHAR(50) NOT NULL,
    [source] NVARCHAR(255),
    [status] NVARCHAR(50) NOT NULL CONSTRAINT [receipts_status_df] DEFAULT 'DRAFT',
    [created_by_id] NVARCHAR(1000) NOT NULL,
    [submitted_by_id] NVARCHAR(1000),
    [cancelled_by_id] NVARCHAR(1000),
    [voided_by_id] NVARCHAR(1000),
    [submitted_at] DATETIME2,
    [cancelled_at] DATETIME2,
    [voided_at] DATETIME2,
    [created_at] DATETIME2 NOT NULL CONSTRAINT [receipts_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    [updated_at] DATETIME2 NOT NULL,
    CONSTRAINT [receipts_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [receipts_receipt_no_key] UNIQUE NONCLUSTERED ([receipt_no])
);

-- CreateTable
CREATE TABLE [dbo].[receipt_items] (
    [id] NVARCHAR(1000) NOT NULL,
    [receipt_id] NVARCHAR(1000) NOT NULL,
    [catalog_extension_id] NVARCHAR(1000) NOT NULL,
    [quantity_requested] INT NOT NULL,
    [unit_price] DECIMAL(18,2) NOT NULL,
    [created_at] DATETIME2 NOT NULL CONSTRAINT [receipt_items_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [receipt_items_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[receipt_item_units] (
    [id] NVARCHAR(1000) NOT NULL,
    [receipt_item_id] NVARCHAR(1000) NOT NULL,
    [item_id] NVARCHAR(1000) NOT NULL,
    [status] NVARCHAR(50) NOT NULL CONSTRAINT [receipt_item_units_status_df] DEFAULT 'ACTIVE',
    [confirmed_by_id] NVARCHAR(1000),
    [confirmed_at] DATETIME2,
    [submitted_at] DATETIME2,
    [created_at] DATETIME2 NOT NULL CONSTRAINT [receipt_item_units_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    [updated_at] DATETIME2 NOT NULL,
    CONSTRAINT [receipt_item_units_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [receipt_item_units_receipt_item_id_item_id_key] UNIQUE NONCLUSTERED ([receipt_item_id],[item_id])
);

-- CreateTable
CREATE TABLE [dbo].[issues] (
    [id] NVARCHAR(1000) NOT NULL,
    [issue_no] NVARCHAR(50) NOT NULL,
    [receiver_unit] NVARCHAR(255),
    [status] NVARCHAR(50) NOT NULL CONSTRAINT [issues_status_df] DEFAULT 'DRAFT',
    [created_by_id] NVARCHAR(1000) NOT NULL,
    [submitted_by_id] NVARCHAR(1000),
    [cancelled_by_id] NVARCHAR(1000),
    [voided_by_id] NVARCHAR(1000),
    [submitted_at] DATETIME2,
    [cancelled_at] DATETIME2,
    [voided_at] DATETIME2,
    [created_at] DATETIME2 NOT NULL CONSTRAINT [issues_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    [updated_at] DATETIME2 NOT NULL,
    CONSTRAINT [issues_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [issues_issue_no_key] UNIQUE NONCLUSTERED ([issue_no])
);

-- CreateTable
CREATE TABLE [dbo].[issue_items] (
    [id] NVARCHAR(1000) NOT NULL,
    [issue_id] NVARCHAR(1000) NOT NULL,
    [catalog_extension_id] NVARCHAR(1000) NOT NULL,
    [quantity_requested] INT NOT NULL,
    [created_at] DATETIME2 NOT NULL CONSTRAINT [issue_items_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [issue_items_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[issue_item_units] (
    [id] NVARCHAR(1000) NOT NULL,
    [issue_item_id] NVARCHAR(1000) NOT NULL,
    [item_id] NVARCHAR(1000) NOT NULL,
    [status] NVARCHAR(50) NOT NULL CONSTRAINT [issue_item_units_status_df] DEFAULT 'ACTIVE',
    [picked_by_id] NVARCHAR(1000),
    [picked_at] DATETIME2,
    [submitted_at] DATETIME2,
    [created_at] DATETIME2 NOT NULL CONSTRAINT [issue_item_units_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    [updated_at] DATETIME2 NOT NULL,
    CONSTRAINT [issue_item_units_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [issue_item_units_issue_item_id_item_id_key] UNIQUE NONCLUSTERED ([issue_item_id],[item_id])
);

-- CreateTable
CREATE TABLE [dbo].[audit_logs] (
    [id] NVARCHAR(1000) NOT NULL,
    [actor_id] NVARCHAR(1000),
    [action_type] NVARCHAR(100) NOT NULL,
    [entity_type] NVARCHAR(100) NOT NULL,
    [entity_id] NVARCHAR(100),
    [old_value_json] NVARCHAR(4000),
    [new_value_json] NVARCHAR(4000),
    [request_id] NVARCHAR(100),
    [ip_address] NVARCHAR(100),
    [user_agent] NVARCHAR(500),
    [created_at] DATETIME2 NOT NULL CONSTRAINT [audit_logs_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [audit_logs_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[sync_requests] (
    [id] NVARCHAR(1000) NOT NULL,
    [idempotency_key] NVARCHAR(150) NOT NULL,
    [device_id] NVARCHAR(100),
    [actor_id] NVARCHAR(1000),
    [operation_type] NVARCHAR(100) NOT NULL,
    [status] NVARCHAR(50) NOT NULL,
    [request_json] NVARCHAR(4000),
    [response_json] NVARCHAR(4000),
    [created_at] DATETIME2 NOT NULL CONSTRAINT [sync_requests_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    [updated_at] DATETIME2 NOT NULL,
    CONSTRAINT [sync_requests_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [sync_requests_idempotency_key_key] UNIQUE NONCLUSTERED ([idempotency_key])
);

-- CreateIndex
CREATE NONCLUSTERED INDEX [catalog_standards_parent_id_idx] ON [dbo].[catalog_standards]([parent_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [catalog_extensions_standard_id_idx] ON [dbo].[catalog_extensions]([standard_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [catalog_price_history_catalog_extension_id_effective_from_idx] ON [dbo].[catalog_price_history]([catalog_extension_id], [effective_from]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [catalog_price_history_catalog_extension_id_effective_to_idx] ON [dbo].[catalog_price_history]([catalog_extension_id], [effective_to]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [catalog_price_history_created_by_id_idx] ON [dbo].[catalog_price_history]([created_by_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [aisles_zone_id_idx] ON [dbo].[aisles]([zone_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [shelves_aisle_id_idx] ON [dbo].[shelves]([aisle_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [levels_shelf_id_idx] ON [dbo].[levels]([shelf_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [items_catalog_extension_id_idx] ON [dbo].[items]([catalog_extension_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [items_serial_number_idx] ON [dbo].[items]([serial_number]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [inventory_current_state_idx] ON [dbo].[inventory]([current_state]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [inventory_current_location_id_current_state_idx] ON [dbo].[inventory]([current_location_id], [current_state]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [inventory_reserved_by_issue_id_idx] ON [dbo].[inventory]([reserved_by_issue_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [inventory_reserved_by_issue_item_id_idx] ON [dbo].[inventory]([reserved_by_issue_item_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [inventory_movements_item_id_id_idx] ON [dbo].[inventory_movements]([item_id], [id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [inventory_movements_document_type_document_id_idx] ON [dbo].[inventory_movements]([document_type], [document_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [inventory_movements_document_line_id_idx] ON [dbo].[inventory_movements]([document_line_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [inventory_movements_actor_id_created_at_idx] ON [dbo].[inventory_movements]([actor_id], [created_at]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [inventory_movements_from_location_id_idx] ON [dbo].[inventory_movements]([from_location_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [inventory_movements_to_location_id_idx] ON [dbo].[inventory_movements]([to_location_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [inventory_movements_voids_movement_id_idx] ON [dbo].[inventory_movements]([voids_movement_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [receipts_status_idx] ON [dbo].[receipts]([status]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [receipts_created_at_idx] ON [dbo].[receipts]([created_at]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [receipts_created_by_id_idx] ON [dbo].[receipts]([created_by_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [receipts_submitted_by_id_idx] ON [dbo].[receipts]([submitted_by_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [receipts_cancelled_by_id_idx] ON [dbo].[receipts]([cancelled_by_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [receipts_voided_by_id_idx] ON [dbo].[receipts]([voided_by_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [receipt_items_receipt_id_idx] ON [dbo].[receipt_items]([receipt_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [receipt_items_catalog_extension_id_idx] ON [dbo].[receipt_items]([catalog_extension_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [receipt_item_units_item_id_idx] ON [dbo].[receipt_item_units]([item_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [receipt_item_units_status_idx] ON [dbo].[receipt_item_units]([status]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [receipt_item_units_confirmed_by_id_idx] ON [dbo].[receipt_item_units]([confirmed_by_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [issues_status_idx] ON [dbo].[issues]([status]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [issues_created_at_idx] ON [dbo].[issues]([created_at]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [issues_created_by_id_idx] ON [dbo].[issues]([created_by_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [issues_submitted_by_id_idx] ON [dbo].[issues]([submitted_by_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [issues_cancelled_by_id_idx] ON [dbo].[issues]([cancelled_by_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [issues_voided_by_id_idx] ON [dbo].[issues]([voided_by_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [issue_items_issue_id_idx] ON [dbo].[issue_items]([issue_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [issue_items_catalog_extension_id_idx] ON [dbo].[issue_items]([catalog_extension_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [issue_item_units_item_id_idx] ON [dbo].[issue_item_units]([item_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [issue_item_units_status_idx] ON [dbo].[issue_item_units]([status]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [issue_item_units_picked_by_id_idx] ON [dbo].[issue_item_units]([picked_by_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [audit_logs_entity_type_entity_id_created_at_idx] ON [dbo].[audit_logs]([entity_type], [entity_id], [created_at]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [audit_logs_actor_id_created_at_idx] ON [dbo].[audit_logs]([actor_id], [created_at]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [audit_logs_request_id_idx] ON [dbo].[audit_logs]([request_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [sync_requests_device_id_created_at_idx] ON [dbo].[sync_requests]([device_id], [created_at]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [sync_requests_actor_id_created_at_idx] ON [dbo].[sync_requests]([actor_id], [created_at]);

-- AddForeignKey
ALTER TABLE [dbo].[catalog_standards] ADD CONSTRAINT [catalog_standards_parent_id_fkey] FOREIGN KEY ([parent_id]) REFERENCES [dbo].[catalog_standards]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[catalog_extensions] ADD CONSTRAINT [catalog_extensions_standard_id_fkey] FOREIGN KEY ([standard_id]) REFERENCES [dbo].[catalog_standards]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[catalog_price_history] ADD CONSTRAINT [catalog_price_history_catalog_extension_id_fkey] FOREIGN KEY ([catalog_extension_id]) REFERENCES [dbo].[catalog_extensions]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[catalog_price_history] ADD CONSTRAINT [catalog_price_history_created_by_id_fkey] FOREIGN KEY ([created_by_id]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[aisles] ADD CONSTRAINT [aisles_zone_id_fkey] FOREIGN KEY ([zone_id]) REFERENCES [dbo].[zones]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[shelves] ADD CONSTRAINT [shelves_aisle_id_fkey] FOREIGN KEY ([aisle_id]) REFERENCES [dbo].[aisles]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[levels] ADD CONSTRAINT [levels_shelf_id_fkey] FOREIGN KEY ([shelf_id]) REFERENCES [dbo].[shelves]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[items] ADD CONSTRAINT [items_catalog_extension_id_fkey] FOREIGN KEY ([catalog_extension_id]) REFERENCES [dbo].[catalog_extensions]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[inventory] ADD CONSTRAINT [inventory_item_id_fkey] FOREIGN KEY ([item_id]) REFERENCES [dbo].[items]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[inventory] ADD CONSTRAINT [inventory_current_location_id_fkey] FOREIGN KEY ([current_location_id]) REFERENCES [dbo].[levels]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[inventory] ADD CONSTRAINT [inventory_reserved_by_issue_id_fkey] FOREIGN KEY ([reserved_by_issue_id]) REFERENCES [dbo].[issues]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[inventory] ADD CONSTRAINT [inventory_reserved_by_issue_item_id_fkey] FOREIGN KEY ([reserved_by_issue_item_id]) REFERENCES [dbo].[issue_items]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[inventory_movements] ADD CONSTRAINT [inventory_movements_item_id_fkey] FOREIGN KEY ([item_id]) REFERENCES [dbo].[items]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[inventory_movements] ADD CONSTRAINT [inventory_movements_actor_id_fkey] FOREIGN KEY ([actor_id]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[inventory_movements] ADD CONSTRAINT [inventory_movements_from_location_id_fkey] FOREIGN KEY ([from_location_id]) REFERENCES [dbo].[levels]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[inventory_movements] ADD CONSTRAINT [inventory_movements_to_location_id_fkey] FOREIGN KEY ([to_location_id]) REFERENCES [dbo].[levels]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[inventory_movements] ADD CONSTRAINT [inventory_movements_voids_movement_id_fkey] FOREIGN KEY ([voids_movement_id]) REFERENCES [dbo].[inventory_movements]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[receipts] ADD CONSTRAINT [receipts_created_by_id_fkey] FOREIGN KEY ([created_by_id]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[receipts] ADD CONSTRAINT [receipts_submitted_by_id_fkey] FOREIGN KEY ([submitted_by_id]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[receipts] ADD CONSTRAINT [receipts_cancelled_by_id_fkey] FOREIGN KEY ([cancelled_by_id]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[receipts] ADD CONSTRAINT [receipts_voided_by_id_fkey] FOREIGN KEY ([voided_by_id]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[receipt_items] ADD CONSTRAINT [receipt_items_receipt_id_fkey] FOREIGN KEY ([receipt_id]) REFERENCES [dbo].[receipts]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[receipt_items] ADD CONSTRAINT [receipt_items_catalog_extension_id_fkey] FOREIGN KEY ([catalog_extension_id]) REFERENCES [dbo].[catalog_extensions]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[receipt_item_units] ADD CONSTRAINT [receipt_item_units_receipt_item_id_fkey] FOREIGN KEY ([receipt_item_id]) REFERENCES [dbo].[receipt_items]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[receipt_item_units] ADD CONSTRAINT [receipt_item_units_item_id_fkey] FOREIGN KEY ([item_id]) REFERENCES [dbo].[items]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[receipt_item_units] ADD CONSTRAINT [receipt_item_units_confirmed_by_id_fkey] FOREIGN KEY ([confirmed_by_id]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[issues] ADD CONSTRAINT [issues_created_by_id_fkey] FOREIGN KEY ([created_by_id]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[issues] ADD CONSTRAINT [issues_submitted_by_id_fkey] FOREIGN KEY ([submitted_by_id]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[issues] ADD CONSTRAINT [issues_cancelled_by_id_fkey] FOREIGN KEY ([cancelled_by_id]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[issues] ADD CONSTRAINT [issues_voided_by_id_fkey] FOREIGN KEY ([voided_by_id]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[issue_items] ADD CONSTRAINT [issue_items_issue_id_fkey] FOREIGN KEY ([issue_id]) REFERENCES [dbo].[issues]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[issue_items] ADD CONSTRAINT [issue_items_catalog_extension_id_fkey] FOREIGN KEY ([catalog_extension_id]) REFERENCES [dbo].[catalog_extensions]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[issue_item_units] ADD CONSTRAINT [issue_item_units_issue_item_id_fkey] FOREIGN KEY ([issue_item_id]) REFERENCES [dbo].[issue_items]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[issue_item_units] ADD CONSTRAINT [issue_item_units_item_id_fkey] FOREIGN KEY ([item_id]) REFERENCES [dbo].[items]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[issue_item_units] ADD CONSTRAINT [issue_item_units_picked_by_id_fkey] FOREIGN KEY ([picked_by_id]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[audit_logs] ADD CONSTRAINT [audit_logs_actor_id_fkey] FOREIGN KEY ([actor_id]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[sync_requests] ADD CONSTRAINT [sync_requests_actor_id_fkey] FOREIGN KEY ([actor_id]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

COMMIT TRAN;

END TRY
BEGIN CATCH

IF @@TRANCOUNT > 0
BEGIN
    ROLLBACK TRAN;
END;
THROW

END CATCH
