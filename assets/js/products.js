/* ------------------------------------------------------------------
   PRODUCTS: edit prices, names and weights here.

   Every product has one or more "variants" (pack sizes / types):
     id      short unique id
     label   what the customer sees ("250 g", "Big · 100 bags")
     price   in rupees. Use null for "price to be confirmed" (shows, but can't be bought)
     weight  SHIPPING weight in grams (product + packing). Shipping = Rs 70 per started kg.
     est     true  = weight is only an ESTIMATE, to be confirmed by Veenu. Remove after confirming.

   Optional "About this product" extras, per product:
     video: "https://www.instagram.com/reel/XXXXXXXX/"      shows the Instagram video on the product page
     faq:   [ { q: "Question?", a: "Answer." }, ... ]         shows a question/answer list (Hinglish is fine)

   Extra product-page content (all optional):
     descHi    Hindi description (shown under the English one)
     features  list of short feature points
     includes  list of items in a kit
     note      a care tip / important note
   Variants can also have  was: <old price>  to show a crossed-out price.

   Product photos: drop files into assets/img/products/ named
     <product id>-1.jpg, <product id>-2.jpg, <product id>-3.jpg ...
   e.g. henna-powder-1.jpg. They appear automatically (placeholders show until then).
------------------------------------------------------------------- */

window.CATEGORIES = [
  { id: "kits",     name: "Kits & Bundles",      blurb: "Ready-made kits for beginners, students and portrait practice" },
  { id: "powder",   name: "Henna Powder",        blurb: "Henna powder in 250 g, 500 g and 1 kg packs" },
  { id: "oils",     name: "Oils",                blurb: "Mix oil, bride oil and clove essential oil" },
  { id: "cones",    name: "Red Henna Cones",     blurb: "Ready-to-use red henna cones" },
  { id: "sheets",   name: "Sheets & Bags",       blurb: "Cellophane sheets and piping bags" },
  { id: "tools",    name: "Tools & Accessories", blurb: "Pins, spatulas, stockings, pillow, tape and carbon paper" },
  { id: "practice", name: "Practice & Books",    blurb: "Acrylic practice hands, legs and drawing books" }
];

