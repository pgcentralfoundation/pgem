require 'spec_helper'

feature Registration do
  let!(:conference) { create(:conference, registration_period: create(:registration_period, start_date: 3.days.ago)) }
  let!(:ticket) { create(:ticket, conference: conference) }
  let!(:participant) { create(:user) }

  before(:each) do
    sign_in participant
  end

  after(:each) do
    sign_out
  end

  scenario 'registered participant sees the registration', feature: true, js: true do
    create(:registration, user: participant, conference: conference)

    visit conference_conference_registration_path(conference.short_title)

    expect(current_path).to eq(conference_conference_registration_path(conference.short_title))
    expect(page).to have_content("Registration for #{conference.title}")
  end

  scenario 'unregistered participant is sent to the tickets page', feature: true, js: true do
    visit conference_conference_registration_path(conference.short_title)

    expect(current_path).to eq(conference_tickets_path(conference.short_title))
    expect(flash).to eq("Can't find a registration for #{conference.title} for you. Please register.")
  end

  scenario 'participant with a ticket purchase gets registered', feature: true, js: true do
    create(:ticket_purchase, user: participant, conference: conference, ticket: ticket, paid: true)

    visit conference_conference_registration_path(conference.short_title)

    expect(conference.user_registered?(participant)).to be true
  end
end
