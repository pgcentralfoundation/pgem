class ConferencesController < ApplicationController
  protect_from_forgery with: :null_session
  before_action :respond_to_options
  load_and_authorize_resource find_by: :short_title
  load_resource :program, through: :conference, singleton: true, except: [:index, :redirect_to_current]

  def index
    @current = Conference.without_archived.where('end_date >= ?', Date.current).reorder(sticky: :desc, start_date: :asc)
    @recent =  Conference.without_archived.where('end_date >= ?', Date.current - 12.months).
                          where('end_date <= ?', Date.current)
    @antiquated = @conferences.without_archived - @current - @recent
  end

  def redirect_to_current
    @current = Conference.without_archived.where('end_date >= ?', Date.current).first
    if @current
      redirect_to conference_path(id: @current.short_title)
    else
      redirect_to conferences_path
    end
  end

  def show; end

  private

  def respond_to_options
    respond_to do |format|
      format.html { head :ok }
    end if request.options?
  end
end
