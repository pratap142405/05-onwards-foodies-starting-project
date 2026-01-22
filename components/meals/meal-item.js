import Image from "next/image";
import Link from "next/link";
import classes from "./meal-item.module.css";


export default function MealItems({  id ,title, slug, image, summary, creator, price }) {
    
    return (
        <article className={classes.meal}>
            <header>
                <div className={classes.image}>
                    <Image src={image} alt={title} fill />
                </div>
                <div className={classes.headerText}>
                    <h2>{title}</h2>
                    <p>by {creator}</p>
                </div>
            </header>
            <div className={classes.content}>
                <p className={classes.summary}>{summary}</p>
                <div className={classes.actions}>
                    <Link href={`/order?mealId=${id}&price=${price}`}>Order Now</Link>
                    <Link href={`/meals/${slug}`}>View Details</Link>
                </div>
            </div>

        </article>
    );
}