class Sponsor < ActiveRecord::Base
  rolify

  has_many :sponsorships
  has_many :sponsorship_events
  has_many :campaigns

  mount_uploader :picture, PictureUploader, mount_on: :logo_file_name

  validates_presence_of :name, :website_url
  validates :short_name, presence: true, allow_blank: false
  validates :short_name, uniqueness: true, allow_blank: false

  def upcoming_sponsorships
    self.sponsorships.joins(:conference).where("DATE(conferences.end_date) >= ?", Date.today).order("conferences.end_date")
  end
end
