# Removes the poll/survey feature (it duplicated the registration questions).
# Destroys all poll data; irreversible by design - back up first if needed.
class DropPollsAndSurveys < ActiveRecord::Migration[8.1]
  def up
    execute 'DROP VIEW IF EXISTS poll_results'
    drop_table :polls, if_exists: true
    drop_table :survey_answers, if_exists: true
    drop_table :survey_attempts, if_exists: true
    drop_table :survey_options, if_exists: true
    drop_table :survey_questions, if_exists: true
    drop_table :survey_surveys, if_exists: true
    execute 'DROP EXTENSION IF EXISTS tablefunc'
  end

  def down
    raise ActiveRecord::IrreversibleMigration
  end
end
