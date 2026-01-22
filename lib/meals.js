import fs from 'node:fs';

import sql from 'better-sqlite3';
import slugify from 'slugify';
import xss from 'xss';



const db = sql('meals.db');

export async function getMeals() {
    await new Promise((resolve) => setTimeout(resolve, 2000)); // Simulate async operation
    //throw new Error('Failed to fetch meals data'); // Simulate an error
    return db.prepare('SELECT * FROM meals').all();
}

export function getMeal (slug){
    return db.prepare('SELECT * FROM meals WHERE slug = ?').get(slug);
}

export async function saveMeal(meal){
    meal.slug = slugify(meal.title, {lower:true});
    meal.instructions = xss(meal.instructions);

    const extensions = meal.image.name.split('.').pop();
    const fileName = `${meal.slug}.${extensions}`;

    const stream = fs.createWriteStream(`public/images/${fileName}`);
    const bufferedImage = await meal.image.arrayBuffer();

    stream.write(Buffer.from(bufferedImage),(error)=>{
        if(error){
            throw new Error('Saving image failed!');
        }
    });
    meal.image = `/images/${fileName}`;

    db.prepare(`
        INSERT INTO meals
        (title, summary, instructions, creator, creator_email, image, slug, price)
        VALUES
        (@title, @summary, @instructions, @creator, @creator_email, @image, @slug, @price)
    `).run(meal);

    
}

export async function saveOrder(order){
    db.prepare(`
        INSERT INTO orders
        (meal_id, amount, name, contact, address, email, razorpay_order_id)
        VALUES
        (@mealId, @price, @name, @contact, @address, @email, @razorpay_order_id)
    `).run(order);
}

export async function updatePayment(payment){
    db.prepare(`
        UPDATE orders
        SET razorpay_payment_id = ?,
            razorpay_signature = ?
        WHERE razorpay_order_id = ?
    `).run(
        payment.razorpay_payment_id,
        payment.razorpay_signature,
        payment.rzp_order_id
    );
}

export async function updateOrderStatus(order_id, status){
    db.prepare(`
        UPDATE orders
        SET status = ?
        WHERE razorpay_order_id = ?
    `).run(status, order_id);
}

export function getOrderFromDB (orderId){
    return db.prepare('SELECT * FROM orders WHERE razorpay_order_id = ?').get(orderId);
}