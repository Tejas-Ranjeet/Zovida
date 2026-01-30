import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { X, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { Doctor } from '@/types';
import { toast } from 'sonner';
import { endpoints } from '@/lib/api';

interface PaymentModalProps {
  doctor: Doctor;
  onClose: () => void;
  onPaymentSuccess: () => void;
}

const PaymentModal = ({ doctor, onClose, onPaymentSuccess }: PaymentModalProps) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const stripe = useStripe();
  const elements = useElements();

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      // Step 1: Get the card element
      const cardElement = elements.getElement(CardElement);
      if (!cardElement) {
        throw new Error('Card element not found');
      }

      // Step 2: Create a PaymentIntent on the backend
      // Convert the consultation fee to cents (Stripe requires amount in cents)
      const amountInCents = Math.round(doctor.consultationFee * 100);
      
      const paymentIntentResponse = await fetch(endpoints.payments.createIntent, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amountInCents,
          currency: 'usd',
          metadata: {
            doctor_id: doctor.id,
            doctor_name: doctor.name,
            consultation_type: 'video_consultation',
          },
        }),
      });

      if (!paymentIntentResponse.ok) {
        const errorData = await paymentIntentResponse.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Failed to create payment intent');
      }

      const { client_secret: clientSecret } = await paymentIntentResponse.json();

      // Step 3: Confirm the payment with Stripe using the client secret
      const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement,
        },
      });

      if (stripeError) {
        throw stripeError;
      }

      if (paymentIntent.status !== 'succeeded') {
        throw new Error('Payment not completed successfully');
      }

      // Step 4: Payment successful
      setIsSuccess(true);
      
      // Redirect to consultation after a short delay
      setTimeout(() => {
        onPaymentSuccess();
        onClose();
      }, 1500);
      
    } catch (err: any) {
      console.error('Payment error:', err);
      setError(err.message || 'Payment failed. Please try again.');
      toast.error(err.message || 'Payment failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-xl">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-md mx-4"
      >
        <Card className="border-none shadow-[0_30px_60px_rgba(0,0,0,0.15)] dark:shadow-[0_30px_60px_rgba(0,0,0,0.4)] bg-white/95 dark:bg-slate-900/95 rounded-3xl overflow-hidden relative">
          {/* Close Button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="absolute top-4 right-4 z-10 h-8 w-8 rounded-full bg-white/70 dark:bg-slate-900/70 backdrop-blur-md hover:bg-white dark:hover:bg-slate-900"
          >
            <X size={16} className="text-slate-600 dark:text-slate-400" />
          </Button>

          <CardHeader className="p-6 pb-0">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-black uppercase tracking-widest">
                Secure Payment
              </div>
              <CardTitle className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                Consultation Payment
              </CardTitle>
              <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
                Pay for your consultation with Dr. {doctor.name}
              </p>
            </div>
          </CardHeader>

          <CardContent className="p-6 pt-4">
            <AnimatePresence mode="wait">
              {!isSuccess ? (
                <form onSubmit={handlePayment} className="space-y-4">
                  {/* Doctor and Price Summary */}
                  <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
                          {doctor.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                          <p className="font-black text-sm text-slate-900 dark:text-white">{doctor.name}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{doctor.specialty}</p>
                        </div>
                      </div>
                      <p className="font-black text-lg text-primary">${doctor.consultationFee}</p>
                    </div>
                    <div className="w-full h-px bg-slate-200 dark:bg-slate-700 my-2" />
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-slate-500 dark:text-slate-400">Consultation Fee</p>
                      <p className="text-xs font-bold text-slate-900 dark:text-white">${doctor.consultationFee}</p>
                    </div>
                  </div>

                  {/* Stripe Card Element */}
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-900 dark:text-white">
                      Payment Method
                    </label>
                    <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
                      <CardElement
                        options={{
                          style: {
                            base: {
                              fontSize: '16px',
                              color: '#333',
                              fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                              fontWeight: 500,
                              '::placeholder': {
                                color: '#888',
                              },
                            },
                            invalid: {
                              color: '#e53e3e',
                            },
                          },
                          hidePostalCode: true,
                        }}
                      />
                    </div>
                  </div>

                  {/* Error Message */}
                  {error && (
                    <div className="p-3 bg-red-50 dark:bg-red-500/10 rounded-xl flex items-center gap-2 border border-red-100 dark:border-red-500/20">
                      <AlertCircle size={16} className="text-red-600 dark:text-red-400" />
                      <p className="text-sm text-red-800 dark:text-red-300 font-medium">
                        {error}
                      </p>
                    </div>
                  )}

                  {/* Payment Button */}
                  <Button
                    type="submit"
                    disabled={isProcessing || !stripe || !elements}
                    className="w-full h-12 rounded-2xl bg-primary hover:bg-primary/90 text-white font-black text-sm shadow-xl shadow-primary/20 transition-all active:scale-[0.98] flex items-center justify-center gap-3 border-none"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        Processing Payment...
                      </>
                    ) : (
                      <>
                        Pay Now
                      </>
                    )}
                  </Button>

                  {/* Security Info */}
                  <div className="flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400 pt-2">
                    <CheckCircle2 size={12} className="text-green-500" />
                    <span>Secure payment processing via Stripe</span>
                  </div>
                </form>
              ) : (
                <div className="text-center space-y-6 pt-4">
                  <div className="w-20 h-20 mx-auto rounded-full bg-green-500/10 flex items-center justify-center">
                    <CheckCircle2 size={40} className="text-green-500" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-2xl font-black text-slate-900 dark:text-white">
                      Payment Successful!
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
                      Your consultation with Dr. {doctor.name} is ready to begin
                    </p>
                  </div>
                  <div className="w-full h-px bg-slate-200 dark:bg-slate-700" />
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-slate-500 dark:text-slate-400">Doctor</p>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{doctor.name}</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-slate-500 dark:text-slate-400">Amount Paid</p>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">${doctor.consultationFee}</p>
                    </div>
                  </div>
                </div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default PaymentModal;
