class Sponsorship < ActiveRecord::Base
  belongs_to :sponsorship_level
  belongs_to :conference
  belongs_to :sponsor

  has_paper_trail ignore: [:updated_at], meta: { conference_id: :conference_id }

  delegate :name, to: :sponsor
  delegate :description, to: :sponsor
  delegate :website_url, to: :sponsor
  delegate :logo_file_name, to: :sponsor
  delegate :picture, to: :sponsor
  delegate :title, to: :sponsorship_level

  validates :sponsor, uniqueness: {scope: :conference}

  def self.create_sponsorship(sponsorship)
    conference = Conference.find(sponsorship.conference_id)
    sponsor = Sponsor.find(sponsorship.sponsor_id)

    ActiveRecord::Base.transaction do
      lpcs = SponsorshipLevelsBenefit.level_promo_codes(sponsorship)
      lpcs.each do |lpc|
        code = conference.codes.new
        code.conference = conference
        code.sponsor = sponsor
        code.code_type_id = lpc.code_type_id

        if lpc.discount.nil?
          code.discount = 0
        else
          code.discount = lpc.discount
        end

        unless lpc.max_uses.nil?
          code.max_uses = lpc.max_uses
        end

        if lpc.code_type_id == 2
          code.name = "SPONSOR_" + conference.short_title.upcase + "_" + sponsor.short_name.upcase
        else
          code.name = conference.short_title.upcase + "_" + sponsor.short_name.upcase
        end

        code.save!
        ConferencesCode.create :conference => conference, :code => code
      end
      sponsorship.save
    end
  end
end
