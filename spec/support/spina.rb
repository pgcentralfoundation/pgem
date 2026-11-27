# The site root is the Spina homepage, which needs an account (and the
# pages it bootstraps) to render.
RSpec.configure do |config|
  config.before(:each, type: :feature) do
    Spina::Account.first || Spina::Account.create!(name: 'OSEM', theme: 'spina')
  end
end
