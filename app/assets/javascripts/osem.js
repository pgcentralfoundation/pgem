// App-level behaviour for Bootstrap 5 screens (port from osem.js as screens migrate).

// Admin sidebar: "Show More/Less" reveals archived conferences without closing the dropdown.
$(function () {
  $('#expand_archive').on('click', function (event) {
    event.preventDefault()
    event.stopPropagation()
    $('.hidable').toggleClass('d-none')
    $('#archive_label').text(function (_, text) { return text.includes('Show More') ? 'Show Less' : 'Show More' })
  })
})

// Campaign index: "Copy link" shows the campaign URL in a prompt to copy.
$(function () {
  $('.copyLink').on('click', function () {
    window.prompt('Copy to clipboard: Ctrl+C, Enter', $(this).data('url'))
  })
})

// Switch checkboxes (.form-switch > input.js-switch) call the checkbox's url + state
// with its method and run the script response.
$(document).on('change', 'input.js-switch', function () {
  var $switch = $(this)
  $.ajax({ url: $switch.attr('url') + this.checked, type: $switch.attr('method'), dataType: 'script' })
})

// Schedule editor: the "Selected schedule" switch sends the schedule id when on, an empty id when off.
$(document).on('change', 'input.switch-checkbox-schedule', function () {
  var url = $(this).attr('url') + (this.checked ? $(this).attr('value') : '')
  $.ajax({ url: url, type: $(this).attr('method'), dataType: 'json',
           error: function (data) { showError($.parseJSON(data.responseText).errors) } })
})

// Schedule editor: the URL hash follows the selected day tab, so reload and back/forward keep it.
$(function () {
  var $tabs = $('.schedule-day-tabs')
  if (!$tabs.length) return
  var show = function () {
    var $link = $tabs.find('a[href="' + location.hash + '"]')
    bootstrap.Tab.getOrCreateInstance(($link.length ? $link : $tabs.find('a').first())[0]).show()
  }
  $tabs.on('click', 'a[data-bs-toggle="tab"]', function () { history.pushState(null, null, $(this).attr('href')) })
  window.addEventListener('popstate', show)
  if (location.hash) show()
})

// Links outside a tab list (.js-show-tab) open the tab whose tab-list link has the same href.
$(document).on('click', '.js-show-tab', function (event) {
  var $tab = $('[data-bs-toggle="tab"][href="' + $(this).attr('href') + '"]').first()
  if (!$tab.length) return
  event.preventDefault()
  bootstrap.Tab.getOrCreateInstance($tab[0]).show()
})

// Bootstrap popovers (data-bs-toggle="popover"), content may be HTML.
$(function () {
  $('[data-bs-toggle="popover"]').each(function () { bootstrap.Popover.getOrCreateInstance(this, { html: true }) })
})

// Bootstrap tooltips for elements marked with data-bs-toggle="tooltip".
$(function () {
  $('[data-bs-toggle="tooltip"]').each(function () { bootstrap.Tooltip.getOrCreateInstance(this) })
})

// Flash messages sent with ajax responses (unobtrusive_flash) rendered as BS5 alerts.
$(window).on('rails:flash', function (_event, params) {
  var types = { notice: 'info', alert: 'warning', error: 'danger' }
  var $alert = $('<div class="alert alert-dismissible fade show" role="alert"></div>')
    .addClass('alert-' + (types[params.type] || params.type))
    .append($('<span></span>').text(params.message))
    .append('<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>')
  $('.unobtrusive-flash-container').first().prepend($alert)
})

// Revision history: the "View Changes" button label follows its collapsed changeset.
$(document).on('show.bs.collapse hide.bs.collapse', '.changeset', function (event) {
  $('.show-changeset[data-bs-target="#' + this.id + '"]').text(event.type === 'show' ? 'Hide Changes' : 'View Changes')
})

