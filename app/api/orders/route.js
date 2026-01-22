import Razorpay from 'razorpay';

export async function POST(request){
    const razorpay = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
    const body = await request.json();
    const order = await razorpay.orders.create({
        amount: body.price * 100, // amount in smallest currency unit
        currency: 'INR',
        receipt: `receipt_order_${Date.now()}`,
    });
    return Response.json(order);
}