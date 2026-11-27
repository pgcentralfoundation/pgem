require 'spec_helper'

feature Sponsor do
  let!(:conference) { create(:conference) }
  let!(:organizer_role) { Role.find_by(name: 'organizer', resource: conference) }
  let!(:organizer) { create(:user, role_ids: [organizer_role.id]) }

  before(:each) do
    sign_in organizer
  end

  scenario 'adds, updates and deletes a sponsor', feature: true, js: true do
    visit admin_sponsors_path
    click_link 'Add Sponsor'

    fill_in 'sponsor_name', with: 'SUSE'
    fill_in 'sponsor_short_name', with: 'suse'
    fill_in 'sponsor_description', with: 'The original provider of the enterprise Linux distribution'
    attach_file 'Picture', "#{Rails.root}/app/assets/images/rails.png"
    fill_in 'sponsor_website_url', with: 'http://www.suse.com'
    click_button 'Create Sponsor'

    expect(flash).to eq('Sponsor successfully created.')
    within('table#sponsors') do
      expect(page).to have_content('SUSE')
      expect(page).to have_content('The original provider')
      expect(page).to have_content('http://www.suse.com')
      expect(page).to have_selector("img[src*='rails.png']")
    end

    click_link 'Edit'
    fill_in 'sponsor_website_url', with: 'https://www.suse.com'
    click_button 'Update Sponsor'
    expect(flash).to eq('Sponsor successfully updated.')
    expect(Sponsor.find_by(name: 'SUSE').website_url).to eq('https://www.suse.com')

    click_link 'Delete'
    expect(flash).to eq('Sponsor successfully deleted.')
    expect(Sponsor.count).to eq(0)
  end

  scenario 'adds a sponsor to a conference', feature: true, js: true do
    sponsor = create(:sponsor, name: 'SUSE')
    level = create(:sponsorship_level, conference: conference)

    visit admin_conference_sponsorships_path(conference.short_title)
    click_link 'Add Sponsor'
    select 'SUSE', from: 'sponsorship_sponsor_id'
    select level.title, from: 'sponsorship_sponsorship_level_id'
    click_button 'Create Sponsorship'

    expect(flash).to eq('Sponsorship successfully created.')
    within('table#sponsorships') do
      expect(page).to have_content('SUSE')
    end
    expect(conference.sponsorships.where(sponsor: sponsor, sponsorship_level: level).count).to eq(1)
  end
end
