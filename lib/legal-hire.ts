import type { LegalDoc } from "./legal";

// Tile cutter hire terms (/tile-cutter-hire/terms). Ticked on the booking form; the key points are printed on
// the hire agreement signed at pickup (OnWood HQ lib/hire.ts HIRE_AGREEMENT_TERMS), so keep the two in step.
// A separate document because the Terms of Sale refer to their own clause numbers.
export const HIRE_TERMS_UPDATED = "9 December 2026";

export const TILE_CUTTER_HIRE_TERMS: LegalDoc = {
  eyebrow: "Hire Terms",
  title: "Tile Cutter Hire Terms",
  intro:
    "These terms apply when you hire a tile cutter from OnWood Tiles (ABN 41 522 687 021), a registered business name of Reagan Genrich (sole trader). In these terms, \"we\", \"us\" and \"our\" mean OnWood Tiles, and \"you\" means the person hiring the cutter. Please read them before you book. Nothing in these terms takes away any rights you have under the Australian Consumer Law.",
  sections: [
    {
      id: "these-terms",
      heading: "These terms",
      blocks: [
        { type: "p", text: "By booking a tile cutter with us, online, over the phone or in the showroom, you agree to these terms. You also sign a short hire agreement when you collect the cutter, which sets out the key points of these terms." },
        { type: "p", text: "These terms apply in addition to our Privacy Policy and our Website Terms of Use. If you buy products from us at the same time, our Terms and Conditions of Sale apply to those products." },
      ],
    },
    {
      id: "who-can-hire",
      heading: "Who can hire",
      blocks: [
        { type: "p", text: "You must be 18 or over. When you collect the cutter you need to show current photo ID, such as a driver's licence. We record the ID number and keep it with your booking." },
        { type: "p", text: "The details you give us when you book must be accurate, including a phone number we can reach you on during the hire." },
      ],
    },
    {
      id: "booking-and-hire-days",
      heading: "Booking and hire days",
      blocks: [
        { type: "p", text: "A hire day is a day our showroom is open. You can collect the cutter from opening time on your first hire day, and you must return it before closing time on your last hire day. Collecting and returning it on the same day counts as one hire day." },
        { type: "p", text: "Days we are closed (currently Sundays and Mondays, and public holidays) are not charged. For example, if you collect on a Saturday and return on the following Tuesday, you pay for two hire days." },
        { type: "p", text: "We keep the next open day after every hire free, so we can check and clean the cutter before the next person collects it. That day can't be booked." },
        { type: "p", text: "Your booking is confirmed when we email it to you. The cutter is pickup only, from our Baringa showroom. We do not deliver it." },
      ],
    },
    {
      id: "price-and-payment",
      heading: "Price and payment",
      blocks: [
        { type: "p", text: "The hire price is the day rate for each hire day, up to the weekly maximum for each week of hire, as shown on our website when you book. Prices include GST." },
        { type: "p", text: "There is no bond. You pay the hire price when you collect the cutter, by card or cash." },
        { type: "p", text: "Any charges under these terms for late return, cleaning, damage or loss are invoiced to you and are payable within 7 days." },
      ],
    },
    {
      id: "changes-and-cancellations",
      heading: "Changes and cancellations",
      blocks: [
        { type: "p", text: "You can change or cancel your booking at no charge before your first hire day. Reply to your booking email or call us." },
        { type: "p", text: "If you don't collect the cutter on your first hire day and we can't reach you, we may cancel the booking and hire the cutter to someone else." },
      ],
    },
    {
      id: "late-return",
      heading: "Late return",
      blocks: [
        { type: "p", text: "If you need the cutter for longer, contact us before your return day. If it isn't booked by someone else, we will extend your hire and adjust the price." },
        { type: "p", text: "If the cutter is not returned before closing time on your last hire day, each extra open day you keep it is charged at the day rate." },
        { type: "p", text: "If the cutter is not returned and we can't contact you within two open days of your return day, we may treat it as not returned, charge you for its replacement, and report it to the police." },
      ],
    },
    {
      id: "using-the-cutter",
      heading: "Using the cutter",
      blocks: [
        { type: "list", items: [
          "Use the cutter only for scoring and snapping ceramic and porcelain tiles, as shown in the instructions and the demonstration we give you.",
          "Wear safety glasses, gloves and enclosed shoes, and keep children and pets away while you use it.",
          "Only you, and people working with you on your job, may use it. Do not lend it, sub-hire it or let anyone else take it.",
          "Do not modify the cutter or try to repair it.",
          "Secure it properly when you transport it, and keep it dry and out of the weather.",
        ] },
      ],
    },
    {
      id: "condition-and-cleaning",
      heading: "Condition and cleaning",
      blocks: [
        { type: "p", text: "We check the cutter before each hire. Please look it over when you collect it and tell us about anything that isn't right before you take it." },
        { type: "p", text: "Return it clean and dry, with no adhesive, grout, slurry or tile dust caked on it. If it comes back dirty, we may charge a reasonable cleaning fee." },
      ],
    },
    {
      id: "damage-loss-and-theft",
      heading: "Damage, loss and theft",
      blocks: [
        { type: "p", text: "You are responsible for the cutter from the time you collect it until we have checked it back in." },
        { type: "p", text: "You must pay the reasonable cost of repairing any damage beyond fair wear and tear. If the cutter is lost, stolen or can't be repaired, you must pay the reasonable cost of replacing it." },
        { type: "p", text: "Normal wear of the scoring wheel is included in the hire. A broken or chipped scoring wheel, a bent rail or a damaged breaker caused by misuse, dropping or overloading is not fair wear and tear." },
        { type: "p", text: "If the cutter is stolen, report it to the police straight away and give us the report number." },
      ],
    },
    {
      id: "breakdowns",
      heading: "If something goes wrong",
      blocks: [
        { type: "p", text: "If the cutter stops working properly, stop using it and call us. If the problem wasn't caused by misuse, we will refund any hire days you couldn't use." },
      ],
    },
    {
      id: "your-tiles-and-your-work",
      heading: "Your tiles and your work",
      blocks: [
        { type: "p", text: "Cutting tiles always carries some risk of breakage. We are not responsible for tiles that break, chip or are cut to the wrong size while you use the cutter. We recommend a few practice cuts on offcuts first." },
      ],
    },
    {
      id: "safety-and-liability",
      heading: "Your safety and our liability",
      blocks: [
        { type: "p", text: "You use the cutter at your own risk, except where the law says otherwise." },
        { type: "p", text: "Our goods and services come with guarantees that cannot be excluded under the Australian Consumer Law. Nothing in these terms excludes, restricts or changes those guarantees or any other right you have that the law says can't be excluded." },
        { type: "p", text: "To the extent the law allows, we are not liable for any indirect or consequential loss arising from the hire, such as delays to your project, the cost of a tradesperson or lost time." },
      ],
    },
    {
      id: "your-information",
      heading: "Your information",
      blocks: [
        { type: "p", text: "We use your details, your ID number and your signed hire agreement to manage the hire, to identify you, and to recover the cutter or any charges if we need to, which can include giving them to the police if the cutter is not returned. We handle your information as set out in our Privacy Policy (onwoodtiles.com.au/privacy-policy)." },
      ],
    },
    {
      id: "contact-us",
      heading: "Contact us",
      blocks: [
        { type: "p", text: "OnWood Tiles, Unit 1/24-26 Hancock Way, Baringa QLD 4551. Phone 07 5375 5853. Email sales@onwoodtiles.com.au." },
      ],
    },
  ],
};
