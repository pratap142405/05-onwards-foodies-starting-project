import Link from "next/link";
import MainHeaderBackground from './main-header-background';
import Image from "next/image";

import logoImg from "@/public/images/logo.png";
import classes from "./main-header.module.css"; 
import NavLink from "./nav-link";

export default function MainHeader() {
  return (
    <>
    <MainHeaderBackground />
    <header className={classes.header}>
        <Link className={classes.logo} href="/">
        <Image src={logoImg} alt="A plate with food on it" priority />
        Next Level Food
        </Link>
        <nav className={classes.nav}>
        <ul>
          <NavLink
            href="/meals">
              Browse Meals
            </NavLink>
          <NavLink
            href="/community">
              Foodies Community
            </NavLink>
        
        </ul>
        </nav>
    </header>
    </>
  );
}   


