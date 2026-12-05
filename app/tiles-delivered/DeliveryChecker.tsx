"use client";
import { useState } from "react";
import DeliveryEstimate, { type DeliveryType } from "../components/shop/DeliveryEstimate";

// /tiles-delivered: "what would delivery cost to my postcode?" for the example order (about 20 m² of
// 600 x 600 porcelain), using the same estimate component and calculator as the cart.
export default function DeliveryChecker({ rangeId, quantity }: { rangeId: string; quantity: number }) {
  const [postcode, setPostcode] = useState("");
  const [delivery, setDelivery] = useState<DeliveryType>("home");
  return (
    <DeliveryEstimate
      items={[{ rangeId, quantity }]}
      postcode={postcode}
      onPostcode={setPostcode}
      delivery={delivery}
      onDelivery={setDelivery}
    />
  );
}
