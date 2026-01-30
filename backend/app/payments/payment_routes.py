from fastapi import APIRouter, HTTPException, Body, Request
from app.payments.payment_service import create_payment_intent, confirm_payment_intent, retrieve_payment_intent
import os
import stripe

router = APIRouter(prefix="/payments", tags=["payments"])

@router.post("/create-payment-intent")
async def create_payment(
    amount: int = Body(..., description="Amount in cents"),
    currency: str = Body(default="usd", description="Currency code"),
    metadata: dict = Body(default=None, description="Additional metadata")
):
    """
    Create a new PaymentIntent for a payment
    """
    return await create_payment_intent(amount, currency, metadata)

@router.post("/confirm-payment-intent")
async def confirm_payment(
    payment_intent_id: str = Body(..., description="PaymentIntent ID"),
    payment_method_id: str = Body(default=None, description="Payment Method ID")
):
    """
    Confirm a PaymentIntent
    """
    return await confirm_payment_intent(payment_intent_id, payment_method_id)

@router.get("/payment-intent/{payment_intent_id}")
async def get_payment_intent(payment_intent_id: str):
    """
    Retrieve a PaymentIntent by ID
    """
    return await retrieve_payment_intent(payment_intent_id)

@router.post("/webhook")
async def stripe_webhook(request: Request):
    webhook_secret = os.getenv("STRIPE_WEBHOOK_SECRET")
    if not webhook_secret:
        raise HTTPException(status_code=500, detail="Webhook secret not configured")

    payload = await request.body()
    sig_header = request.headers.get("stripe-signature")
    try:
        event = stripe.Webhook.construct_event(
            payload=payload, sig_header=sig_header, secret=webhook_secret
        )
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid payload")
    except stripe.error.SignatureVerificationError:
        raise HTTPException(status_code=400, detail="Invalid signature")

    # Example handling: payment_intent.succeeded
    if event["type"] == "payment_intent.succeeded":
        intent = event["data"]["object"]
        # TODO: update order status using intent.id
        pass

    return {"received": True}
