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
