var url; // Should be initialize in Schedule.initialize
var schedule_id; // Should be initialize in Schedule.initialize

function showError(error){
  // Delete other error messages before showing the new one
  $('.unobtrusive-flash-container').empty();
  UnobtrusiveFlash.showFlashMessage(error, {type: 'error'});
}

var Schedule = {
  initialize: function(url_param, schedule_id_param) {
    url = url_param;
    schedule_id = schedule_id_param;
  },
  remove: function(element) {
    var e =  $("#" + element);
    var event_schedule_id = e.attr("event_schedule_id");
    if(!!event_schedule_id){
      var my_url = url + '/' + event_schedule_id;
      var success_callback = function(data) {
        if (data.event_state === 'confirmed') {
          e.attr("event_schedule_id", null);
          e.appendTo($(".unscheduled-events"));
          e.find(".schedule-event-delete-button").hide();
        } else {
          // cancelled events should not be returned to the candidates list
          e.remove()
        }
      }
      var error_callback = function(data) {
        console.log(data);
        showError($.parseJSON(data.responseText).errors);
      }
      $.ajax({
        url: my_url,
        type: 'DELETE',
        success: success_callback,
        error: error_callback,
        dataType : 'json'
      });
    }
    else{
      showError("The event couldn't be unscheduled");
    }
  },
  add: function (previous_parent, new_parent, event) {
    event.appendTo(new_parent);
    var event_schedule_id = event.attr("event_schedule_id");
    var my_url = url;
    var type = 'POST';
    var params = { event_schedule: {
      room_id: new_parent.attr("room_id"),
      start_time: new_parent.attr('data-slot-datetime')
    }};
    if(!!event_schedule_id){
      type = 'PUT';
      my_url += ('/' + event_schedule_id);
    }
    else{
      params['event_schedule']['event_id'] = event.attr("event_id");
      params['event_schedule']['schedule_id'] = schedule_id;
    }
    var success_callback = function(data) {
      console.log(data);
      event.attr("event_schedule_id", data.event_schedule_id);
      event.find(".schedule-event-delete-button").show();
      }
    var error_callback = function(data) {
      console.log(data);
      showError($.parseJSON(data.responseText).errors);
      event.appendTo(previous_parent);
    }
    $.ajax({
      url: my_url,
      type: type,
      data: params,
      success: success_callback,
      error: error_callback,
      dataType : 'json'
    });
  }
};

// The slot of a room column nearest to the dragged event's top edge (slots share one height).
function slotAt(column, top) {
  var slots = column.find('.schedule-room-slot');
  if (!slots.length) return null;
  var first = slots.first();
  var index = Math.round((top - first.offset().top) / first.outerHeight());
  return (index >= 0 && index < slots.length) ? slots.eq(index) : null;
}

// The room column under the pointer on the visible day.
function columnAt(x) {
  return $('.tab-pane.active .room-col').filter(function() {
    var left = $(this).offset().left;
    return x >= left && x < left + $(this).outerWidth();
  }).first();
}

var highlightedSlot = null;
function highlightSlot(slot) {
  if (highlightedSlot) highlightedSlot.css("background-color", "#ffffff");
  highlightedSlot = slot;
  if (slot) slot.css("background-color", "#009ED8");
}

$(document).ready( function() {
  // set events as draggable
  $('.schedule-event').draggable({
    drag: function(event, ui) {
      // where the event is about to be drawn: current top plus this step's (snapped) shift
      var top = ui.helper.offset().top + ui.position.top - (parseFloat(ui.helper.css('top')) || 0);
      highlightSlot(slotAt(columnAt(event.pageX), top));
    },
    snap: '.schedule-room-slot',
    revertDuration: 200,
    revert: function (event, ui) {
        console.log(event.attr);
        return !event;
    },
    stop: function(event, ui) {
        this._originalPosition = this._originalPosition || ui.originalPosition;
        ui.helper.animate( this._originalPosition );
    },
    opacity: 0.7,
    snapMode: "inner",
    zIndex: 2
  });

  // set room cells as droppable
  $('.schedule-room-slot').droppable({
    accept: '.schedule-event',
    tolerance: "pointer",
    drop: function(event, ui) {
        highlightSlot(null);
        // the start slot follows the event's top edge, not the pointer
        var slot = slotAt($(this).closest('.room-col'), $(ui.draggable).offset().top);
        if (!slot) return;
        $(ui.draggable).css("left", 0);
        $(ui.draggable).css("top", 0);
        Schedule.add($(ui.draggable).parent(), slot, $(ui.draggable));
    }
  });
  $(document).on('dragstop', '.schedule-event', function() { highlightSlot(null); });
});
