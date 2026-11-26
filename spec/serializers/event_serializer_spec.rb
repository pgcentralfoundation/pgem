require 'spec_helper'
describe EventSerializer, type: :serializer do
  let(:event) { create(:event, title: 'Some Talk', abstract: 'Lorem ipsum dolor sit amet') }
  let(:serializer) { EventSerializer.new(event) }
  let(:json) { JSON.parse(serializer.to_json) }

  def serialized(serializer_class, object)
    object && JSON.parse(serializer_class.new(object).to_json)
  end

  context 'event without a schedule or room' do
    it 'serializes the event with nested speakers and track' do
      expect(json).to eq(
        'guid' => event.guid,
        'title' => 'Some Talk',
        'length' => 30,
        'scheduled_date' => '',
        'language' => nil,
        'abstract' => 'Lorem ipsum dolor sit amet',
        'speakers' => event.speakers.map { |speaker| serialized(SpeakerSerializer, speaker) },
        'type' => 'Example Event Type',
        'room' => nil,
        'track' => serialized(TrackSerializer, event.track)
      )
    end
  end

  context 'event with a schedule, room and language' do
    let(:room) { create(:room) }

    before do
      event.update!(language: 'English')
      create(:event_schedule, event: event, room: room, start_time: Date.new(2014, 03, 04))
      event.reload
    end

    it 'serializes the schedule date, language and room' do
      expect(json['language']).to eq 'English'
      expect(json['scheduled_date']).to be_present
      expect(json['room']).to eq serialized(RoomSerializer, room)
      expect(json['speakers']).to eq(event.speakers.map { |speaker| serialized(SpeakerSerializer, speaker) })
    end
  end
end
