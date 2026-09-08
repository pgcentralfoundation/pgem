# frozen_string_literal: true

# Bootstrap 3 wrappers for simple_form, hand-written to match this app's actual
# CSS (bootstrap-sass 3.4.1: form-group/control-label/help-block/has-error).
# The stock `simple_form:install --bootstrap` generator targets Bootstrap 4/5
# markup (form-label, is-invalid, invalid-feedback, form-text, form-select...)
# which has no matching styles here, so that output was replaced wholesale.
SimpleForm.setup do |config|
  # No config.button_class default: `.btn` and its `.btn-*` modifier only work as a
  # pair in Bootstrap 3, so views spell out the full pair explicitly (e.g.
  # `f.button :submit, 'Save', class: 'btn btn-success'`), same as formtastic's
  # button_html: { class: 'btn btn-success' } idiom — no hidden base class to track down.

  # CSS class to add for error notification helper (`f.error_notification`).
  config.error_notification_class = 'alert alert-danger'

  # The required-field marker itself is set via I18n (config/locales/simple_form.en.yml,
  # simple_form.required.html) to match formtastic's current styling — simple_form has
  # no direct Ruby-config equivalent of Formtastic::FormBuilder.required_string.

  # Default vertical form wrapper: text/number/email/password/textarea/select.
  # maxlength/minlength/pattern/min_max/readonly are wired in as :optional — same as the
  # stock generator — so they're available to opt into per-field (`f.input :x, maxlength: true`)
  # for parity with formtastic's automatic maxlength-from-validation behavior, without forcing
  # every input through that lookup.
  config.wrappers :bootstrap, tag: 'div', class: 'form-group', error_class: 'has-error' do |b|
    b.use :html5
    b.use :placeholder
    b.optional :maxlength
    b.optional :minlength
    b.optional :pattern
    b.optional :min_max
    b.optional :readonly
    b.use :label, class: 'control-label'
    b.use :input, class: 'form-control'
    b.use :full_error, wrap_with: { tag: 'span', class: 'help-block' }
    b.use :hint, wrap_with: { tag: 'p', class: 'help-block' }
  end

  # Single checkbox/boolean input (BS3 renders these as `.checkbox > label > input`,
  # matching config.boolean_label_class in simple_form.rb). Uses the combined :label_input
  # component (not separate :input + :label) so the checkbox and its label text sit inside
  # ONE <label>, same as formtastic — separate components each render their own nested label,
  # producing two redundant <label> tags around the same checkbox.
  config.wrappers :vertical_boolean, tag: 'div', class: 'checkbox', error_class: 'has-error' do |b|
    b.use :html5
    b.use :label_input
    b.use :full_error, wrap_with: { tag: 'span', class: 'help-block' }
    b.use :hint, wrap_with: { tag: 'p', class: 'help-block' }
  end

  # File input — no `form-control` class. Formtastic never added one (bare `<input type="file">`),
  # and Bootstrap 3's `.form-control` styling doesn't do anything useful on file inputs anyway
  # (the browser renders its own native file-picker widget regardless of width/padding CSS) —
  # so the class was pure unstyled clutter versus formtastic's original output.
  config.wrappers :vertical_file, tag: 'div', class: 'form-group', error_class: 'has-error' do |b|
    b.use :html5
    b.optional :readonly
    b.use :label, class: 'control-label'
    b.use :input
    b.use :full_error, wrap_with: { tag: 'span', class: 'help-block' }
    b.use :hint, wrap_with: { tag: 'p', class: 'help-block' }
  end

  # Radio buttons / check boxes collections.
  config.wrappers :vertical_collection, tag: 'div', class: 'form-group', error_class: 'has-error' do |b|
    b.use :html5
    b.use :label, class: 'control-label'
    b.use :input
    b.use :full_error, wrap_with: { tag: 'span', class: 'help-block' }
    b.use :hint, wrap_with: { tag: 'p', class: 'help-block' }
  end

  # The default wrapper to be used by the FormBuilder.
  config.default_wrapper = :bootstrap

  # Custom wrappers for input types. This should be a hash containing an input
  # type as key and the wrapper that will be used for all inputs with specified type.
  config.wrapper_mappings = {
    boolean: :vertical_boolean,
    check_boxes: :vertical_collection,
    radio_buttons: :vertical_collection,
    file: :vertical_file
  }
end
