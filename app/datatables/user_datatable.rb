class UserDatatable < AjaxDatatablesRails::ActiveRecord
  extend Forwardable

  def_delegators :@view, :check_box_tag, :link_to, :mail_to, :edit_admin_user_path, :admin_user_path

  def initialize(params, opts = {})
    @view = opts[:view_context]
    super
  end

  def view_columns
    @view_columns ||= {
      id: { source: "User.id", cond: :eq },
      confirmed: { source: "User.confirmed?", searchable: false},
      email: { source: "User.email", cond: :like },
      name: { source: "User.name", cond: :like },
      roles: { source: "User.get_roles", searchable: false },
      dt_actions: { source: "User.id", searchable: false, orderable: false }
    }
  end

  def data
    records.map do |record|
      {
        id: record.id,
        confirmed: confirmed_switch(record),
        email: record.email,
        name: record.name,
        roles: self.format_roles(record.get_roles),
        dt_actions: dt_actions(record)
      }
    end
  end

  def confirmed_switch(record)
    @view.content_tag(:div, class: 'form-check form-switch mb-0') do
      check_box_tag(record.id, record.id, record.confirmed?,
                    method: :patch,
                    url: "/admin/users/#{record.id}/toggle_confirmation?user[to_confirm]=",
                    class: 'form-check-input js-switch', role: 'switch',
                    disabled: !@view.can?(:toggle_confirmation, record),
                    'aria-label': "#{record.email} confirmed")
    end
  end

  def dt_actions(record)
    @view.content_tag(:div, class: 'btn-group btn-group-sm', role: 'group') do
      link_to('View', admin_user_path(record), class: 'btn btn-outline-primary') +
        link_to('Edit', edit_admin_user_path(record), class: 'btn btn-outline-primary')
    end
  end

  def get_raw_records
    User.all.includes(:roles)
  end

  def format_roles(roles)
    return 'None' if roles.blank?
    roles.map{ |x| x[0].titleize + ' (' + x[1].join(', ') + ')' }.join ', '
  end

end
