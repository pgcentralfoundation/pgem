// Date pickers on Tempus Dominus, ported from bootstrap3-datetimepicker.
// Same ids/classes, same limits, same change handlers; only the picker API differs.
//   old option             -> Tempus Dominus
//   format 'YYYY-MM-DD'    -> localization.format 'yyyy-MM-dd'
//   sideBySide             -> display.sideBySide (+ clock component for date-times)
//   minuteStepping         -> stepping
//   showClear              -> display.buttons.clear
//   minDate/maxDate        -> restrictions.minDate/maxDate (Date objects)
//   'dp.change'            -> 'change.td' (e.detail.date)
//   .data('DateTimePicker').minDate(d) -> setMinDate(sel, d)
//   ignoreReadonly         -> not needed, the picker opens on read-only inputs
// get current_date
var today = new Date().toISOString().slice(0, 10);

(function () {
	if (!window.tempusDominus) return;

	// Defaults for every picker: Font Awesome 4 icons, light theme, opens on focus, keyboard navigation.
	var defaults = tempusDominus.DefaultOptions;
	defaults.display.icons = {
		time: 'fa fa-clock-o', date: 'fa fa-calendar', up: 'fa fa-arrow-up', down: 'fa fa-arrow-down',
		previous: 'fa fa-chevron-left', next: 'fa fa-chevron-right', today: 'fa fa-calendar-check-o',
		clear: 'fa fa-trash', close: 'fa fa-times'
	};
	defaults.display.theme = 'light';
	defaults.display.keyboardNavigation = true;
	defaults.allowInputToggle = true;
	defaults.display.buttons = { today: false, clear: false, close: false };
	defaults.localization.locale = 'en-US';
	defaults.localization.hourCycle = 'h23';

	var DATE = { localization: { format: 'yyyy-MM-dd' }, display: { components: { clock: false } } };
	var DATETIME = { localization: { format: 'yyyy-MM-dd HH:mm' }, display: { sideBySide: true, components: { clock: true } } };

	// 'YYYY-MM-DD' / 'YYYY-MM-DD HH:mm' string -> Date (undefined when empty)
	function toDate(value) {
		if (!value) return undefined;
		if (value instanceof Date) return value;
		return /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(value + 'T00:00:00') : new Date(String(value).replace(' ', 'T'));
	}

	// Create a picker on every element matching selector.
	function picker(selector, base, options) {
		$(selector).each(function () {
			if (this.tempusDominus) return;
			var opts = $.extend(true, {}, base, options);
			if (opts.restrictions) {
				opts.restrictions.minDate = toDate(opts.restrictions.minDate);
				opts.restrictions.maxDate = toDate(opts.restrictions.maxDate);
			}
			if (opts.defaultDate) opts.defaultDate = toDate(opts.defaultDate);
			this.tdUseCurrent = opts.useCurrent !== false; // the old plugin defaulted to true
			this.tempusDominus = new tempusDominus.TempusDominus(this, opts);
			keyboardSupport(this, this.tempusDominus);
		});
	}

	// Arrow Down / Enter / Space move from the input into the calendar (arrows, PageUp/Down,
	// Enter to pick, Esc back to the input); Esc closes; tabbing to another field closes it.
	function keyboardSupport(input, td) {
		input.addEventListener('keydown', function (e) {
			if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
				e.preventDefault();
				td.show();
				var day = td.display.findViewDateElement();
				if (day) { td.display._keyboardActive = true; day.focus(); }
			} else if (e.key === 'Escape') {
				td.hide();
			}
		});
		input.addEventListener('blur', function () {
			setTimeout(function () {
				var active = document.activeElement;
				var widget = td.display.widget;
				if (active && active !== document.body && active !== input && !(widget && widget.contains(active)))
					td.hide();
			}, 0);
		});
	}

	// Run handler(date) when the date of the matching pickers changes (old 'dp.change'); date is a Date or undefined.
	function onChange(selector, handler) {
		$(selector).each(function () {
			this.addEventListener('change.td', function (e) {
				var date = e.detail && e.detail.date;
				handler(date ? new Date(date) : undefined);
			});
		});
	}

	// Old .data('DateTimePicker').minDate(d) / maxDate(d): change the limit; with useCurrent a
	// date outside the new limit is moved onto it.
	function setLimit(selector, key, value) {
		$(selector).each(function () {
			if (!this.tempusDominus) return;
			var limit = toDate(value);
			var restrictions = {};
			restrictions[key] = limit;
			this.tempusDominus.updateOptions({ restrictions: restrictions }, false);
			var current = this.tempusDominus.dates.lastPicked;
			if (this.tdUseCurrent && limit && current &&
				((key === 'minDate' && current < limit) || (key === 'maxDate' && current > limit))) {
				this.tempusDominus.dates.setValue(tempusDominus.DateTime.convert(limit));
			}
		});
	}
	function setMinDate(selector, value) { setLimit(selector, 'minDate', value); }
	function setMaxDate(selector, value) { setLimit(selector, 'maxDate', value); }

	$(function() {
		picker("input[id^='datetimepicker']", DATETIME, {
			useCurrent: false
		});

		picker("#registration-arrival-datepicker", DATETIME, {
			useCurrent: false,
			stepping: 15,
			// current_date <= arrival_date <= end_date
			restrictions: { maxDate: $("#registration-arrival-datepicker").attr('end_date'), minDate: today },
			defaultDate: $("#registration-arrival-datepicker").attr('start_date')
		});

		picker("#registration-departure-datepicker", DATETIME, {
			useCurrent: false,
			stepping: 15,
			// departure_date > start_date
			restrictions: { minDate: $("#registration-arrival-datepicker").attr('start_date') },
			defaultDate: $("#registration-arrival-datepicker").attr('end_date')
		});

		onChange("#registration-arrival-datepicker", function(date) {
			// departure_date > start_date,arrival_date
			if ((new Date(date).getTime()) > (new Date($("#registration-arrival-datepicker").attr('start_date')).getTime())) {
				setMinDate('#registration-departure-datepicker', date);
			} else {
				setMinDate('#registration-departure-datepicker', $("#registration-arrival-datepicker").attr('start_date'));
			}
		});

		// departure_date >= arrival_date
		onChange("#registration-departure-datepicker", function(date) {
			setMaxDate('#registration-arrival-datepicker', date);
		});

		picker("#benefit-duedate-datepicker", DATE, {
			useCurrent: false
		});

		picker("#conference-start-datepicker", DATE, {
			useCurrent: false,
			// conference-start-day >= Current_date
			restrictions: { minDate: $("#conference-start-datepicker").val() ? $("#conference-start-datepicker").val() : today }
		});

		picker("#conference-end-datepicker", DATE, {
			useCurrent: false,
			// keep in sync with #conference-start-datepicker's own minDate floor above, so the
			// widget can't offer an end date earlier than that floor in the first place
			restrictions: { minDate: $("#conference-start-datepicker").val() ? $("#conference-start-datepicker").val() : today }
		});

		picker("#voting-start-datepicker", DATE, {
			useCurrent: false,
			// voting-start-day >= Current_date
			restrictions: { minDate: $("#voting-start-datepicker").val() ? $("#voting-start-datepicker").val() : today }
		});

		picker("#voting-end-datepicker", DATE, {
			useCurrent: false,
			// keep in sync with #voting-start-datepicker's own minDate floor above, so the
			// widget can't offer an end date earlier than that floor in the first place
			restrictions: { minDate: $("#voting-start-datepicker").val() ? $("#voting-start-datepicker").val() : today }
		});

		picker("#campaign-start-datepicker", DATE, {
			useCurrent: false
		});

		//   end_date_conference >= registration-period-Start_date >= Current_date
		//   registration-period-Start_date <= registration-period-End_date <= End_date (of conference)
		picker("#registration-period-start-datepicker", DATE, {
			useCurrent: false,
			restrictions: {
				minDate: $("#registration-period-start-datepicker").val() ? $("#registration-period-start-datepicker").val() : today,
				maxDate: $("#registration-period-start-datepicker").attr('end_date')
			}
		});

		picker("#registration-period-end-datepicker", DATE, {
			useCurrent: false,
			// end date >= start date, not its own current value (see comment above)
			restrictions: {
				minDate: $("#registration-period-start-datepicker").val() ? $("#registration-period-start-datepicker").val() : today,
				maxDate: $("#registration-period-start-datepicker").attr('end_date')
			}
		});

		picker("#speaker-registration-deadline-datepicker", DATE, {
			useCurrent: false,
			restrictions: {
				minDate: $("#speaker-registration-deadline-datepicker").val() ? $("#speaker-registration-deadline-datepicker").val() : today,
				maxDate: $("#registration-period-start-datepicker").attr('end_date')
			},
			display: { buttons: { clear: true } }
		});

		picker("#cfp-notification-deadline-datepicker", DATE, {
			useCurrent: false,
			restrictions: {
				minDate: today,
				maxDate: $("#cfp-notification-deadline-datepicker").attr('end_date')
			},
			display: { buttons: { clear: true } }
		});

		picker("#registration-period-early-bird-datepicker", DATE, {
			useCurrent: false,
			restrictions: {
				minDate: $("#registration-period-early-bird-datepicker").val() ? $("#registration-period-early-bird-datepicker").val() : today,
				maxDate: $("#registration-period-start-datepicker").attr('end_date')
			}
		});

		onChange("#conference-start-datepicker", function(date) {
			setMinDate('#conference-end-datepicker', date);
		});
		onChange("#conference-end-datepicker", function(date) {
			setMaxDate('#conference-start-datepicker', date);
		});

		onChange("#voting-start-datepicker", function(date) {
			setMinDate('#voting-end-datepicker', date);
		});
		onChange("#voting-end-datepicker", function(date) {
			setMaxDate('#voting-start-datepicker', date);
		});

		onChange("#registration-period-start-datepicker", function(date) {
			setMinDate('#registration-period-end-datepicker', date);
		});
		onChange("#registration-period-end-datepicker", function(date) {
			setMaxDate('#registration-period-start-datepicker', date);
		});

		picker(".target-due-date-datepicker", DATE);


		picker(".ticket-start-date-datepicker", DATE);

		picker(".ticket-end-date-datepicker", DATE);

		onChange(".ticket-start-date-datepicker", function(date) {
			setMinDate('.ticket-end-date-datepicker', date);
		});
		onChange(".ticket-end-date-datepicker", function(date) {
			setMaxDate('.ticket-start-date-datepicker', date);
		});

		//   FIXME: add start-before-end validations
		picker(".room-start-date-datepicker", DATE);

		picker(".room-end-date-datepicker", DATE);
		onChange(".room-start-date-datepicker", function(date) {
			setMinDate('.room-end-date-datepicker', date);
		});
		onChange(".room-end-date-datepicker", function(date) {
			setMaxDate('.room-start-date-datepicker', date);
		});

		picker("#report-start-datepicker", DATE, {
			useCurrent: false,
			restrictions: { maxDate: today }
		});

		picker("#report-end-datepicker", DATE, {
			useCurrent: false,
			restrictions: { maxDate: today }
		});

		/* Appends the datepicker to new injected nested target fields. */
		$('a:contains("Add target")').click(function() {
			setTimeout(function() {
					picker('.target-due-date-datepicker', DATE);
				},
				5)
		});
	});
})();
