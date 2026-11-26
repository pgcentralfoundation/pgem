require 'spec_helper'

describe ConferenceRegistrationsController, type: :controller do
  let(:conference) { create(:conference) }
  let(:user) { create(:user) }

  context 'user is signed in' do
    before { sign_in(user) }

    describe 'GET #show' do
      before do
        @registration = create(:registration, conference: conference, user: user)
        @event_with_registration = create(:event, program: conference.program, require_registration: true, max_attendees: 5, state: 'confirmed')
        @event_without_registration = create(:event, program: conference.program, require_registration: true, max_attendees: 5, state: 'confirmed')
        @registration.events << @event_with_registration
      end

      context 'successful request' do
        before do
          get :show, params: { conference_id: conference.short_title }
        end

        it 'assigns variables' do
          expect(assigns(:conference)).to eq conference
          expect(assigns(:registration)).to eq @registration
        end

        it 'renders the show template' do
          expect(response).to render_template('show')
        end
      end

      context 'user has purchased a ticket' do
        before do
          @ticket = create(:ticket, conference: conference)
          @purchased_ticket = create(:ticket_purchase, conference: conference,
                                                       user: user,
                                                       ticket: @ticket)
          get :show, params: { conference_id: conference.short_title }
        end

        it 'does not assign price of purchased tickets to total_price and purchased tickets to tickets without payment' do
          expect(assigns(:total_price)).to eq Money.new(0, 'USD')
        end
      end

      context 'user has not purchased any ticket' do
        before do
          get :show, params: { conference_id: conference.short_title }
        end

        it 'assigns 0 dollars to total_price and empty array to tickets variables' do
          expect(assigns(:total_price)).to eq Money.new(0, 'USD')
          expect(assigns(:tickets)).to match_array []
        end
      end
    end
  end
end
