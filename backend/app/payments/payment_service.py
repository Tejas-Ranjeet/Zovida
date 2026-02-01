import stripe
import os
from fastapi import HTTPException

STRIPE_SECRET_KEY = os.getenv('STRIPE_SECRET_KEY')
if STRIPE_SECRET_KEY:
    stripe.api_key = STRIPE_SECRET_KEY
else:
    print("⚠️ STRIPE_SECRET_KEY not found. Payment features will fail.")

async def create_payment_intent(amount: int, currency: str = 'usd', metadata: dict = None):
    """
    Create a PaymentIntent for a payment
    Amount is in cents (e.g., $10.00 = 1000)
    """
    if not STRIPE_SECRET_KEY:
        raise HTTPException(status_code=503, detail="Payment service unavailable (Missing Configuration)")
        
    try:
        payment_intent = stripe.PaymentIntent.create(
            amount=amount,
            currency=currency,
            metadata=metadata or {},
            automatic_payment_methods={
                'enabled': True,
            },
        )
        return {
            'client_secret': payment_intent.client_secret,
            'payment_intent_id': payment_intent.id,
            'amount': payment_intent.amount,
            'currency': payment_intent.currency
        }
    except stripe.error.StripeError as e:
        print(f"Stripe error: {e}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        print(f"Unexpected error: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

async def confirm_payment_intent(payment_intent_id: str, payment_method_id: str = None):
    """
    Confirm a PaymentIntent
    """
    try:
        payment_intent = stripe.PaymentIntent.confirm(
            payment_intent_id,
            payment_method=payment_method_id,
        )
        return {
            'id': payment_intent.id,
            'status': payment_intent.status,
            'amount': payment_intent.amount,
            'currency': payment_intent.currency
        }
    except stripe.error.StripeError as e:
        print(f"Stripe error: {e}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        print(f"Unexpected error: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

async def retrieve_payment_intent(payment_intent_id: str):
    """
    Retrieve a PaymentIntent
    """
    if not STRIPE_SECRET_KEY:
        raise HTTPException(status_code=503, detail="Payment service unavailable (Missing Configuration)")

    try:
        payment_intent = stripe.PaymentIntent.retrieve(payment_intent_id)
        return {
            'id': payment_intent.id,
            'status': payment_intent.status,
            'amount': payment_intent.amount,
            'currency': payment_intent.currency
        }
    except stripe.error.StripeError as e:
        print(f"Stripe error: {e}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        print(f"Unexpected error: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")
