export interface Product {
  productId: string
  name: string
  description: string
  price: number
}

/** The catalog. What is in stock and what a price has become is in the events */
export const PRODUCTS: Product[] = [
  { productId: 'webcam-hd', name: 'Webcam HD', description: '1080p, with a microphone', price: 59.99 },
  { productId: 'wireless-headphones', name: 'Wireless Headphones', description: 'They keep the noise out', price: 89.99 },
  { productId: 'mechanical-keyboard', name: 'Mechanical Keyboard', description: 'You hear every key', price: 79.99 },
  { productId: 'wireless-mouse', name: 'Wireless Mouse', description: 'Fits the hand', price: 29.99 },
  { productId: 'usb-c-hub', name: 'USB-C Hub', description: 'HDMI and USB 3.0', price: 49.99 },
  { productId: 'monitor-stand', name: 'Monitor Stand', description: 'Hides the cables', price: 39.99 },
]

export const productName = (productId: string) => PRODUCTS.find(p => p.productId === productId)?.name ?? productId
export const money = (amount: number) => `$${amount.toFixed(2)}`
