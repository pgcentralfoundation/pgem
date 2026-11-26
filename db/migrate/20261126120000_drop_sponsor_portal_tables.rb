# Removes the sponsor portal's data (benefit responses and sponsor users).
# Irreversible by design - back up first if needed.
class DropSponsorPortalTables < ActiveRecord::Migration[8.1]
  def up
    drop_table :benefit_responses, if_exists: true
    drop_table :sponsors_users, if_exists: true
  end

  def down
    raise ActiveRecord::IrreversibleMigration
  end
end
