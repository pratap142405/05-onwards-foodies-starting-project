'use client';

import { createOrder } from "@/lib/actions";
import { useSearchParams } from "next/navigation";
import { paymentReceipt } from "@/lib/actions";



export default function OrderNow({mealId, price}) {
    const searchParams = useSearchParams();

  const Id = searchParams.get("mealId");
  const amount = searchParams.get("price");

  

  
  async function handleSubmit (e){

    e.preventDefault();

    const fd = new FormData(e.target);

    const order_data ={
    mealId: Id,
    price: amount,
    name: fd.get('name'),
    contact: fd.get('contact'),
    address: fd.get('address'),
    email: fd.get('email'),
  };

  // send the order_data to the server or process it as needed
  const response = await createOrder(order_data);

  const options = {
    "key": "rzp_test_S61fkHIRAvKYLo", // Enter the Key ID generated from the Dashboard
    "amount": order_data.price * 100, // Amount is in currency subunits. 
    "currency": "INR",
    "name": "Ramani Kitchen", //your business name
    "description": "Test Transaction",
    "image": "https://www.dreamstime.com/illustration/indian-kitchen.html",
    "order_id": response.id, // This is a sample Order ID. Pass the `id` obtained in the response of Step 1
    "handler": function (resp){
        const razPay = {
            razorpay_payment_id: resp.razorpay_payment_id,
            rzp_order_id: resp.razorpay_order_id,
            razorpay_signature: resp.razorpay_signature,
        };
        console.log(razPay);
        // You can send this paymentReceipt to your server to verify the payment and update order status
        paymentReceipt(razPay, response.id);
    },
    "prefill": { //We recommend using the prefill parameter to auto-fill customer's contact information especially their phone number
        "name": order_data.name, //your customer's name
        "email": order_data.email,
        "contact": order_data.contact //Provide the customer's phone number for better conversion rates 
    },
    "notes": {
        "address": "Razorpay Corporate Office"
    },
    "theme": {
        "color": "#3399cc"
    }
  };

  const rzp1 = new window.Razorpay(options);
  rzp1.on('payment.failed', function (response){
    alert(response.error.code);
    alert(response.error.description);
    alert(response.error.source);
    alert(response.error.step);
    alert(response.error.reason);
    alert(response.error.metadata.order_id);
    alert(response.error.metadata.payment_id);
  });
  rzp1.open();
}





    return(
      <div>
        <h1 style={{color:"white"}}>Order Meal: {Id}</h1>
        <h2 style={{color:"white"}}>price: Rs {amount}</h2> 
        <form  style={{ color: "white", display: "flex", flexDirection: "column", gap: "20px"}} onSubmit={handleSubmit}>
            
            <label htmlFor="name">Name:</label>
            <input style={{width: "400px"}} type="text" id="name" name="name" required />
            <label htmlFor="contact">Contact Number:</label>
            <input style={{width: "400px"}} type="text" id="contact" name="contact" required />
            <label htmlFor="address">Address:</label>
            <textarea style={{width: "400px", height: "100px"}} type="text" id="address" name="address" required />
            <label htmlFor="email">Email:</label>
            <input style={{width: "400px"}} type="email" id="email" name="email" required />

            <button style={{width: "400px", marginBottom: "50px", color: "black", backgroundColor: "yellowgreen"}} type="submit">Place Order</button>
        </form>
      </div>
            
    )
}