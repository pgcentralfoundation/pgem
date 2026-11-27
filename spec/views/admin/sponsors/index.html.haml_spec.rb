require 'spec_helper'

describe 'admin/sponsors/index' do
  it 'renders sponsors' do
    sponsor = create(:sponsor)
    assign :sponsors, Sponsor.all
    render
    expect(rendered).to include(CGI.escapeHTML(sponsor.name))
    expect(rendered).to include(sponsor.website_url)
    expect(rendered).to include(CGI.escapeHTML(truncate(sponsor.description)))
  end
end
