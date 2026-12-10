import type { LegalDoc } from "./legal";

export const TERMS_OF_SALE: LegalDoc = {
  eyebrow: "Terms of Sale",
  title: "Terms and Conditions of Sale",
  intro:
    "OnWood Tiles (ABN 41 522 687 021) is a family owned and operated tile and flooring supplier based in Baringa, QLD 4551. OnWood Tiles is a registered business name of Reagan Genrich (sole trader). In these terms, \"we\", \"us\" and \"our\" mean OnWood Tiles, and \"you\" means the person or business buying from us.",
  sections: [
    {
      id: "about-us",
      heading: "About us",
      blocks: [
        { type: "p", text: "OnWood Tiles (ABN 41 522 687 021) is a family owned and operated tile and flooring supplier based in Baringa, QLD 4551. OnWood Tiles is a registered business name of Reagan Genrich (sole trader). In these terms, \"we\", \"us\" and \"our\" mean OnWood Tiles, and \"you\" means the person or business buying from us." },
        { type: "p", text: "We are a supplier of products. We do not carry out tiling, flooring or installation work. You can reach us any time at sales@onwoodtiles.com.au, and our new Baringa showroom is opening soon." },
      ],
    },
    {
      id: "these-terms",
      heading: "These terms",
      blocks: [
        { type: "p", text: "By placing an order with us - in person, over the phone, by email, or by submitting an order request through our trade portal - you agree to these terms. We may update them from time to time; the version current when we accept your order is the one that applies to that order." },
        { type: "p", text: "These terms apply in addition to our Website Terms of Use and our Privacy Policy. If there is any inconsistency in relation to a sale, these terms prevail." },
      ],
    },
    {
      id: "quotes-and-pricing",
      heading: "Quotes and pricing",
      blocks: [
        { type: "p", text: "Unless we say otherwise, a written quote is valid for 30 days. Prices are in Australian dollars and, unless stated, include GST." },
        { type: "p", text: "Prices can change, and a quote does not guarantee stock. We confirm the final price when we accept your order. Prices shown on our website are for supply only, are in Australian dollars, include GST, and do not include freight or delivery, which is worked out at checkout or quoted separately (see clause 11). Pricing for trade partners is set per their account and may be shown excluding GST." },
        { type: "p", text: "Freight is quoted separately unless the quote says otherwise (see clause 11)." },
      ],
    },
    {
      id: "samples-colour-imagery-and-natural-variation",
      heading: "Samples, colour, imagery and natural variation",
      blocks: [
        { type: "p", text: "Samples, swatches and display pieces are a guide only. Tiles, natural stone, stone veneer and timber-look products naturally vary in shade, tone, veining, texture, size and finish between production runs, and sometimes within the same run. This variation is a normal characteristic of the product, not a fault." },
        { type: "p", text: "Colours shown on a screen or in print will differ from the real product. Some images on our website and in our marketing are generated using artificial intelligence, or are digitally rendered, to illustrate how a product may look installed. They are illustrations, not photographs of the actual product, and colour, scale, tile size, layout, grout colour, joint width, pattern and finish may differ materially from the real thing. They are not a representation about any product's appearance, dimensions, finish or suitability." },
        { type: "p", text: "Please confirm every selection from a current physical sample before you order. We are happy to provide or loan samples for you to collect from our Baringa showroom and take home. We do not post or deliver samples." },
        { type: "p", text: "Natural stone and stone veneer (stacker stone) vary the most. Because the material is quarried rather than manufactured, expect colour movement, mineral inclusions, fossils, pitting, fissures, natural filling, and variation in the size, shape and thickness of individual pieces. For stone veneer, coverage per box or pallet is approximate because the pieces are irregular, and your actual coverage depends on corner-piece requirements and how the product is jointed. A sample shows one small piece of a variable product; the range across a full order can be considerably wider." },
        { type: "p", text: "Many stone and stone veneer products require sealing before and/or after installation and have specific cleaning requirements. Acidic or abrasive cleaners can permanently damage stone. Always follow the manufacturer's data sheet." },
        { type: "p", text: "Because batches vary, we strongly recommend ordering everything you need for a job, plus wastage, in one order so it comes from the same batch or dye lot. Re-orders may not match." },
      ],
    },
    {
      id: "batches-dye-lots-and-matching",
      heading: "Batches, dye lots and matching",
      blocks: [
        { type: "p", text: "Batch consistency is one of the most important things to get right with tiles and flooring. Tiles, stone and timber-look products are made in production runs, or dye lots, that can vary from one batch to the next in shade, tone, size or calibre, and finish. Product from a single batch is the most consistent." },
        { type: "p", text: "We cannot guarantee that a re-order, top-up or later purchase will come from, or match, an earlier batch. Once a batch is sold out, the manufacturer may not make any more of that exact batch, and a replacement batch can differ noticeably. For this reason we strongly recommend ordering everything you need for a job, plus wastage, in a single order." },
        { type: "p", text: "If you need product to match tiles you already have, or to match across more than one order or area, it is your responsibility to tell an OnWood Tiles staff member at the time of ordering. We will do our best to supply from one batch, or to match your existing tile, but we cannot guarantee a match and may need to see a sample of your existing product. Where you have not told us that a specific batch or a match was required, we are not responsible for variation between batches." },
        { type: "p", text: "When laying your tiles we recommend working from several boxes at once and mixing the pieces across the area, which helps blend the natural variation for the best result." },
      ],
    },
    {
      id: "orders-and-acceptance",
      heading: "Orders and acceptance",
      blocks: [
        { type: "sub", text: "An order is a request to buy until we confirm it." },
        { type: "p", text: "If you submit an order request through our trade portal, that request notifies our team. It is not an order, it does not reserve stock, and it does not create a contract." },
        { type: "p", text: "The same applies to a quote request sent from the cart on our website. Your request lets our team prepare a quote; it is not an order, it does not reserve stock or start manufacture, and freight, stock and batch are confirmed on the quote we send you." },
        { type: "sub", text: "Buying online." },
        { type: "p", text: "You can also buy products on our website and pay at checkout. When you pay, your payment is taken straight away and your order comes through to our team. We then check stock, batch and delivery, usually within one business day, and confirm your order by email or phone. Your order is accepted when we confirm it." },
        { type: "p", text: "If we cannot supply all or part of an online order - for example because a product is out of stock, the batch available would not suit your order, or a price or product detail was listed in error - we will contact you. You can choose a suitable alternative, or we will refund the payment for anything we cannot supply in full, including the delivery charge if the whole order is cancelled. Refunds go back to the card you paid with." },
        { type: "p", text: "Made-to-order items bought online, such as vanities, are checked with you before we place them with the manufacturer. Once placed, clause 7 applies." },
        { type: "p", text: "An order is confirmed only when we issue you a quote acceptance, order confirmation or deposit invoice from our system and:" },
        { type: "list", items: [
          "for in-stock orders, we receive payment; or",
          "for special or indent orders, we receive your deposit.",
        ] },
        { type: "p", text: "Until an order is confirmed, price, availability, batch and lead time are not locked in." },
        { type: "p", text: "We may decline or cancel an order - for example if a product is unavailable, if a price or product detail was listed in error, or if we cannot obtain the product from our supplier. If we do, we will let you know as soon as reasonably practicable and refund any payment you have made for that order in full." },
      ],
    },
    {
      id: "special-and-indent-orders",
      heading: "Special and indent orders",
      blocks: [
        { type: "p", text: "Products we do not normally hold in stock are ordered in specifically for you. Because they are bought to fill your order, special and indent orders cannot be cancelled or changed, and are not refundable for change of mind, once they have been placed with our supplier, except where the Australian Consumer Law requires otherwise." },
        { type: "p", text: "Any lead time we give for a special order is an estimate. We are not responsible for delays outside our reasonable control, such as supplier, manufacturing, shipping, customs or freight delays. We will keep you informed if we become aware of a delay." },
      ],
    },
    {
      id: "deposits-and-payment",
      heading: "Deposits and payment",
      blocks: [
        { type: "p", text: "A deposit of 50 percent, or as set out in your quote, is required to place a special or indent order. The balance is payable in full on completion of your order, or before the goods are collected or delivered, whichever comes first." },
        { type: "p", text: "How you can pay. We accept cash, EFTPOS or card in person at the showroom, card payment over the phone, bank transfer, and card payment (including Apple Pay and Google Pay) at our website checkout. We do not accept cheque or any form of payment other than those listed." },
        { type: "p", text: "Card payments. Credit card payments in store or over the phone may incur a surcharge, which will be disclosed to you before the payment is processed and will not exceed our cost of accepting that card type. In-person card payments are processed through our EFTPOS terminal and our bank. Payments at our website checkout are processed securely by our payment provider, Stripe, at the price shown at checkout. We never see or store your full card number." },
        { type: "p", text: "Payments over the phone. You can pay by card over the phone. Card details given over the phone are entered directly into our terminal at the time of the call and are not written down or retained. Please do not send card details by email, text message or in a website form or message - they are not secure channels and we will not accept them. To pay online, use our secure website checkout. For a card-not-present payment we may ask you to confirm details of your order or account before we process it, and we may decline to process a payment where we cannot reasonably verify who you are." },
        { type: "p", text: "Goods are released on cleared funds. Where you pay by bank transfer, goods are released for collection or delivery once the funds have cleared into our account." },
        { type: "p", text: "Approved trade partners may purchase on account in line with their agreed account terms. Unless we agree otherwise in writing, accounts are payable within 30 days of the end of the month in which we invoice you (30 days EOM)." },
        { type: "p", text: "If an account is not paid by its due date, we may charge interest on the overdue amount at 10 percent per annum, calculated daily from the due date until the amount is paid in full, and a monthly account administration charge of $25 for each month or part month the account remains overdue. We may also recover the reasonable costs of collecting an overdue amount, including debt recovery and legal costs, and we may place the account on hold or withdraw credit while an amount is overdue." },
      ],
    },
    {
      id: "title-risk-and-security-interest",
      heading: "Title, risk and security interest",
      blocks: [
        { type: "p", text: "Title. Title to the goods stays with us until they are paid for in full, including any related freight and charges." },
        { type: "p", text: "Risk. Risk in the goods passes to you on delivery or collection (see clause 12)." },
        { type: "p", text: "Security interest (PPSA). Until you have paid for the goods in full:" },
        { type: "list", items: [
          "these terms create a security interest in the goods, and in their proceeds, in our favour under the Personal Property Securities Act 2009 (Cth)",
          "you consent to us registering that security interest on the Personal Property Securities Register and agree to provide any information we reasonably need to do so",
          "you must not sell, encumber or part with possession of the goods in a way that is inconsistent with our interest, other than in the ordinary course of your business",
          "where you resell the goods before paying us, you hold the proceeds on trust for us",
          "if you default, we may enter any premises where the goods are located, at a reasonable time and on reasonable notice, to recover them",
          "you waive your right to receive a verification statement under section 157 of the PPSA",
        ] },
      ],
    },
    {
      id: "quantities-coverage-and-wastage",
      heading: "Quantities, coverage and wastage",
      blocks: [
        { type: "p", text: "You are responsible for measuring your space and ordering the right quantity. We are happy to help you estimate, but any coverage figure or calculation we provide is a guide only." },
        { type: "p", text: "Always allow extra for cuts, wastage, breakage and future repairs. As a general guide we recommend at least 10 percent extra, and more for awkward or irregularly shaped areas, unique or feature installation patterns, and large-format tiles. We are not responsible for shortfalls caused by under-ordering, and a top-up order may come from a different batch." },
      ],
    },
    {
      id: "freight-and-delivery-charges",
      heading: "Freight and delivery charges",
      blocks: [
        { type: "p", text: "You can collect your order from our Baringa showroom for free, or we can arrange delivery for a fee. For online orders, the delivery charge is worked out at checkout from your postcode, the delivery type you choose and the shipping weight of your order, and you see it before you pay. For other orders, it is quoted at the time of order." },
        { type: "p", text: "Freight cost and timeframe vary considerably depending on:" },
        { type: "list", items: [
          "the courier or carrier used for that consignment",
          "where the stock is coming from - our warehouse, a supplier's warehouse, or a manufacturer, which may be interstate or overseas",
          "the delivery destination, and whether it is metropolitan, regional or remote",
          "the weight, fragility, pallet configuration and total volume of the order",
          "site access, and whether a tail-lift, hand-unload or forklift is required",
          "current carrier capacity and seasonal demand",
        ] },
        { type: "p", text: "Apart from the delivery charge you pay at checkout, any freight cost we give before your order is confirmed is an estimate, and delivery timeframes are estimates, not guarantees. If your delivery turns out to need something different from what you chose at checkout - for example a crane truck, a second delivery attempt or a different address - we will contact you before charging anything extra. If freight cost or timing is important to your program, please contact us before ordering and we will give you the most accurate quote and timeframe we can for your specific product, quantity and address." },
        { type: "p", text: "Delivery is to the kerbside or nearest accessible point unless we have agreed otherwise in writing. Someone must be available to receive and check the delivery. If delivery cannot be completed because the site is inaccessible, no one is available, or the details given to us were incorrect, a redelivery fee may apply." },
      ],
    },
    {
      id: "collection-checking-your-goods-and-risk",
      heading: "Collection, checking your goods and risk",
      blocks: [
        { type: "p", text: "Please check your goods on collection or delivery." },
        { type: "p", text: "Tell us about any visible damage, shortage or incorrect item within 48 hours of collection or delivery so we can put it right. Please keep the affected product and its packaging so we can inspect it." },
        { type: "p", text: "Risk in the goods passes to you once you or your carrier collects them, or once they are delivered to your nominated address. If you send a carrier or third party to collect, they collect as your agent." },
        { type: "p", text: "Where we load your vehicle, we do so as a courtesy. Securing and restraining the load, and ensuring the vehicle is suitable and legally loaded, is your responsibility. Tiles and stone are much heavier than most people expect - please ask us for the weight of your order before you come." },
        { type: "p", text: "Reporting an issue after 48 hours does not affect any right you have under the Australian Consumer Law, but it can make it harder for us to establish what happened, and to make a claim on the carrier or supplier." },
      ],
    },
    {
      id: "storage-and-uncollected-orders",
      heading: "Storage and uncollected orders",
      blocks: [
        { type: "sub", text: "Our warehouse space is limited, so please collect your order promptly." },
        { type: "p", text: "When your order is ready we will let you know. Please pay any balance owing and collect your order, or accept delivery, within 14 days of our notice. If you need us to hold your order for longer, ask us before you order or as soon as you know, and we will tell you whether we can and whether storage charges will apply." },
        { type: "p", text: "Storage charges. If your order is not collected or delivered within 14 days of our notice, we may charge storage of $25 per pallet space, or part of one, for each week or part week that it stays with us after that date. We will remind you in writing before any storage charge starts. Storage charges must be paid before the goods are released." },
        { type: "p", text: "Goods held for you. While we store goods for you after the 14 days, we will take reasonable care of them, but they are held at your risk. If your delivery is delayed at your request, or because you or your site were not ready, the same applies from the original delivery date." },
        { type: "p", text: "Uncollected goods. If goods are still uncollected 90 days after our notice that they are ready, we may give you written notice that we intend to dispose of them. If you do not pay what is owing and collect them, or arrange delivery, within 30 days of that notice, we may sell or otherwise dispose of the goods, following any steps that Queensland law requires. We will apply the proceeds, and any deposit or payment you have made for those goods, to the amounts you owe us, including the price, storage charges and the reasonable costs of disposal, and refund any surplus to you." },
        { type: "p", text: "Special and indent orders are bought in specifically for you (see clause 7), so this clause applies to them in the same way once they arrive at our warehouse." },
      ],
    },
    {
      id: "breakage-and-minor-transit-damage",
      heading: "Breakage and minor transit damage",
      blocks: [
        { type: "p", text: "Tile is fragile by nature, and a small amount of chipping or breakage during freight, handling and packing is normal for any tile order. Minor chipped or broken pieces can usually still be used - for example for cuts, at the edges of a room, or at the start and end of runs - and allowing for this is one of the reasons we recommend ordering extra for wastage." },
        { type: "p", text: "Because of this, a small amount of damage within an order does not on its own warrant a replacement or refund. Where an order arrives with excessive damage or breakage, we will assess it and decide whether a replacement, credit or other rectification is appropriate." },
        { type: "p", text: "Please report any concern within 48 hours of collection or delivery, and keep the affected product and its packaging so we can inspect it." },
        { type: "p", text: "Nothing in this clause limits your rights under the Australian Consumer Law." },
      ],
    },
    {
      id: "we-supply-we-do-not-install",
      heading: "We supply, we do not install",
      blocks: [
        { type: "p", text: "OnWood Tiles supplies products only. We do not provide tiling, flooring, waterproofing or installation services." },
        { type: "p", text: "Any guidance we offer on suitability, setting out or installation is general information, not a professional recommendation for your specific project. We recommend you engage a licensed, qualified tiler or installer, and that installation complies with AS 3958 and all applicable waterproofing and building requirements. We are not responsible for installation, surface preparation, waterproofing, setting out, workmanship or the finished result." },
        { type: "p", text: "Please inspect every product before it is installed, and do not install product you are not happy with. Tiles should be checked for shade, calibre, size, finish and obvious damage before laying, and dry-laid where practical." },
        { type: "p", text: "If a product has a defect that was reasonably visible before installation and it is installed anyway, that may affect what remedy is reasonable in the circumstances, and we are not responsible for the cost of removing or re-laying it. This does not apply to a defect that was not reasonably visible before installation, and nothing in this clause limits your rights under the Australian Consumer Law." },
      ],
    },
    {
      id: "suitability-slip-resistance-and-compliance",
      heading: "Suitability, slip resistance and compliance",
      blocks: [
        { type: "sub", text: "Choosing the right product for where it will be used is your responsibility." },
        { type: "p", text: "Choosing a product that suits its location and use is your responsibility, together with your designer, architect, builder, certifier or installer. This includes slip resistance for bathrooms and other wet areas, outdoor areas, pool surrounds, ramps, stairs, entries and commercial spaces, as well as water absorption, frost, chemical, load and wear requirements, and compliance with the National Construction Code, your building approval and the relevant Australian Standards." },
        { type: "p", text: "Slip resistance. Slip resistance ratings, such as P ratings under AS 4586, are published by the manufacturer from laboratory tests on new product. They are a guide only. Slip resistance on site depends on installation, water, soap and other contaminants, wear, cleaning and maintenance, and it can change over time. Polished, gloss and some smooth or decorative finishes are not suitable for wet or outdoor floors. Standards Australia handbook SA HB 198 gives guidance on the ratings recommended for different locations. If slip resistance matters for your project, confirm the required rating with your builder or certifier before you order, and ask us for the manufacturer's test report." },
        { type: "p", text: "Pavers, pool and outdoor products. Outdoor and pool areas need products rated for that use, laid with suitable falls, drainage, movement joints, adhesives and grouts. Pool coping and surrounds must suit the pool's water chemistry, including salt water. Natural stone and some pavers need sealing outdoors and around pools." },
        { type: "p", text: "Tactile indicators and stair nosings. Tactile ground surface indicators and stair nosings must be selected and installed to meet the National Construction Code and AS/NZS 1428.4.1, including luminance contrast, layout and fixing requirements. Whether an installation complies depends on how and where the product is installed, which is the responsibility of your designer, builder and installer." },
        { type: "p", text: "Technical information. Ratings, test results, data sheets and other technical information come from the manufacturer. We pass them on in good faith, but we do not test products ourselves, and we do not certify that a product complies with any code, standard or approval for your particular project. Any guidance we give is general information only (see clause 15)." },
        { type: "p", text: "Nothing in this clause limits your rights under the Australian Consumer Law, including where you tell us the particular purpose you need a product for and rely on our advice." },
      ],
    },
    {
      id: "drains-floor-wastes-and-waterproofing",
      heading: "Drains, floor wastes and waterproofing",
      blocks: [
        { type: "p", text: "Floor wastes, linear and tile insert drains, puddle flanges, waterproofing membranes and kits, and similar products form part of a wet area's waterproofing and plumbing. They must be installed by appropriately licensed trades, following the manufacturer's instructions, AS 3740 (waterproofing of domestic wet areas), AS 3958 (ceramic tiling), the plumbing standards where they apply, and the National Construction Code. In Queensland, plumbing and drainage work must be carried out by a licensed plumber or drainer." },
        { type: "p", text: "Choosing a drain or waste to suit your floor, falls, waterproofing system, tile thickness and expected water flow, and connecting it correctly to the membrane and the plumbing, is the responsibility of your installer or plumber." },
        { type: "p", text: "Waterproofing products must be applied to a clean, sound and suitably prepared surface, at the coverage, thickness and curing times the manufacturer specifies, and must be compatible with the adhesive and other products used over them. Please check the waterproofing before tiling, including flood testing where required." },
        { type: "p", text: "We are not responsible for leaks, water damage or rectification caused by installation, workmanship, incompatible products, or not following these requirements or the manufacturer's instructions. Nothing in this clause limits your rights under the Australian Consumer Law." },
        { type: "p", text: "Care. Clean grates, inserts and waste baskets regularly so water drains freely. Chrome, coloured, brushed and stainless steel finishes need the care described by the manufacturer, and harsh, acidic or abrasive cleaners can damage them." },
      ],
    },
    {
      id: "vanities-and-made-to-order-bathroom-furniture",
      heading: "Vanities, mirrors and made-to-order bathroom furniture",
      blocks: [
        { type: "sub", text: "Vanities, tallboys, shaving cabinets and similar furniture are made to order for you." },
        { type: "p", text: "Most of these products are manufactured by our supplier to the size, layout, mounting, benchtop, basin, cabinet finish and handles you choose. They are special orders, and clause 7 applies to them. Please check every detail of your build on your quote before you confirm it, including sizes, basin position, any left or right handed option, colours and handles. We make your order exactly as confirmed." },
        { type: "p", text: "Lead times. Made-to-order vanities and furniture generally take around 3 to 4 weeks to be manufactured and delivered to our Baringa warehouse. Express ranges are usually dispatched by the manufacturer within 5 business days, plus transit time to us. After that, allow time for collection or for delivery to you (see clause 11). All lead times are estimates and can change with the manufacturer's workload, freight and the time of year." },
        { type: "p", text: "Changes and cancellation. Manufacture can begin as soon as the day after we place your order with the manufacturer. After that point your order may not be able to be changed or cancelled, and any change or cancellation fee the manufacturer charges will be passed on to you. Because these products are made to your specification, they cannot be returned for change of mind." },
        { type: "p", text: "Freight. The price of a made-to-order item includes freight from the manufacturer to our Baringa warehouse. Delivery from us to your home or site is quoted separately, as set out in clause 11. These items are bulky and heavy, so delivery is to the nearest accessible ground-level point unless we agree otherwise, and you will need help on hand to move them." },
        { type: "p", text: "Checking your goods. Please unpack and inspect your item on delivery or collection, before it is installed, and tell us about any damage, fault or incorrect item within 48 hours (see clause 12). Do not install an item that is damaged or not as ordered." },
        { type: "p", text: "Finishes and illustrations. Timber-grain, painted, stone and porcelain finishes can vary from samples, brochures and screens, and natural or engineered stone tops have their own variation in pattern and tone. A colour matched to a paint brand is matched as closely as the manufacturer can. Drawings and builders on our website are illustrations only, and photos may show options that are not included in the price." },
        { type: "p", text: "Installation. We supply only. Vanities and cabinetry must be installed by a licensed, qualified tradesperson, following the manufacturer's instructions; the manufacturer's warranty may not apply otherwise. Plumbing, tapware, wastes, wall brackets and installation are not included unless your quote says so." },
        { type: "p", text: "Warranty. The manufacturer's warranty is passed on to you (see clause 23). Its length depends on the component, for example the cabinet, benchtop, basin, mirror and lighting can each have a different warranty period, and the manufacturer's terms and care instructions apply. These products are moisture resistant but not waterproof, so water should be wiped up promptly." },
      ],
    },
    {
      id: "tile-trims-edging-and-metal-finishes",
      heading: "Tile trims, edging and metal finishes",
      blocks: [
        { type: "p", text: "Tile trims, angles, edge profiles, stair nosings, transition strips and similar products are sold by the length or by the piece. Lengths are nominal and can vary slightly. Allow for cuts, mitres, joins and wastage when you order." },
        { type: "p", text: "Choosing a trim. Choose the trim height to suit your tile thickness plus the adhesive bed, and the profile to suit where it will be used. Decorative and light-duty trims are not designed for floors, stair edges, or areas with heavy traffic or impact. Ask us if you are unsure." },
        { type: "p", text: "Finishes vary between batches. Brushed (also called linished), anodised, powder coated, plated and painted finishes are made in production batches and can vary in tone, sheen and brushing from one batch to the next, and from samples, brochures and screens. If an exact match matters, order all the trims for your job at the same time. Brushed finishes show fine directional lines, which are part of the finish, not a fault." },
        { type: "p", text: "Raw metals change over time. Solid brass and other raw metal trims are living finishes. Unless they are lacquered, they naturally darken and develop a patina over time, faster in wet areas, outdoors and near the coast. This is normal and is not a fault. Grade 304 stainless steel can develop light surface rust spots (tea staining) in coastal, pool and outdoor areas, so we recommend grade 316 (marine grade) in those locations." },
        { type: "p", text: "Installation and care. Many trims come with a protective film. Leave it on while you install where practical, and remove it promptly afterwards, as film left on in the sun can bake on and mark the finish. Clean adhesive and grout off trims straight away, before it cures. Do not use acids, grout haze removers, abrasive pads, wire brushes or harsh cleaners on trims, as they can permanently etch, dull or strip the finish. Clean with warm water, a mild pH-neutral cleaner and a soft cloth." },
        { type: "p", text: "Returns. Trims that have been cut, bent, installed or had their protective film removed cannot be returned for change of mind. Colours, finishes and sizes we do not normally stock are ordered in for you as special orders (see clause 7)." },
        { type: "p", text: "Nothing in this clause limits your rights under the Australian Consumer Law." },
      ],
    },
    {
      id: "tools-equipment-and-consumables",
      heading: "Tools, equipment and consumables",
      blocks: [
        { type: "sub", text: "Tools must be used safely and as the manufacturer intends." },
        { type: "p", text: "Safe use. Read and follow the manufacturer's instructions and safety information before using any tool. Use the right personal protective equipment, including eye, hearing, hand and respiratory protection, and make sure anyone using a tool is trained and competent to use it. Check tools, leads and accessories before each use, and do not use a tool that is damaged." },
        { type: "p", text: "Silica dust. Cutting, grinding, drilling, polishing or chasing tiles, stone, concrete and similar materials creates respirable crystalline silica dust, which can cause silicosis, lung cancer and other serious lung disease. Cut wet or use on-tool dust extraction, wear suitable respiratory protection, and follow Queensland work health and safety laws and codes of practice where they apply." },
        { type: "p", text: "Blades, bits and accessories. Use diamond blades, cutting and scoring wheels, drill and core bits only on the materials they are made for, at or below their maximum rated speed, in the correct direction of rotation, and with water where they are designed for wet use. Overheating, forcing a cut or using the wrong blade can damage the blade and the tile, and can cause injury." },
        { type: "p", text: "Consumables wear out. Blades, scoring wheels, drill and core bits, polishing and sanding pads, sponges, floats, trowels, mixing paddles, knife blades, brushes and roller covers wear with use. How long they last depends on the material, the pressure and speed used, cooling, and care. Wear from use is not a fault." },
        { type: "p", text: "Manufacturer's warranty. Power tools, tile cutters and other equipment carry the manufacturer's warranty, which we pass on to you (see clause 23). Its length and conditions are set by the manufacturer, and we will give you a copy on request. A manufacturer's warranty usually does not cover normal wear, consumable parts, misuse, overloading, accidental damage, use with the wrong power supply or accessories, lack of maintenance, or repairs or changes made by anyone other than an authorised repairer. Tools used for hire or heavy commercial work may have different warranty terms. Please keep your proof of purchase." },
        { type: "p", text: "Faulty tools. If a tool develops a fault, stop using it and contact us with your proof of purchase. We may need to send it to the manufacturer or an authorised service agent to be assessed. If the assessment finds no fault, or finds that the damage was caused by misuse, wear or an accident, any assessment and freight costs may be passed on to you, and we will tell you what they are before they are incurred." },
        { type: "p", text: "Returns. Tools and equipment that have been used, or taken out of sealed packaging, cannot be returned for change of mind." },
        { type: "p", text: "Tool hire. Hiring our tile cutter is covered by our separate Tile Cutter Hire Terms (onwoodtiles.com.au/tile-cutter-hire/terms), not by this clause." },
        { type: "p", text: "Nothing in this clause limits your rights under the Australian Consumer Law (see clause 22)." },
      ],
    },
    {
      id: "returns-and-change-of-mind",
      heading: "Returns and change of mind",
      blocks: [
        { type: "p", text: "We generally do not accept returns for change of mind, and you are not entitled to a refund or exchange simply because you have changed your mind." },
        { type: "p", text: "If you ask to return a product for change of mind, whether we accept it is at our discretion. It will depend on whether our supplier will accept the return, and on the current stock levels of the batch being returned. Where we do agree to a change-of-mind return, it must be current stock in its original, unopened packaging (full, unopened boxes for tiles), in resaleable condition, with proof of purchase. We may withhold part of the amount paid to cover freight and handling, administration costs, and any restocking or return penalties charged by our supplier." },
        { type: "p", text: "We cannot accept change-of-mind returns of special or indent orders, clearance or discontinued items, or products that have been opened, cut, used or installed." },
        { type: "p", text: "Batch, variation and availability issues. Where a concern arises about batch variation, matching or availability, we will look at it with you and, where relevant, with our supplier. We may offer a refund, credit, exchange or replacement. Which remedy we offer, if any, is at our discretion and may depend on our supplier's response - except where the Australian Consumer Law entitles you to a particular remedy, in which case that law applies." },
        { type: "p", text: "None of this limits your rights under the Australian Consumer Law." },
      ],
    },
    {
      id: "your-rights-under-the-australian-consumer-law",
      heading: "Your rights under the Australian Consumer Law",
      blocks: [
        { type: "p", text: "Our goods come with guarantees that cannot be excluded under the Australian Consumer Law. For a major failure with a product you are entitled to a replacement or refund, and to compensation for any other reasonably foreseeable loss or damage." },
        { type: "p", text: "For a problem that does not amount to a major failure, you are entitled to have the goods repaired or replaced within a reasonable time, or to a refund if that cannot be done." },
      ],
    },
    {
      id: "manufacturer-warranties",
      heading: "Manufacturer warranties",
      blocks: [
        { type: "p", text: "Where a product carries a manufacturer's warranty, we pass that warranty on to you and will help you make a claim under it. The terms, length and conditions of that warranty are set by the manufacturer, not by us." },
        { type: "p", text: "We do not offer any separate or additional warranty of our own beyond the manufacturer's warranty." },
        { type: "p", text: "Your rights under the Australian Consumer Law are separate, and are not limited by any manufacturer's warranty. The consumer guarantees apply for a reasonable period having regard to the nature of the product, the price paid and any statements made about it - and that period may be longer than the manufacturer's warranty period. A manufacturer's warranty is in addition to your rights under the Australian Consumer Law, not instead of them." },
      ],
    },
    {
      id: "warranty-and-product-claims",
      heading: "Warranty and product claims",
      blocks: [
        { type: "p", text: "If you believe a product is faulty, contact us as soon as you notice the issue and keep your proof of purchase. We may need to inspect the product, or refer it to the manufacturer, before resolving a claim. Please keep the product and, where you still have it, its packaging." },
        { type: "p", text: "Manufacturer warranties do not cover normal wear and tear, natural variation in the product, damage after delivery, or problems caused by incorrect installation, preparation, handling, cleaning or use." },
        { type: "p", text: "Packaging. Tiles are waterproof; their boxes and packaging are not. Cartons, shrink wrap and pallet packaging are exposed to moisture, handling and stacking during storage and transit, and can roughen, mark, stain or deteriorate without any effect at all on the product inside. Packaging is not part of the product you are buying, and marked or damaged packaging on its own is not a fault and is not a basis for a return or refund. If packaging damage suggests the product inside may also be affected, please open the boxes, check the product, and tell us within 48 hours." },
      ],
    },
    {
      id: "our-liability",
      heading: "Our liability",
      blocks: [
        { type: "p", text: "Nothing in these terms excludes, restricts or modifies any right, guarantee or remedy you have under the Australian Consumer Law or any other law that cannot be excluded." },
        { type: "p", text: "Subject to that, and to the extent the law allows:" },
        { type: "list", items: [
          "our liability for any product is limited, at our option, to replacing or resupplying the product, paying the cost of doing so, or refunding the price you paid",
          "we are not liable for installation or labour costs, including the cost of removing or re-laying product",
          "we are not liable for any indirect or consequential loss, or for loss of profit, revenue, contract or opportunity",
          "our total liability in connection with an order does not exceed the price you paid for that order",
        ] },
      ],
    },
    {
      id: "events-outside-our-control",
      heading: "Events outside our control",
      blocks: [
        { type: "p", text: "We are not liable for any failure or delay in supplying goods caused by something outside our reasonable control - including supplier or manufacturing failure, shipping, port, customs or freight delays, carrier failure, extreme weather, flood, fire, natural disaster, pandemic, industrial action, or failure of utilities or transport networks. Where such an event occurs we will tell you as soon as reasonably practicable and work with you on an alternative, a rescheduled supply, or a refund of amounts paid for goods we cannot supply." },
      ],
    },
    {
      id: "privacy",
      heading: "Privacy",
      blocks: [
        { type: "p", text: "We handle personal information in accordance with our Privacy Policy, available at onwoodtiles.com.au. It explains what we collect, why, who we share it with, how we use it for marketing, and how you can opt out, access or correct it." },
      ],
    },
    {
      id: "general",
      heading: "General",
      blocks: [
        { type: "list", items: [
          "If any part of these terms is found to be unenforceable, it is severed and the rest continues to apply.",
          "If we do not enforce a right, that is not a waiver of it.",
          "These terms, together with your quote or order confirmation, are the entire agreement between us about your order and replace any earlier discussion or representation.",
          "You may not assign your rights under these terms without our written consent. We may assign ours in connection with a sale or restructure of our business.",
          "Clauses 9, 13, 23, 24, 25 and this clause 28 survive completion of your order.",
          "These terms are governed by the laws of Queensland, Australia. You and we submit to the non-exclusive jurisdiction of the courts of Queensland and the courts entitled to hear appeals from them.",
        ] },
      ],
    },
    {
      id: "contact-us",
      heading: "Contact us",
      blocks: [
        { type: "p", text: "Questions about these terms or an order?" },
        { type: "p", text: "OnWood Tiles" },
        { type: "p", text: "Baringa QLD 4551" },
        { type: "p", text: "sales@onwoodtiles.com.au" },
        { type: "p", text: "07 5375 5853" },
        { type: "p", text: "ABN 41 522 687 021" },
      ],
    },
  ],
};
