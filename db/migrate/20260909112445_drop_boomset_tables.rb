class DropBoomsetTables < ActiveRecord::Migration[8.1]
  def up
    remove_foreign_key :boomset_guests, :conferences
    remove_foreign_key :boomset_guests, :integrations
    remove_foreign_key :boomset_guests, :registrations
    remove_foreign_key :boomset_ticket_configs, :conferences
    remove_foreign_key :boomset_ticket_configs, :integrations
    remove_foreign_key :boomset_ticket_configs, :tickets
    drop_table :boomset_guests
    drop_table :boomset_ticket_configs

    # integration_type enum is array-form (positional int), and boomset (0) is being removed
    # from the front, shifting mailchimp 1->0 and sched 2->1. Renumber existing rows first so
    # no integration silently changes type, then drop any leftover boomset rows.
    execute "DELETE FROM integrations WHERE integration_type = 0"
    execute "UPDATE integrations SET integration_type = integration_type - 1 WHERE integration_type IN (1, 2)"
  end

  def down
    raise ActiveRecord::IrreversibleMigration
  end
end
