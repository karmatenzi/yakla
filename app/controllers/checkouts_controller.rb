class CheckoutsController < ApplicationController
  before_action :authenticate_user!

  def create
    cart_items = session[:cart] || {}

    if cart_items.empty?
      redirect_to cart_path, alert: "Your cart is empty."
      return
    end

    products = Product.where(id: cart_items.keys).index_by { |p| p.id.to_s }

    line_items = cart_items.filter_map do |product_id, quantity|
      product = products[product_id]
      next unless product

      {
        price_data: {
          currency: "usd",
          unit_amount: (product.price * 100).to_i,
          product_data: { name: product.name }
        },
        quantity: quantity
      }
    end

    stripe_session = Stripe::Checkout::Session.create(
      payment_method_types: ["card"],
      customer_email: current_user.email,
      line_items: line_items,
      mode: "payment",
      success_url: checkout_success_url(session_id: "{CHECKOUT_SESSION_ID}"),
      cancel_url: checkout_cancel_url
    )

    respond_to do |format|
      format.html { redirect_to stripe_session.url, allow_other_host: true }
      format.json { render json: { url: stripe_session.url } }
    end
  rescue Stripe::StripeError => e
    respond_to do |format|
      format.html { redirect_to cart_path, alert: e.message }
      format.json { render json: { error: e.message }, status: :unprocessable_entity }
    end
  end

  def success
    session[:cart] = {}
    @session_id = params[:session_id]

    if @session_id.present?
      stripe_session = Stripe::Checkout::Session.retrieve(@session_id)
      @amount_total = stripe_session.amount_total / 100.0
      @customer_email = stripe_session.customer_details&.email
    end
  rescue Stripe::StripeError
    # Session details unavailable, page still renders with current_user.email
  end

  def cancel
  end
end