window.PRODUCTS = [
  /* ---------------------------- KITS ---------------------------- */
  {
    id: "beginner-kit", name: "Beginner Kit", category: "kits", featured: true,
    desc: "Start your mehndi journey with the Veenu Mehandi Beginner Kit. It has the essential products for mehndi practice, paste mixing and cone making, a convenient starter kit for beginners who want to learn and improve their skills.",
    descHi: "Veenu Mehandi Beginner Kit beginners ke liye specially curated hai. Is kit mein aapko mehndi practice aur cone making ke liye essential products milte hain, taaki aap apni practice easily start kar sakein aur basic mixology aur cone-making skills develop kar sakein.",
    includes: ["Henna Powder: 100 g (1 pc)", "Mix Oil: 50 ml (1 pc)", "Transparent Cellophane: 50 pcs", "Small Piping Bag: 5 pcs", "Mehndi Pin: 0.29 mm (1 pc)", "Tape Dispenser: 1 pc", "Tape: 1 pc", "Rubber Band: 1 pc", "Silicone Spatula: 1 pc", "Stocking: 1 pc"],
    features: ["Beginner friendly", "Perfect for mehndi practice", "Essential cone-making supplies", "Carefully selected products", "Great starter kit for aspiring mehndi artists"],
    variantLabel: "Kit",
    variants: [ { id: "kit", label: "Beginner Kit", price: 390, was: 415, weight: 450, est: true } ]
  },
  {
    id: "student-kit", name: "Student Kit", category: "kits", featured: true,
    desc: "The Veenu Mehandi Student Kit is designed for mehndi students who want to improve their skills and practise regularly. It includes essential products for henna paste preparation, mixology and cone making, an all-in-one kit to support your learning journey.",
    descHi: "Veenu Mehandi Student Kit specially students ke liye designed hai, jo apni mehndi skills ko improve karna aur professional level par practice karna chahte hain. Is kit mein henna paste preparation, mixology aur cone making ke liye essential products included hain.",
    includes: ["Henna Powder: 500 g (1 pc)", "Mix Oil: 100 ml (1 pc)", "Bride Oil: 100 ml (1 pc)", "Printed Cellophane: 100 pcs", "Transparent Cellophane: 50 pcs", "Mehndi Pins: 6 pcs (0.27, 0.29, 0.32 mm, set of 6)", "Small Piping Bags: 10 pcs", "Stocking: 1 pair", "Tape: 1 pc"],
    features: ["Specially designed for mehndi students", "Perfect for regular practice", "Essential mixology and cone-making supplies", "Multiple pin sizes for different detailing", "Carefully selected products", "Great value kit for learning and growth"],
    variantLabel: "Kit",
    variants: [ { id: "kit", label: "Student Kit", price: 795, was: 835, weight: 1000, est: true } ]
  },
  {
    id: "advance-student-kit", name: "Advance Student Kit", category: "kits", featured: true,
    desc: "The Veenu Mehandi Advance Student Kit is designed for students and mehndi artists who want to take their skills to the next level. It includes a wide range of essential supplies for regular practice, henna mixology and professional cone making.",
    descHi: "Veenu Mehandi Advance Student Kit specially students aur mehndi artists ke liye designed hai jo apni mehndi skills ko next level par le jaana chahte hain. Is kit mein regular practice, advanced mixology aur professional cone making ke liye aapko essential supplies milti hain.",
    includes: ["Henna Powder: 500 g (1 pc)", "Mix Oil: 100 ml (1 pc)", "Bride Oil: 100 ml (1 pc)", "Clove Oil: 50 ml (1 pc)", "Printed Cellophane: 100 pcs", "Transparent Cellophane: 50 pcs", "Frozen Cellophane: 100 pcs", "Big Piping Bags: 5 pcs", "Small Piping Bags: 10 pcs", "Mehndi Pins: 6 pcs (0.27, 0.29, 0.32 mm, set of 6)", "Stocking: 1 pair", "Tape: 1 pc"],
    features: ["Specially designed for advanced learning", "Wide range of cone-making supplies", "Three different pin sizes for various detailing", "Multiple cellophane options", "Essential oils for henna mixology", "Ideal for professional practice and growth"],
    variantLabel: "Kit",
    variants: [ { id: "kit", label: "Advance Student Kit", price: 999, was: 1120, weight: 1200, est: true } ]
  },
  {
    id: "portrait-kit", name: "Portrait Kit", category: "kits",
    desc: "The Veenu Mehandi Portrait Kit is designed for students and mehndi artists who want to learn and practise portrait mehndi designs. It includes essential tools for portrait tracing, transfer and shading practice, useful for beginners and professional artists alike.",
    descHi: "Veenu Mehandi Portrait Kit students aur mehndi artists ke liye designed hai jo portrait mehndi designs seekhna aur practice karna chahte hain. Is kit mein portrait tracing, transfer aur shading practice ke liye essential tools included hain. Beginners ke liye bhi useful hai aur professional artists apni portrait skills improve karne ke liye bhi use kar sakte hain.",
    includes: ["Portrait Printouts: 10 pages", "Portrait Gel: 1 pc", "Reusable Carbon Paper: 1/4 sheet", "Cloth Pencil: 1 pc", "Shading Brush: 1 pc"],
    features: ["Specially designed for portrait practice", "Easy design tracing and transfer", "Helpful for shading practice", "Reusable carbon paper", "Suitable for beginners and professionals", "Complete starter kit for portrait learning"],
    variantLabel: "Kit",
    variants: [ { id: "kit", label: "Portrait Kit", price: 99, was: 120, weight: 120, est: true } ]
  },
  {
    id: "henna-bundle", name: "Henna Bundle", category: "kits",
    desc: "The Veenu Mehandi Henna Bundle is a complete all-in-one kit, curated for mehndi students and professional artists. It has the essential products for mehndi practice, henna mixology, cone making and design development, a complete set whether you are just starting or improving your skills.",
    descHi: "Veenu Mehandi Henna Bundle ek complete all-in-one kit hai, jo mehndi students aur professional artists ke liye specially curated hai. Ismein aapko mehndi practice, henna mixology, cone making aur design development ke liye essential products milte hain. Chahe aap learning start kar rahe ho ya apni skills ko improve karna chahte ho, ye bundle aapke mehndi journey ke liye ek complete set hai.",
    includes: ["Henna Powder: 500 g (1 pc)", "Mix Oil: 100 ml (1 pc)", "Bride Oil: 100 ml (1 pc)", "Clove Oil: 50 ml (1 pc)", "Printed Cellophane: 100 pcs", "Transparent Cellophane: 50 pcs", "Frozen Cellophane: 100 pcs", "Big Piping Bags: 10 pcs", "Small Piping Bags: 10 pcs", "Mehndi Pins: 6 pcs (0.27, 0.29, 0.32 mm, set of 6)", "Stocking: 1 pair", "Tape: 1 pc", "Silicone Spatula: 1 pc", "A3 Sketch Book: 1 pc", "A6 Sketch Book: 1 pc", "Henna Pillow: 1 pc", "Acrylic Hand & Leg: 1 set"],
    features: ["Complete set for mehndi learning and practice"],
    variantLabel: "Kit",
    // CONFIRM WITH VEENU: bundle price was not in the screenshots. Put the price here to enable ordering.
    variants: [ { id: "kit", label: "Henna Bundle", price: null, weight: 2500, est: true } ]
  },

  /* ---------------------------- HENNA POWDER ---------------------------- */
  {
    id: "henna-powder", name: "Henna Powder", category: "powder", featured: true,
    desc: "Premium quality henna powder with a fine texture and pleasant fragrance. Perfect for smooth paste preparation and achieving beautiful, deep and rich henna stains. Shelf life: 8 to 10 months.",
    descHi: "हमारा Henna Powder बेहतरीन Quality का है। इसकी Fine Texture और अच्छी Fragrance इसे खास बनाती है। यह Smooth Paste तैयार करने और Beautiful, Deep & Rich Henna Colour पाने के लिए एक बेहतरीन विकल्प है। सही तरीके से इस्तेमाल करने पर यह आपको Excellent Results देता है।",
    features: ["Fine texture and pleasant fragrance", "Smooth paste preparation", "Deep and rich henna colour", "Shelf life: 8 to 10 months (stored properly)"],
    variantLabel: "Pack size",
    variants: [
      { id: "250g", label: "250 g", price: 155, weight: 260 },
      { id: "500g", label: "500 g", price: 255, weight: 510 },
      { id: "1kg",  label: "1 kg",  price: 440, weight: 1000 }
    ]
  },

  /* ---------------------------- OILS ---------------------------- */
  {
    id: "mix-oil", name: "Mix Oil", category: "oils", featured: true,
    desc: "A great choice for mehndi practice. Helps cones glide smoothly without clogging and gives designs a beautiful shine for photos and videos. Not recommended for client applications, as colour results may vary and the stain may fade faster.",
    descHi: "Henna Mix Oil खासतौर पर Mehndi Practice के लिए एक बेहतरीन विकल्प है। इससे Cone Smooth चलता है, मेहंदी अटकती नहीं है और Practice करना आसान होता है। यह Photos और Videos में Mehndi को अच्छी Shine देता है, जिससे आपके Designs और भी खूबसूरत दिखाई देते हैं। यह Oil Practice के लिए Recommended है। Client Application के लिए हम इसे Recommend नहीं करते, क्योंकि इससे मिलने वाले Colour की कोई निश्चित Guarantee नहीं है और इसका Stain जल्दी Fade भी हो सकता है।",
    features: ["Cones glide smoothly without clogging", "Beautiful shine in photos and videos", "Best for: practice, photography and video shoots"],
    variantLabel: "Bottle size",
    variants: [
      { id: "100ml", label: "100 ml", price: 130,  weight: 110 },
      { id: "500ml", label: "500 ml", price: 590,  weight: 540 },
      // CONFIRM WITH VEENU: 1 L price was sent as 1640, the same as Bride Oil 1 L
      { id: "1l",    label: "1 litre", price: 1640, weight: 1060 }
    ]
  },
  {
    id: "bride-oil", name: "Bride Oil", category: "oils", featured: true,
    desc: "Bride Oil works beautifully with henna powder to achieve a rich and deep henna stain. Recommended ratio: 40 to 45 ml per 100 g of henna powder. For best results, add the oil after the henna paste has completed its dye release; you can also use it earlier, depending on your mixing technique. Shelf life: 6 to 8 months.",
    descHi: "Bride Oil को Henna Powder के साथ इस्तेमाल करने पर बहुत अच्छा और गहरा Colour मिलता है। यह Practice के साथ-साथ बेहतर Henna Stain पाने के लिए भी एक अच्छा विकल्प है। Recommended Mixing Ratio: 100 ग्राम Henna Powder में लगभग 40–45 ml Bride Oil इस्तेमाल करें। बेहतर परिणाम के लिए Henna Paste को Dye Release होने के बाद Rest देने के बाद Oil मिलाकर इस्तेमाल करें। Shelf Life: 6–8 Months।",
    features: ["Recommended ratio: 40 to 45 ml per 100 g henna powder", "Rich, deep henna colour", "Shelf life: 6 to 8 months"],
    variantLabel: "Bottle size",
    variants: [
      { id: "100ml", label: "100 ml", price: 190,  weight: 110 },
      { id: "500ml", label: "500 ml", price: 860,  weight: 540 },
      { id: "1l",    label: "1 litre", price: 1640, weight: 1060 }
    ]
  },
  {
    id: "clove-essential-oil", featured: true, name: "Clove Essential Oil", category: "oils",
    desc: "Clove essential oil in a 50 ml bottle.",
    variantLabel: "Bottle size",
    variants: [
      { id: "50ml", label: "50 ml", price: 180, weight: 60 }
    ]
  },

  /* ---------------------------- RED HENNA ---------------------------- */
  {
    id: "red-henna-cone", name: "Red Henna Cone", category: "cones",
    desc: "Red Henna is a chemical-based product that gives an instant red colour. It is not natural henna. Transfer the paste from the tube into a piping bag, fill your cone and use it normally. For a thinner consistency, add about one spoon of water to the paste in a bowl, whisk well and use.",
    descHi: "Red Henna एक Chemical-Based Product है, Natural Henna नहीं है। यह लगाने के तुरंत बाद Red Colour देता है। हम इसे स्वयं भी इस्तेमाल करते हैं, लेकिन हर व्यक्ति की Skin अलग होती है। इसलिए अगर आपको किसी तरह की Allergy या Sensitive Skin की समस्या है, तो इस्तेमाल करने से पहले Patch Test जरूर करें।",
    features: ["Instant red colour", "Chemical-based, not natural henna", "Tube paste goes straight into a piping bag"],
    note: "Always do a patch test before use, especially if you have sensitive skin or a history of allergies.",
    variantLabel: "Option",
    // CONFIRM WITH VEENU: price and pack size for red henna cones were not in the screenshots.
    variants: [ { id: "cone", label: "Red henna cone", price: null, weight: 60, est: true } ]
  },

  /* ---------------------------- SHEETS & BAGS ---------------------------- */
  {
    id: "printed-cellophane", name: "Printed Cellophane Sheets", category: "sheets", featured: true,
    desc: "Premium quality printed cellophane sheets, machine pre-cut in 5 x 7 inches with clean, sharp edges. Easy to use and perfect for making smooth, well-shaped mehndi cones. Available in different printed designs.",
    descHi: "ये Premium Quality Cellophane Sheets हैं, जो 5 × 7 इंच Size में आती हैं। सभी Sheets मशीन से Pre-Cut की गई हैं, जिससे इनके Edges साफ और Sharp रहते हैं। इन Sheets से आप आसानी से Smooth और अच्छी Mehndi Cones बना सकते हैं। हर Sheet पर अलग-अलग Printed Designs मिलते हैं, जो इन्हें और भी खास बनाते हैं।",
    features: ["Premium quality cellophane", "Size: 5 x 7 inches", "Machine pre-cut sheets", "Sharp and clean edges", "Different printed designs", "Easy to use for cone making"],
    variantLabel: "Pack",
    variants: [ { id: "print-100", label: "100 sheets", price: 40, weight: 100, est: true } ]
  },
  {
    id: "frozen-cellophane", name: "Frozen Cellophane Sheets (35 micron)", category: "sheets",
    desc: "Thick and durable 35-micron cellophane sheets in 5 x 7 inches. Ideal for those who prefer thicker cones. Suitable for both practice and selling, with better cone storage life.",
    descHi: "Frozen Cellophane Sheets 35 Micron Thickness में आती हैं और इनका Size 5 × 7 Inches होता है। ये Normal Cellophane Sheets के मुकाबले थोड़ी मोटी होती हैं। अगर आपको मोटी Cellophane से Cone बनाना पसंद है, तो ये आपके लिए अच्छा विकल्प है। आप इन्हें Mehndi Practice के साथ-साथ Selling Purpose के लिए भी इस्तेमाल कर सकते हैं। इनसे बनी Cones की Shelf Life भी सामान्य Cellophane की तुलना में थोड़ी बेहतर रहती है।",
    features: ["35 micron thickness", "Size: 5 x 7 inches", "Thick and durable material", "Suitable for practice and selling", "Better cone storage"],
    variantLabel: "Pack",
    variants: [ { id: "frozen-100", label: "100 sheets", price: 80, weight: 150, est: true } ]
  },
  {
    id: "transparent-cellophane", name: "Transparent Cellophane Sheets", category: "sheets",
    desc: "Plain and transparent cellophane sheets with no printed designs. Made with 25-micron thickness and machine-cut for clean, sharp edges. Easy to use and ideal for daily mehndi cone-making practice.",
    descHi: "Transparent Cellophane Sheets, Printed Cellophane का ही एक दूसरा विकल्प है। ये पूरी तरह Plain और Transparent होती हैं, इनमें किसी तरह का कोई Print नहीं होता। ये 25 Micron Thickness में आती हैं और Machine Pre-Cut होती हैं, जिससे इनके Edges साफ और Sharp रहते हैं। इनसे आप आसानी से अच्छी Mehndi Cones बना सकते हैं। खासतौर पर Daily Practice के लिए ये एक बेहतरीन विकल्प है।",
    features: ["Plain and transparent sheets", "25 micron thickness", "Machine pre-cut", "Sharp and clean edges", "Ideal for daily practice"],
    variantLabel: "Pack",
    variants: [ { id: "transparent-500", label: "500 sheets", price: 170, weight: 400, est: true } ]
  },
  {
    id: "piping-bags", featured: true, name: "Piping Bags", category: "sheets",
    desc: "High-quality, durable piping bags in Small and Big sizes, made with strong material to prevent tearing during regular use. Small: suitable for up to 50 g of henna powder. Big: suitable for more than 50 g of henna powder.",
    descHi: "हमारे Piping Bags Small और Big दोनों Sizes में Available हैं। ये अच्छी Quality और मजबूत Material से बने हैं, जिससे आसानी से फटते नहीं हैं और लंबे समय तक इस्तेमाल किए जा सकते हैं। Small Piping Bag: 50 ग्राम तक Henna Powder के लिए उपयुक्त। Big Piping Bag: 50 ग्राम से ज्यादा Henna Powder के लिए इस्तेमाल करें। अपनी जरूरत के अनुसार Size चुनें और आसानी से Henna Paste तैयार करें।",
    features: ["Small: up to 50 g of henna powder", "Big: more than 50 g of henna powder", "Strong, tear-resistant material"],
    variantLabel: "Size & pack",
    variants: [
      { id: "small-10",  label: "Small · 10 bags",  price: 20,  weight: 20,  est: true },
      { id: "small-100", label: "Small · 100 bags", price: 120, weight: 120, est: true },
      { id: "big-10",    label: "Big · 10 bags",    price: 25,  weight: 30,  est: true },
      { id: "big-100",   label: "Big · 100 bags",   price: 150, weight: 200, est: true }
    ]
  },

  /* ---------------------------- TOOLS ---------------------------- */
  {
    id: "mehandi-pins", featured: true, name: "Mehandi Pins", category: "tools",
    desc: "Mehndi cone pins in three sizes for different detailing needs. 0.27 mm (#00): best for figures and fine detailing. 0.29 mm (#1): ideal for overall mehndi work. 0.32 mm (#2): best for filling and bold designs.",
    descHi: "Mehndi Cone Pins अलग-अलग Designs और Detailing के लिए 3 Sizes में उपलब्ध हैं। 0.27 mm (#00): Figure और Fine Detailing के लिए Best। 0.29 mm (#1): Overall Mehndi Work के लिए Best। 0.32 mm (#2): Filling और Bold Designs के लिए Best। अपनी Mehndi Technique और Design Requirement के अनुसार सही Pin Size चुनें।",
    features: ["0.27 mm (#00): figures and fine detailing", "0.29 mm (#1): overall mehndi work", "0.32 mm (#2): filling and bold designs"],
    variantLabel: "Pack",
    extra: { label: "Pin size", values: ["0.27", "0.29", "0.32"] },
    variants: [
      { id: "5",   label: "5 pins",   price: 40,  weight: 10,  est: true },
      { id: "100", label: "100 pins", price: 550, weight: 120, est: true }
    ]
  },
  {
    id: "silicone-spatula", name: "Silicone Spatula", category: "tools",
    desc: "A useful tool for mixing henna paste. It helps mix the paste easily and collect it from the sides of the bowl. Small (7 inches): suitable for up to 70 g of henna powder. Big (9+ inches): suitable for more than 70 g of henna powder.",
    descHi: "Mehndi paste mixing ke liye ek useful tool. Iski help se aap henna paste ko easily mix kar sakte hain aur bowl ke corners se paste bhi easily collect kar sakte hain. Easy to handle aur comfortable to use. Small Spatula (7 Inches): 70g tak henna powder mix karne ke liye suitable. Big Spatula (9+ Inches): 70g se zyada henna powder mix karne ke liye suitable.",
    features: ["Small (7 inches): up to 70 g of henna powder", "Big (9+ inches): more than 70 g of henna powder", "Easy to use and ideal for everyday mixology"],
    variantLabel: "Size",
    variants: [
      { id: "small", label: "Small (7 in)", price: 70, weight: 40, est: true },
      { id: "big",   label: "Big (9+ in)",  price: 90, weight: 60, est: true }
    ]
  },
  {
    id: "stockings", name: "Stockings (Pair)", category: "tools",
    desc: "Available in two sizes, Small and Big. Choose the size to match your henna powder quantity. The small stocking is suitable for about 50 g of henna powder and can be used with a small piping bag. Use the big stocking for larger quantities.",
    descHi: "Stocking दो Sizes में Available हैं, Small और Big। आप अपनी Henna Powder की Quantity के अनुसार सही Size चुनें। Small Stocking: लगभग 50 ग्राम Henna Powder के लिए उपयुक्त। इसे Small Piping Bag के साथ इस्तेमाल कर सकते हैं। Big Stocking: 50 ग्राम से ज्यादा Henna Powder के लिए इस्तेमाल करें।",
    features: ["Small: about 50 g of henna powder", "Big: more than 50 g of henna powder"],
    variantLabel: "Size",
    variants: [
      { id: "small", label: "Small pair", price: 30, weight: 40, est: true },
      { id: "big",   label: "Big pair",   price: 40, weight: 60, est: true }
    ]
  },
  {
    id: "henna-pillow", name: "Henna Pillow", category: "tools", featured: true,
    desc: "A comfortable and stylish henna pillow, available in multiple colours. It gives excellent hand support during mehndi application and adds a professional look to your setup. It also works beautifully as a background prop for photos and videos. Size: 12 x 18 inches. Washable fabric.",
    descHi: "Henna Pillow अलग-अलग Colours में Available है। यह Mehndi लगाते समय Hand को अच्छा Support देता है, जिससे Artist और Client दोनों को आराम मिलता है। इसका Professional Look आपके Mehndi Setup को और भी खूबसूरत बनाता है। Photos और Videos के दौरान इसे Background में भी इस्तेमाल कर सकते हैं। Size: 12 × 18 Inches। इसका Fabric Washable है, इसलिए आप इसे आसानी से धोकर दोबारा इस्तेमाल कर सकते हैं।",
    features: ["Available in multiple colours", "Comfortable hand support", "Professional look", "Ideal for mehndi photography and videos", "Washable fabric", "Size: 12 x 18 inches"],
    variantLabel: "Option",
    variants: [
      { id: "standard", label: "Henna pillow", price: 280, weight: 350, est: true }
    ]
  },
  {
    id: "tape-dispenser", name: "Tape & Tape Dispenser", category: "tools",
    desc: "A tape dispenser makes tape cutting and handling easier during henna cone making. It allows quick and convenient access to tape, making the cone-making process smoother. Easy to use and ideal for everyday use.",
    descHi: "Tape Dispenser cone making ke time tape ko easily cut aur use karne mein help karta hai. Iski help se aap tape ko quickly dispense kar sakte hain, jisse cone making ka process easy aur convenient ho jata hai. Easy to use aur useful for everyday henna cone making.",
    variantLabel: "Option",
    variants: [
      { id: "dispenser", label: "Tape dispenser (small)", price: 65, weight: 150, est: true },
      { id: "tape-2",    label: "Tape · pack of 2",       price: 10, weight: 40,  est: true }
    ]
  },
  {
    id: "tattoo-carbon-paper", name: "Tattoo Carbon Paper", category: "tools",
    desc: "Tattoo carbon paper is useful for transferring mehndi designs onto the skin. It helps you trace designs easily and neatly without drawing them freehand. Reusable, easy to use and suitable for both beginners and professional mehndi artists. Available in A4 and A3 size.",
    descHi: "Tattoo Carbon Paper mehndi designs ko hand par easily trace karne ke liye useful hai. Iski help se aap designs ko neatly transfer kar sakte hain, jisse freehand drawing ki zarurat kam ho jati hai. Reusable aur easy to use. Beginners aur professional mehndi artists dono ke liye helpful.",
    features: ["Easy design tracing and transfer", "Reusable", "For beginners and professionals", "Available in A4 and A3 size"],
    variantLabel: "Option",
    // CONFIRM WITH VEENU: price and sheet counts for tattoo carbon paper were not in the screenshots.
    variants: [
      { id: "a4", label: "A4 size", price: null, weight: 60,  est: true },
      { id: "a3", label: "A3 size", price: null, weight: 100, est: true }
    ]
  },

  /* ---------------------------- PRACTICE & BOOKS ---------------------------- */
  {
    id: "acrylic-practice", name: "Acrylic Practice Hand & Leg", category: "practice", featured: true,
    desc: "Acrylic hand and leg practice models designed for regular mehndi practice. Acrylic hand: 4 mm thick, strong and durable, with an 18-inch customised size; ideal for figures, portraits and designs up to the elbow. Acrylic leg: 2 mm thick, standard size, a strong finish for regular practice.",
    descHi: "हमारे Acrylic Hand और Leg Practice Models अच्छी Quality के हैं और Mehndi Practice के लिए बनाए गए हैं। Acrylic Hand: 4 mm Thickness, जिससे यह मजबूत रहता है और जल्दी टूटता या Bend नहीं होता। 18 Inches का Customised Size। Figure और Portrait से लेकर Elbow तक की Mehndi आसानी से Practice कर सकते हैं। Acrylic Leg: 2 mm Thickness, Normal Size, Mehndi Practice के लिए अच्छी Quality और मजबूत Finish।",
    features: ["Hand: 4 mm thick, 18-inch customised size", "Leg: 2 mm thick, normal size", "Practise figures, portraits and elbow-length designs"],
    note: "Avoid applying mehndi directly on the acrylic hand, as it may stick or leave stains. Instead, trace the hand outline on paper and practise on it.",
    variantLabel: "Type",
    variants: [
      { id: "hand-big",   label: "Big acrylic hand",   price: 160, weight: 250, est: true },
      { id: "hand-small", label: "Small acrylic hand", price: 120, weight: 150, est: true },
      { id: "leg",        label: "Acrylic leg",        price: 120, weight: 300, est: true }
    ]
  },
  {
    id: "mehandi-book", name: "Mehandi Drawing Book", category: "practice",
    desc: "Drawing books for mehndi practice in three sizes. A6: compact, thick paper, no butter paper, made for figure practice. A4: thick, smooth pages with butter paper between every page so oil and colour do not transfer. A3: large practice space for full-hand designs and detailed compositions.",
    descHi: "A6 Drawing Book एक छोटी Drawing Book है, जो खासतौर पर Figure Practice के लिए बनाई गई है। इसमें Butter Paper नहीं होता, बल्कि Thick Paper का इस्तेमाल किया गया है। A4 Drawing Book में Thick और Smooth Quality के Pages हैं और हर Page के बीच Butter Paper लगा है, जिससे Oil या Colour अगले Page को खराब नहीं करता। A3 Drawing Book का Size A4 से बड़ा होता है। यह खासतौर पर Full Hand Mehndi Designs की Practice के लिए बहुत अच्छा विकल्प है।",
    features: ["A6: compact, thick paper, no butter paper, for figure practice", "A4: thick, smooth pages with butter paper between pages", "A3: large size for full-hand designs"],
    variantLabel: "Size",
    variants: [
      { id: "a6", label: "A6", price: 50,   weight: 100, est: true },
      // CONFIRM WITH VEENU: A4 price was sent as "19p". Put the price here (e.g. 190) to enable it.
      { id: "a4", label: "A4", price: null, weight: 300, est: true },
      { id: "a3", label: "A3", price: 285,  weight: 600, est: true }
    ]
  }
];
