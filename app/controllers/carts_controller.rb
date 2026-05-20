class CartsController < ApplicationController
  before_action :initialize_cart

  # GET /cart
  def show
    @items = formatted_cart_items
    @total = cart_total_price

    respond_to do |format|
      format.html
      format.json { render json: { items: @items, total_price: @total } }
    end
  end

  # POST /cart/add
  def add
    product_id = params[:product_id].to_s
    quantity = params[:quantity].to_i > 0 ? params[:quantity].to_i : 1

    session[:cart][product_id] ||= 0
    session[:cart][product_id] += quantity

    respond_to do |format|
      format.html { redirect_back fallback_location: cart_path, notice: "Added to cart!" }
      format.json { render json: { items: formatted_cart_items, total_price: cart_total_price } }
    end
  end

  # POST /cart/remove
  def remove
    product_id = params[:product_id].to_s
    session[:cart].delete(product_id)

    respond_to do |format|
      format.html { redirect_to cart_path }
      format.json { render json: { items: formatted_cart_items, total_price: cart_total_price } }
    end
  end

  private

  def initialize_cart
    session[:cart] ||= {}
  end

  def formatted_cart_items
    products = Product.where(id: session[:cart].keys)
    products.map do |product|
      quantity = session[:cart][product.id.to_s]
      {
        id: product.id,
        name: product.name,
        price: product.price.to_f,
        quantity: quantity,
        image: product.images&.first
      }
    end
  end

  def cart_total_price
    formatted_cart_items.sum { |item| item[:price] * item[:quantity] }
  end
end