// Sortable, searchable, paged tables (.datatable); per-table options go in data-* attributes.
$(function () {
  $('.datatable').DataTable({
    stateSave: true,
    autoWidth: false,
    pagingType: 'full_numbers',
    lengthMenu: [[25, 50, 100, -1], [25, 50, 100, 'All']]
  })
})

// Admin users list: server-side DataTable fed by the JSON source in data-source.
$(function () {
  var $users = $('.datatable-users')
  if (!$users.length) return
  $users.DataTable({
    ajax: $users.data('source'),
    serverSide: true,
    stateSave: true,
    autoWidth: false,
    processing: true,
    pagingType: 'full_numbers',
    lengthMenu: [[25, 50, 100, 250], [25, 50, 100, 250]],
    columns: [
      { data: 'id' },
      { data: 'confirmed', searchable: false, orderable: false },
      { data: 'email' },
      { data: 'name' },
      { data: 'roles', orderable: false },
      { data: 'dt_actions', searchable: false, orderable: false, className: 'text-end' }
    ]
  })
})

// Campaign list on the conference dashboard: more / less toggle.
$(function () {
  $('.show_targets').click(function () {
    $(this).text($(this).text().trim() == 'more' ? 'less' : 'more')
    $('#' + $(this).data('name')).toggle()
  })
})

// Email settings: template help toggle, "Load Template", and required subject for enabled emails.
$(function () {
  $('.template-help').hide()
  $('.template_help_link').click(function () {
    $('#' + $(this).data('name')).toggle()
  })

  $('.load_template').on('click', function () {
    $('#' + $(this).data('subjectinputname')).val($(this).data('subjecttemplate'))
    $('#' + $(this).data('bodyinputname')).val($(this).data('bodytemplate'))
  })

  function toggleRequiredForMailSubjects($this) {
    var $subject = $('#' + $this.data('name'))
    if ($this.is(':checked')) {
      $subject.prop('required', true)
    } else {
      $subject.removeAttr('required')
    }
  }
  $('.send_on_radio').click(function () { toggleRequiredForMailSubjects($(this)) })
  $('.send_on_radio').each(function () { toggleRequiredForMailSubjects($(this)) })
})

// Commercials: preview the pasted URL, enable submit only for a valid one.
$(function () {
  $('#commercial_url').bind('paste keyup', function () {
    clearTimeout($(this).data('timeout'))

    $(this).data('timeout', setTimeout(function () {
      var url = $('#new_commercial').attr('action')
      url = url + '/render_commercial'
      $.ajax({
        method: 'GET',
        url: url,
        data: { url: $('#commercial_url').val() },
        error: function (xhr) {
          $('#commercial_submit_action').prop('disabled', true)
          $('#resource-content').hide()
          $('#resource-placeholder').show()
          $('#commercial_error').hide()
          $('#commercial_url').addClass('is-invalid')
          $('<span id="commercial_error" class="invalid-feedback">' + xhr.responseText + '</span>').insertAfter('#commercial_url')
        },
        success: function (msg) {
          $('#commercial_submit_action').prop('disabled', false)
          $('#commercial_url').removeClass('is-invalid')
          $('#commercial_error').hide()
          $('#resource-placeholder').hide()
          $('#resource-content').html(msg).show()
        }
      })
    }, 200))
  })
})

// Registrations: show a registration's pre-registration answers in a modal.
$(document).ready(function () {
  $('.question-btn').click(function () {
    var id = $(this).data('id')
    $('#question-modal-body').empty()
    $('#question-modal-body').html($('.question' + id).clone().show())
    $('#question-modal-header').text('Questions for ' + $(this).data('name'))
    $('#questions').modal('show')
  })
})

