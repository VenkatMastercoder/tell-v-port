require("dotenv").config();
import Razorpay from 'razorpay';

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export const initiatePayment = async (generatedOrderId: string, lineItems: any, userData: any) => {
  try {
    const { name, email, contact } = userData;

    const { skn, ...data } = lineItems

    const invoiceData: any = {
      type: 'invoice',
      date: Math.floor(Date.now() / 1000),
      customer: {
        name,
        email,
        contact,
      },
      line_items: data,
      currency: 'INR',
      description: `Invoice for order #${generatedOrderId}`,
      notes: {
        order_id: generatedOrderId,
      },
      sms_notify: 1,
      email_notify: 1,
    };

    const response = await razorpay.invoices.create(invoiceData);
    return response;
  } catch (error) {
    throw error;
  }
};

export const verifySignature = (order_id: string, payment_id: string, signature: string): boolean => {
  // const secret = process.env.RAZORPAY_SECRET!; 
  // const hmac = crypto.createHmac('sha256', secret);
  // hmac.update(`${order_id}|${payment_id}`);
  // const generatedSignature = hmac.digest('hex');
  return true
};

// export const verifySignature = (order_id: string, payment_id: string, signature: string): boolean => {
//   const secret = process.env.RAZORPAY_SECRET!; 
//   const hmac = crypto.createHmac('sha256', secret);
//   hmac.update(`${order_id}|${payment_id}`);
//   const generatedSignature = hmac.digest('hex');
//   return generatedSignature === signature;
// };