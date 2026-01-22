
export default async function PaymentPage({searchParams }) {

    const {orderId}  = await searchParams;
  

    return(
        <div>
            <h1 style={{ color: "green" }}>Payment Successful!</h1>
            
            <h2 style={{ color: "white" }}>Order_id : {orderId} </h2>
            
        </div>
    );
}