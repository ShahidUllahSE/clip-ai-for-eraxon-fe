import { apiFetch } from './client'

export type PaidPlanId = 'basic' | 'standard' | 'pro'

export type CheckoutResult = { url: string } | { changed: true }

/**
 * Every plan goes through Stripe. A new subscriber gets a Checkout URL to visit;
 * an existing subscriber's plan is changed in place (`changed`).
 */
export const billingApi = {
  checkout(planId: PaidPlanId): Promise<CheckoutResult> {
    return apiFetch<CheckoutResult>('/billing/checkout', {
      method: 'POST',
      body: JSON.stringify({ planId }),
    })
  },
}
