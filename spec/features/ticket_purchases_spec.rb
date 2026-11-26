require 'spec_helper'

feature TicketPurchase do
  let!(:conference) { create(:conference, title: 'ExampleCon', registration_period: create(:registration_period, start_date: 3.days.ago)) }
  let!(:participant) { create(:user) }

  # The checkout button runs invisible reCAPTCHA, whose callback submits the form
  def checkout
    page.execute_script("document.getElementById('purchase-form').submit()")
  end

  # Real Stripe Checkout only runs when Stripe test keys are given (as upstream OSEM does)
  def pay_with_card(number)
    find('.stripe-button-el').click
    Capybara.within_frame(find('iframe[name=stripe_checkout_app]', wait: 15)) do
      expect(page).to have_content('book your tickets')
      page.execute_script(%{ $('input#card_number').val('#{number}'); })
      page.execute_script(%{ $('input#cc-exp').val('12/34'); })
      page.execute_script(%{ $('input#cc-csc').val('123'); })
      page.execute_script(%{ $('#submitButton').click(); })
    end
  end

  before(:each) do
    PaymentMethod.create!(conference: conference, environment: Rails.env, gateway: 'stripe',
                          stripe_publishable_key: ENV.fetch('STRIPE_PUBLISHABLE_KEY', 'pk_test'),
                          stripe_secret_key: ENV.fetch('STRIPE_SECRET_KEY', 'sk_test'))
    sign_in participant
  end

  after(:each) do
    sign_out
  end

  context 'with a paid ticket' do
    let!(:ticket) { create(:ticket, conference: conference, price_cents: 1000) }

    scenario 'selects tickets and pays successfully', feature: true, js: true do
      visit conference_tickets_path(conference.short_title)
      select '2', from: "tickets__#{ticket.id}"
      checkout

      expect(page).to have_current_path(new_conference_payment_path(conference.short_title))
      expect(flash).to eq('Please pay here to get tickets.')
      purchase = TicketPurchase.find_by(user_id: participant.id, ticket_id: ticket.id)
      expect(purchase.quantity).to eq(2)
      expect(purchase.paid).to be false

      if ENV.fetch('STRIPE_PUBLISHABLE_KEY', nil)
        pay_with_card('4242424242424242')

        expect(page).to have_current_path(complete_conference_tickets_path(conference.short_title), wait: 30)
        expect(flash).to eq('Thanks! Your ticket is booked successfully.')
        expect(purchase.reload.paid).to be true
      end
    end

    scenario 'selects tickets but the payment fails', feature: true, js: true do
      visit conference_tickets_path(conference.short_title)
      select '2', from: "tickets__#{ticket.id}"
      checkout

      expect(page).to have_current_path(new_conference_payment_path(conference.short_title))
      expect(flash).to eq('Please pay here to get tickets.')

      if ENV.fetch('STRIPE_PUBLISHABLE_KEY', nil)
        pay_with_card('4000000000000341')

        expect(page).to have_current_path(conference_payments_path(conference.short_title), wait: 30)
        expect(flash).to include('Please try again with correct credentials.')
        expect(TicketPurchase.find_by(user_id: participant.id, ticket_id: ticket.id).paid).to be false
      end
    end

    scenario 'checks out without choosing a ticket', feature: true, js: true do
      visit conference_tickets_path(conference.short_title)
      checkout

      expect(page).to have_current_path(conference_tickets_path(conference.short_title))
      expect(flash).to eq('Please get at least one ticket to continue.')
      expect(TicketPurchase.count).to eq(0)
    end
  end

  context 'with a free ticket' do
    let!(:ticket) { create(:ticket, conference: conference, price_cents: 0) }

    scenario 'gets the ticket without paying', feature: true, js: true do
      visit conference_tickets_path(conference.short_title)
      select '1', from: "tickets__#{ticket.id}"
      checkout

      expect(page).to have_current_path(complete_conference_tickets_path(conference.short_title))
      expect(flash).to eq('You have free tickets for the conference.')
      expect(TicketPurchase.find_by(user_id: participant.id, ticket_id: ticket.id).paid).to be true
    end
  end
end