// Events table: first column (checkbox) not sortable; bulk-operation state refreshed on each draw.
$(function () {
  $('.datatable-events').DataTable({
    columnDefs: [{ orderable: false, className: 'select-checkbox', targets: 0 }],
    stateSave: true,
    autoWidth: false,
    pagingType: 'full_numbers',
    lengthMenu: [[25, 50, 100, -1], [25, 50, 100, 'All']],
    fnDrawCallback: function () { handle_change() }
  })
  // osem-event-bulkops binds only inputs whose class is exactly "event-checkbox"; ours also carry form-check-input.
  $('input.event-checkbox').on('click', handle_change)
})

// Event page comments: show/hide the comment thread and the reply forms.
$(function () {
  $('.comment-reply-link').click(function () {
    $('.comment-reply', $(this).parent()).toggle()
    return false
  })

  $('#event-comment-link').click(function () {
    $('#comments-div').toggle()
    return false
  })

  $('.comment-reply').hide()
  $('#comments-div').hide()
})

// Event/proposal form: help text per selected option, and abstract word count limits per type.
function word_count(text, divId, maxcount) {
  var r = 0
  var input = text.value.replace(/\s/g, ' ')
  var word_array = input.split(' ')
  for (var i = 0; i < word_array.length; i++) {
    if (word_array[i].length > 0) r++
  }

  $('#' + divId).text(r)
  if (r > maxcount) {
    $('#' + divId).css('color', 'red')
  } else {
    $('#' + divId).css('color', '#333')
  }
}

// Markdown fields build their editor on the first click, which drops the caret;
// put it back in the textarea once the editor is in place.
$(document).on('click', 'textarea[data-provide="markdown-editable"]', function () {
  var textarea = this
  setTimeout(function () { if (document.activeElement !== textarea) textarea.focus() }, 0)
})

// Profile form: live word count of the biography.
$(document).on('keyup', '#user_biography', function () {
  word_count(this, 'bio_length', 150)
})

$(document).ready(function () {
  $('.select-help-toggle').change(function () {
    var id = $(this).attr('id')
    $('.' + id).collapse('hide')

    $('#' + $(this).val() + '-help.' + id).collapse('show')
  })

  $('#event_event_type_id').change(function () {
    var $selected = $('#event_event_type_id option:selected')
    var max = $selected.data('max-words')
    var min = $selected.data('min-words')

    $('#abstract-maximum-word-count').text(max)
    $('#abstract-minimum-word-count').text(min)
    word_count($('#event_abstract').get(0), 'abstract-count', max)
  }).trigger('change')

  $('#event_abstract').bind('change keyup paste input', function () {
    var $selected = $('#event_event_type_id option:selected')
    var max = $selected.data('max-words')
    word_count(this, 'abstract-count', max)
  })
})

// Schedule pages keep the selected day and track in the URL hash as "day&track=id".
function url_to_params (hash) {
  var parts = hash.substring(1).split('&')
  return {
    track: parts[1] ? parts[1].split('=')[1] : '',
    day: parts[0]
  }
}

function params_to_url (day, track) {
  var trackpart = track ? '&' + 'track=' + track : ''
  return day + trackpart
}

// Splash page navbar: transparent over the banner, solid once scrolled (or while the mobile menu is open).
$(function () {
  var $nav = $('#site-nav.navbar-transparent')
  if (!$nav.length) return
  var update = function () {
    $nav.toggleClass('navbar-solid', $(window).scrollTop() > 50 || $('#navbar-main').hasClass('show'))
  }
  $(window).on('scroll load', update)
  $('#navbar-main').on('show.bs.collapse', function () { $nav.addClass('navbar-solid') })
    .on('hidden.bs.collapse', update)
  update()
})

// The mobile copies of splash navbar links (data-close-menu) close the expanded menu, as BS3's
// data-toggle="collapse" did; BS5 would cancel the link's own click, so do it here instead.
$(document).on('click', '#splash-nav a[data-close-menu]', function () {
  var menu = document.getElementById('navbar-main')
  if (menu && menu.classList.contains('show')) bootstrap.Collapse.getOrCreateInstance(menu).hide()
})
