require 'spec_helper'

describe SponsorsHelper, type: :helper do
  let(:sponsor) { create(:sponsor) }

  def sponsorship_at(position)
    create(:sponsorship, sponsor: sponsor, sponsorship_level: create(:sponsorship_level, position: position))
  end

  describe '#get_logo' do
    it 'returns the first logo version for the first sponsorship level' do
      expect(get_logo(sponsorship_at(1))).to match %r{.*(\bfirst/#{sponsor.logo_file_name}\b)}
    end

    it 'returns the second logo version for the second sponsorship level' do
      expect(get_logo(sponsorship_at(2))).to match %r{.*(\bsecond/#{sponsor.logo_file_name}\b)}
    end

    it 'returns the others logo version for any other sponsorship level' do
      expect(get_logo(sponsorship_at(3))).to match %r{.*(\bothers/#{sponsor.logo_file_name}\b)}
    end
  end
end
