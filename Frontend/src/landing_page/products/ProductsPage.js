import React from "react";

import Hero from "./Hero";
import LeftSection from "./LeftSection";
import RightSection from "./RightSection";
import TechStack from "./TechStack";

function ProductsPage() {
  return (
    <>
      <Hero />
      <LeftSection
        imageURL="/brand/art/product-trade.svg"
        productName="Axovest Trade"
        productDesription="Watch your favourite stocks and place buy or sell orders straight from your watchlist. Prices are pre-filled and every order is validated by the server."
        linkTo="/signup"
        linkLabel="Start trading"
      />
      <RightSection
        imageURL="/brand/art/product-portfolio.svg"
        productName="Axovest Portfolio"
        productDesription="See your holdings, positions and profit and loss in one view. Totals are calculated from your data, so the numbers always add up."
        linkTo="/signup"
        linkLabel="View your portfolio"
      />
      <LeftSection
        imageURL="/brand/art/product-secure.svg"
        productName="Axovest ID"
        productDesription="One secure account for everything. Passwords are hashed with bcrypt, sessions use signed JWT tokens, and each user's data is kept private."
        linkTo="/login"
        linkLabel="Log in"
      />
      <TechStack />
    </>
  );
}

export default ProductsPage;
