import { Injectable, InternalServerErrorException } from '@nestjs/common';
import Stripe from 'stripe';

@Injectable()
export class StripeService {
  private stripe: Stripe;

  constructor() {
    if (!process.env.STRIPE_SECRET_KEY) {
      throw new InternalServerErrorException('STRIPE_SECRET_KEY not set in environment');
    }
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  }

  async retrievePaymentIntent(paymentIntentId: string): Promise<Stripe.PaymentIntent> {
    try {
      return await this.stripe.paymentIntents.retrieve(paymentIntentId);
    } catch (error: any) {
      console.error('Stripe retrievePaymentIntent error:', error);
      throw new InternalServerErrorException(error.message || 'Error retrieving payment intent');
    }
  }

  async createPaymentIntent(amount: number, currency: string = 'thb'): Promise<Stripe.PaymentIntent> {
    try {
      return await this.stripe.paymentIntents.create({
        amount: Math.round(amount * 100),
        currency,
        automatic_payment_methods: { enabled: true },
      });
    } catch (error: any) {
      console.error('Stripe createPaymentIntent error:', error);
      throw new InternalServerErrorException(error.message || 'Error creating payment intent');
    }
  }
}
