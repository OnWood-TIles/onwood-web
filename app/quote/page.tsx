import { redirect } from "next/navigation";

// The quote list became the cart (checkout + "send as a quote request"). Old links and emails still work.
export default function QuotePage() {
  redirect("/cart");
}
