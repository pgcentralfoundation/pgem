module Refinery
  module TeamMembers
    class TeamMember < ActiveRecord::Base
      self.table_name = 'refinery_team_members'
    end
  end
end
