require 'spec_helper'

describe 'admin/programs/show' do

  it 'renders call for papers details' do
    conference = create(:conference)
    assign :conference, conference
    assign :program, conference.program
    render
    expect(rendered).to have_css('th', text: 'Event types:')
    expect(rendered).to have_css('td', text: 'Talks and Workshops')
    expect(rendered).to have_css('th', text: 'Tracks:')
    expect(rendered).to have_css('th', text: 'Difficulty Levels:')
    expect(rendered).to have_css('td', text: 'Easy, Medium and Hard')
    expect(rendered).to have_css('th', text: 'Languages:')
  end
end
