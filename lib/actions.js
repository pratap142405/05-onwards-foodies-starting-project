'use server';

import { revalidatePath } from "next/cache";
import { saveMeal } from "./meals";
import { saveOrder } from "./meals";
import { updatePayment } from "./meals";
import { updateOrderStatus } from "./meals";

import crypto from "crypto";

import { redirect } from "next/navigation";

   function isInvalidText(text){
    return !text || text.trim()==='';
   }


   export async function shareMeal(prevState, formData) {    
    const meal = {
        title: formData.get('title'),
        summary: formData.get('summary'),
        instructions: formData.get('instructions'),
        image: formData.get('image'),        
        creator: formData.get('name'),
        creator_email: formData.get('email'),
        price: formData.get('price'),   
    };

    if(
        isInvalidText(meal.title) ||
        isInvalidText(meal.summary) ||
        isInvalidText(meal.instructions) ||
        isInvalidText(meal.creator) ||
        isInvalidText(meal.creator_email) ||
        !meal.creator_email.includes('@') ||
        !meal.image||
        meal.image.size===0 ||
        !meal.price ||
        isNaN(meal.price)
    ){
       return {
        message: 'Invalid input - please check your data.'
       };
    }
    
    
    await saveMeal(meal);
    revalidatePath('/meals');

    redirect('/meals');
}

export async function createOrder(order_data){
    // Here, you would typically save the order to a database

    
    const razResp = await fetch('http://localhost:3000/api/orders',{ method: 'POST', body: JSON.stringify(order_data), headers: { 'Content-Type': 'application/json' }});
    
    if (!razResp.ok) {
        throw new Error(`Failed to create order: ${razResp.status} ${razResp.statusText}`);
    }
    
    const data = await razResp.json();
    const razorpay_order_id = data.id;
    const order = { ...order_data, razorpay_order_id };
    await saveOrder(order);
    return data;
}

export async function paymentReceipt(razPay,order_id){
    // Here, you would typically update the order status in the database based on payment verification
    console.log('Payment receipt received:', razPay);

    await updatePayment(razPay);
    

    const generated_signature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(`${order_id}|${razPay.razorpay_payment_id}`)
    .digest("hex");

    if (generated_signature == razPay.razorpay_signature) {
        await updateOrderStatus(razPay.rzp_order_id, 'paid');
        redirect(`/payment?orderId=${razPay.rzp_order_id}`);
    }
    else {
        await updateOrderStatus(razPay.rzp_order_id, 'failed');
        console.log('Payment verification failed');
    }
    
}