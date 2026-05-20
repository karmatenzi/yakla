Rails.application.routes.draw do
  devise_for :users
  root "products#index"
  resources :products, only: [:index, :show]

  # Cart routes mapping
  resource :cart, only: [:show] do
    post :add, on: :member
    post :remove, on: :member
  end

  # Silently absorb Chrome DevTools metadata noise
get '/.well-known/appspecific/*', to: ->(env) { [404, {}, ['Not Found']] }
  # Checkout workflow routes mapping
  post 'checkout/create', to: 'checkouts#create', as: 'checkout_create'
  get 'checkout/success', to: 'checkouts#success', as: 'checkout_success'
  get 'checkout/cancel', to: 'checkouts#cancel', as: 'checkout_cancel'

end

