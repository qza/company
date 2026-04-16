// worker.js — Cloudflare Worker
// Ko-fi webhook → Printify order fulfillment
// Deploy: cd fulfillment && npx wrangler deploy
// Logs:   cd fulfillment && npx wrangler tail

import { products } from './productMap.js'

export default {
  async fetch(request, env) {

    // health check
    if (request.method === 'GET') {
      return new Response('zeebrojungle fulfillment ok', { status: 200 })
    }

    if (request.method !== 'POST') {
      return new Response('Method Not Allowed', { status: 405 })
    }

    // Ko-fi sends application/x-www-form-urlencoded with a 'data' field
    let data
    try {
      const formData = await request.formData()
      const raw = formData.get('data')
      if (!raw) throw new Error('No data field')
      data = JSON.parse(raw)
    } catch (e) {
      console.error('Failed to parse Ko-fi payload:', e.message)
      return new Response('Bad Request', { status: 400 })
    }

    // verify it's really from Ko-fi
    if (data.verification_token !== env.KOFI_VERIFICATION_TOKEN) {
      console.error('Invalid verification token')
      return new Response('Unauthorized', { status: 401 })
    }

    // only process shop orders — tips and memberships return 200 silently
    if (data.type !== 'Shop Order') {
      console.log('Ignoring non-shop event:', data.type)
      return new Response('OK', { status: 200 })
    }

    console.log('New shop order from:', data.from_name, '| transaction:', data.kofi_transaction_id)

    // map Ko-fi line items to Printify line items
    const lineItems = []
    const unknownProducts = []

    for (const item of (data.shop_items || [])) {
      // Ko-fi may use product_name or direct_link_code depending on setup
      const productName = item.product_name || item.direct_link_code
      const product = products[productName]

      if (!product || !product.blueprintId) {
        unknownProducts.push(productName)
        console.error('Unknown or unconfigured product:', productName)
        continue
      }

      const size = item.variation_name || 'M'
      const variantId = product.variants[size] || product.variants['M']

      if (!variantId) {
        console.error('Missing variant for size:', size, 'product:', productName)
        continue
      }

      lineItems.push({
        blueprint_id:      parseInt(product.blueprintId),
        print_provider_id: parseInt(product.printProviderId),
        variant_id:        parseInt(variantId),
        quantity:          parseInt(item.quantity) || 1
      })
    }

    // if nothing mapped, log it but still return 200 so Ko-fi doesn't retry
    if (lineItems.length === 0) {
      console.error('No valid line items. Unknown products:', unknownProducts.join(', '))
      return new Response('OK', { status: 200 })
    }

    // shipping address from Ko-fi
    const shipping = data.shipping || {}
    const nameParts = (data.from_name || '').split(' ')

    const addressTo = {
      first_name: shipping.first_name  || nameParts[0] || 'Customer',
      last_name:  shipping.last_name   || nameParts.slice(1).join(' ') || '',
      email:      data.email           || '',
      phone:      shipping.telephone   || '',
      address1:   shipping.street_address || '',
      city:       shipping.city           || '',
      zip:        shipping.postal_code    || '',
      country:    shipping.country        || 'RS'
    }

    // create order in Printify
    let printifyResult
    try {
      const resp = await fetch(
        `https://api.printify.com/v1/shops/${env.PRINTIFY_SHOP_ID}/orders.json`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${env.PRINTIFY_API_TOKEN}`,
            'Content-Type':  'application/json',
            'User-Agent':    'zeebrojungle-fulfillment/1.0'
          },
          body: JSON.stringify({
            external_id:                data.kofi_transaction_id,
            label:                      `Ko-fi · ${data.from_name}`,
            line_items:                 lineItems,
            shipping_method:            1,
            send_shipping_notification: true,
            address_to:                 addressTo
          })
        }
      )

      printifyResult = await resp.json()

      if (!resp.ok) {
        console.error('Printify API error:', resp.status, JSON.stringify(printifyResult))
        // return 500 here so you can investigate — Ko-fi won't retry shop orders
        return new Response('Upstream error', { status: 500 })
      }

    } catch (e) {
      console.error('Printify fetch failed:', e.message)
      return new Response('Upstream error', { status: 500 })
    }

    console.log('Printify order created:', printifyResult.id, 'for', data.from_name)
    return new Response('OK', { status: 200 })
  }
}
