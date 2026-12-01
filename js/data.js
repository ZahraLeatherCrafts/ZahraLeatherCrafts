/**
 * Zahra Leather Crafts - Data & Bilingual Dictionary
 * Alexandria, Egypt
 */

const SITE_CONFIG = {
  brandName_en: "Zahra Leather Crafts",
  brandName_ar: "زهرة للمصنوعات الجلدية",
  location_en: "Alexandria, Egypt",
  location_ar: "الإسكندرية، مصر",
  whatsappNumber: "+20 1014954900",
  whatsappDigits: "201014954900",
  instagramHandle: "@zahraleathercrafts",
  instagramUrl: "https://instagram.com",
  facebookUrl: "https://www.facebook.com/share/1SV4WyKLzf/",
  currency_en: "EGP",
  currency_ar: "ج.م",
};

const CATEGORIES = [
  {
    id: "bags",
    slug: "bags",
    name_en: "Crossbody & Bags",
    name_ar: "حقائب",
    description_en: "Artisanal shoulder bags, backpacks and totes tailored from full-grain leather.",
    description_ar: "حقائب كتف وظهر وتوت يدوية الصنع من أجود أنواع الجلود الطبيعية.",
    image: "assets/images/placeholder-category-bags.jpg",
    count: 15
  },
  {
    id: "wallets",
    slug: "wallets",
    name_en: "Wallets & Cardholders",
    name_ar: "محافظ وحوامل بطاقات",
    description_en: "Sleek bifold wallets and slim minimalist cardholders with stamped initials.",
    description_ar: "محافظ ثنائية الطي وحوامل بطاقات رفيعة مع حفر الحروف والأسماء.",
    image: "assets/images/placeholder-category-wallets.jpg",
    count: 9
  },
  {
    id: "passports",
    slug: "passports",
    name_en: "Passport Holders",
    name_ar: "أغلفة جوازات السفر",
    description_en: "Heritage travel covers with custom Arabic calligraphy and gold foil stamping.",
    description_ar: "أغلفة سفر تراثية راقية بتطريز وحفر الخط العربي والرقائق الذهبية.",
    image: "assets/images/placeholder-category-passports.jpg",
    count: 6
  },
  {
    id: "belts",
    slug: "belts",
    name_en: "Handcrafted Belts",
    name_ar: "أحزمة جلد طبيعي",
    description_en: "Full-grain thick leather belts with solid brushed antique brass buckles.",
    description_ar: "أحزمة متينة من الجلد السميك الفاخر بإبزيم نحاسي كلاسيكي عتيق.",
    image: "assets/images/placeholder-category-belts.jpg",
    count: 5
  },
  {
    id: "quran",
    slug: "quran",
    name_en: "Quran Covers",
    name_ar: "أغلفة المصحف الشريف",
    description_en: "Hand-embossed genuine leather covers featuring intricate Islamic Arabesque motifs.",
    description_ar: "أغلفة جلدية فاخرة محفورة يدويًا بنقوش إسلامية وزخارف أرابيسك أصيلة.",
    image: "assets/images/placeholder-category-quran.jpg",
    count: 2
  },
  {
    id: "custom",
    slug: "custom",
    name_en: "Custom Orders",
    name_ar: "طلبات خاصة وتطريز",
    description_en: "Bespoke gifts, custom dimensions, personalized calligraphy & corporate gifts.",
    description_ar: "تفصيل مخصص بالكامل، هدايا راقية، حفر أسماء وعبارات وخط عربي حسب الطلب.",
    image: "assets/images/placeholder-category-custom.jpg",
    count: "Bespoke"
  }
];

let PRODUCTS = [
  {
    id: "prod-symphony-crossbody-01",
    category: "bags",
    additionalCategories: ["bags", "custom"],
    name_en: "Symphony Travel Bespoke Leather Crossbody Bag",
    name_ar: "حقيبة كروس جلدية مخصصة — سيمفوني ترافيل",
    price: 1650,
    isCustomizable: true,
    isFeatured: true,
    tag_en: "Custom Order • Gold-Engraved Logo",
    tag_ar: "طلب خاص • نقش ذهبي للشعار",
    image: "assets/images/product-symphony-crossbody-01.jpg",
    gallery: [
      "assets/images/product-symphony-crossbody-01.jpg",
      "assets/images/product-symphony-crossbody-02.jpg",
      "assets/images/product-symphony-crossbody-03.jpg"
    ],
    description_en: "A distinguished bespoke crossbody messenger bag handcrafted from rich cognac brown full-grain leather. Originally commissioned as a custom corporate gift for Symphony Travel, this structured bag features a large front flap with an antique brass buckle strap, decorative brass stud and leaf motif details, reinforced corner protectors, a back exterior zip pocket, and an adjustable waxed-thread saddle-stitched strap. The 'Symphony Travel' name is elegantly gold-engraved on the lower front — a testament to Zahra's custom branding craftsmanship.",
    description_ar: "حقيبة كروس مسنجر استثنائية صُنعت كطلب خاص مصنوعة يدويًا من جلد بقر طبيعي فاخر بلون بني كونياك دافئ. نُفذت أصلاً كهدية مؤسسية مخصصة لشركة Symphony Travel، وتتميز بغطاء أمامي كبير مع حزام إبزيم نحاسي عتيق، وزخارف أزرار نحاسية ذهبية وتصميم ورق مميز، ومقويات زوايا جلدية، وجيب خلفي خارجي بسحاب، وحزام جلدي مخيط بغرزة سراجة ومشمع قابل للتعديل. يحمل اسم 'Symphony Travel' منقوشاً بالذهب على الجهة الأمامية السفلية — شهادة على حرفية زهرة في الطباعة المؤسسية المخصصة.",
    dimensions_en: "28 cm x 24 cm x 8 cm",
    dimensions_ar: "٢٨ سم × ٢٤ سم × ٨ سم",
    material_en: "100% Genuine Full-Grain Cognac Leather, Antique Brass Hardware, Waxed Saddle Stitching",
    material_ar: "جلد طبيعي كونياك فاخر ١٠٠٪، إكسسوارات نحاسية عتيقة، خياطة سراجة بخيوط مشمعة",
    customizationNote_en: "Fully bespoke: customize dimensions, leather color, company logo or name gold-engraving, and internal compartment layout.",
    customizationNote_ar: "تفصيل مخصص بالكامل: يمكن تعديل المقاسات، لون الجلد، نقش لوجو الشركة أو الاسم بالذهب، وتخصيص تقسيم الأقسام الداخلية."
  },
  {
    id: "prod-classic-crossbody-01",
    category: "bags",
    name_en: "Classic Leather Crossbody Bag",
    name_ar: "حقيبة كروس جلد كلاسيك",
    price: 1650,
    isCustomizable: true,
    isFeatured: true,
    tag_en: "Full-Grain Leather • Antique Brass",
    tag_ar: "جلد طبيعي كامل • إكسسوارات نحاسية عتيقة",
    image: "assets/images/product-classic-crossbody-01.jpg",
    gallery: [
      "assets/images/product-classic-crossbody-01.jpg",
      "assets/images/product-classic-crossbody-02.jpg",
      "assets/images/product-classic-crossbody-03.jpg",
      "assets/images/product-classic-crossbody-04.jpg",
      "assets/images/product-classic-crossbody-05.jpg"
    ],
    description_en: "A beautifully crafted full-grain leather crossbody bag in rich cognac brown, featuring a structured front flap with an antique brass buckle closure. Handstitched with precision saddle stitching throughout, this compact yet spacious bag offers a roomy main compartment, an interior front pocket secured by a brass snap button, and a back exterior zip pocket with a solid brass zipper. The adjustable strap ensures all-day comfort. A timeless everyday companion that ages gracefully with character.",
    description_ar: "حقيبة كروس جلدية مصنوعة يدويًا من أجود أنواع الجلد الطبيعي الكامل بلون بني كونياك دافئ. تتميز بغطاء أمامي مهيكل مع إبزيم نحاسي عتيق أنيق، وخياطة سراجة يدوية محكمة في جميع أنحاء الحقيبة. تمنحك فراغًا رحبًا داخليًا وجيبًا أماميًا مثبتًا بزر نحاسي، بالإضافة إلى جيب خلفي بسحاب نحاسي صلب. الحزام قابل للتعديل لراحة طول النهار. رفيق يومي خالد يكتسب طابعًا مميزًا مع الاستخدام.",
    dimensions_en: "22 cm x 25 cm x 9 cm",
    dimensions_ar: "٢٢ سم × ٢٥ سم × ٩ سم",
    material_en: "100% Genuine Full-Grain Cognac Leather, Antique Brass Hardware, Hand Saddle Stitching",
    material_ar: "جلد طبيعي كونياك فاخر ١٠٠٪، إكسسوارات نحاسية عتيقة، خياطة سراجة يدوية",
    customizationNote_en: "Available in custom colors. Can be personalized with engraved initials or name.",
    customizationNote_ar: "متوفرة بألوان مخصصة. يمكن تخصيصها بحفر الحروف الأولى أو الاسم."
  },
  {
    id: "prod-bag-01",
    category: "bags",
    name_en: "Mandala Heritage Crossbody Bag",
    name_ar: "حقيبة كروس ماندالا التراثية",
    price: 1450,
    isCustomizable: true,
    isFeatured: false,
    tag_en: "Hand-Painted • Customizable",
    tag_ar: "رسم يدوي • قابل للتخصيص",
    image: "assets/images/placeholder-product-bag-01.jpg",
    gallery: [
      "assets/images/placeholder-product-bag-01.jpg",
      "assets/images/placeholder-hero.jpg",
      "assets/images/placeholder-category-bags.jpg"
    ],
    description_en: "Our signature artisanal crossbody bag crafted from supple vegetable-tanned cowhide. Features delicate hand-painted turquoise and mustard mandala floral details in the corner, solid antique brass hardware, and an adjustable shoulder strap.",
    description_ar: "حقيبة الكتف التراثية المميزة من زهرة، مصنوعة يدويًا من جلد البقر الطبيعي المدبوغ نباتيًا. تتميز بزخرفة ماندالا نباتية مرسومة يدويًا بدرجات الفيروزي والخردلي مع إبزيم نحاسي عتيق وحزام قابل للتعديل.",
    dimensions_en: "23 cm x 20 cm x 7.5 cm",
    dimensions_ar: "٢٣ سم × ٢٠ سم × ٧.٥ سم",
    material_en: "100% Genuine Full-Grain Egyptian Cowhide Leather",
    material_ar: "جلد بقر مصري طبيعي ١٠٠٪ مدبوغ نباتياً بالكامل",
    customizationNote_en: "Available with custom embossed initials, name tag, or personalized hand-painted colors.",
    customizationNote_ar: "إمكانية حفر الاسم أو الحروف الأولى أو اختيار ألوان الزخرفة اليدوية حسب رغبتك."
  },
  {
    id: "prod-wallet-01",
    category: "wallets",
    name_en: "Croco Leather Cardholder & Beaded Tassel Wristlet",
    name_ar: "حامل بطاقات جلد تمساح فاخر مع إسوارة وشرابة مطرزة",
    price: 490,
    isCustomizable: true,
    isFeatured: true,
    tag_en: "Genuine Croco Leather • Beaded Wristlet",
    tag_ar: "جلد تمساح طبيعي • إسوارة خرز أنيقة",
    image: "assets/images/product-croco-cardholder-01.jpg",
    gallery: [
      "assets/images/product-croco-cardholder-01.jpg",
      "assets/images/product-croco-cardholder-02.jpg",
      "assets/images/product-croco-cardholder-03.jpg",
      "assets/images/product-croco-cardholder-04.jpg"
    ],
    description_en: "Handcrafted luxury cardholder tailored from genuine leather with an elegant crocodile-embossed texture. Features multiple front and back quick-access card slots, a secure snap-button strap, a side-zip cash & coin compartment, and a hand-detailed golden leaf accent. Each piece includes a matching handcrafted beaded wristlet charm with genuine leather tassel and brass ring clasp. Available in 5 exquisite artisan colors: Burgundy, Champagne Beige, Turquoise, Royal Purple, and Pastel Lilac.",
    description_ar: "حامل بطاقات فاخر ومدمج مصنوع يدويًا من الجلد الطبيعي الممتاز بنقشة جلد التمساح (Croco Pattern) الأنيقة. يحتوي على فتحات متعددة للبطاقات البنكية والهوية مع حزام قفل بزر كبس معدني، وجيب جانبي بسحاب للعملات والنقود، ولمسة فنية لورقة شجر ذهبية دقيقة. يأتي كل حامل بطاقات مع إسوارة معصم يدوية من الخرز المتناسق وشرابة جلدية فاخرة وحلقة مفاتيح نحاسية. متوفر بـ ٥ ألوان ساحرة: نبيتي، بيج شامبين، تركواز، بنفسجي ملكي، ولافندر فاتح.",
    dimensions_en: "11.5 cm x 8.5 cm (Ultra-slim pocket & purse profile)",
    dimensions_ar: "١١.٥ سم × ٨.٥ سم (تصميم نحيف مريح للجيب والحقيبة)",
    material_en: "Full-Grain Croco-Embossed Cowhide Leather, Antique Gold Hardware & Hand-Strung Beaded Wristlet",
    material_ar: "جلد طبيعي فاخر بنقش التمساح، إكسسوارات ذهبية عتيقة وإسوارة خرز يدوي",
    customizationNote_en: "Choose your favorite colorway: Burgundy, Beige, Turquoise, Purple, or Lilac. Personalized initials embossing available upon request.",
    customizationNote_ar: "اختر لونك المفضل: نبيتي، بيج، تركواز، بنفسجي، أو لافندر. إمكانية حفر الأحرف الأولى أو الأسماء حسب الطلب."
  },
  {
    id: "prod-passport-01",
    category: "passports",
    name_en: "Al-Rehla Calligraphy Passport Holder",
    name_ar: "غلاف جواز السفر بخط الثلث العربي (الرحلة)",
    price: 520,
    isCustomizable: true,
    isFeatured: true,
    tag_en: "Arabic Calligraphy • Best Gift",
    tag_ar: "خط عربي أصيل • أجمل هدية",
    image: "assets/images/placeholder-product-passport-01.jpg",
    gallery: [
      "assets/images/placeholder-product-passport-01.jpg",
      "assets/images/placeholder-category-passports.jpg"
    ],
    description_en: "A refined travel companion embossed with intricate Arabic calligraphy in antique gold foil. Fitted with a secure brass stud strap, dual passport slots, and card compartments.",
    description_ar: "غلاف سفر أنيق وعصري مزين بخط عربي فاخر ورقائق ذهبية عتيقة. مزود بحزام أمان بإبزيم نحاسي ومساحة لجوازين وبطاقات السفر.",
    dimensions_en: "14.5 cm x 10.5 cm",
    dimensions_ar: "١٤.٥ سم × ١٠.٥ سم",
    material_en: "Smooth Full-Grain Tan Leather & Brass Button",
    material_ar: "جلد طبيعي تان فاخر ناعم مع زر إغلاق نحاسي صلب",
    customizationNote_en: "Custom Arabic calligraphy names, quotes, or personalized travel dates available.",
    customizationNote_ar: "يمكن حفر اسمك بالخط العربي الديواني أو الثلث أو عبارة سفر خاصة."
  },
  {
    id: "prod-passport-hieroglyphic-01",
    category: "passports",
    name_en: "Pharaonic Hieroglyphic Leather Passport Holder",
    name_ar: "غلاف جواز سفر فرعوني بالنقوش الهيروغليفية من الجلد الطبيعي",
    price: 560,
    isCustomizable: true,
    isFeatured: true,
    tag_en: "Ancient Hieroglyphic Engraving • Full-Grain Leather",
    tag_ar: "نقوش هيروغليفية فرعونية • جلد طبيعي فاخر",
    image: "assets/images/product-hieroglyphic-passport-01.jpg",
    gallery: [
      "assets/images/product-hieroglyphic-passport-01.jpg",
      "assets/images/product-hieroglyphic-passport-02.jpg"
    ],
    description_en: "A heritage handcrafted passport cover made from rich cognac tan vegetable-tanned leather. Featuring authentic Ancient Egyptian hieroglyphic inscriptions deeply engraved across the exterior, hand-stitched durable borders, internal card slots, cash slip compartment, and a secure snap-button closure strap. Perfect travel companion celebrating Egyptian civilization and artisanal craftsmanship.",
    description_ar: "غلاف جواز سفر تراثي فاخر مصنوع يدويًا من جلد البقر الطبيعي المدبوغ نباتيًا بلون تان هافان دافئ. يتميز بنقوش وزخارف هيروغليفية فرعونية أصيلة محفورة بعناية على كامل الغلاف الخارجي، مع خياطة يدوية متينة بخيوط مشمعة، وفتحات داخلية مخصصة للبطاقات البنكية وتذاكر السفر، وقفل بحزام وزر كبس نحاسي آمن.",
    dimensions_en: "14.5 cm x 10.5 cm (Fits all standard international & Egyptian passports)",
    dimensions_ar: "١٤.٥ سم × ١٠.٥ سم (ملائم تماماً لجواز السفر المصري وكافة الجوازات الدولية)",
    material_en: "100% Genuine Full-Grain Egyptian Leather, Solid Brass Snap & Waxed Thread Stitching",
    material_ar: "جلد بقر مصري طبيعي ١٠٠٪، زر كبس نحاسي صلب وخياطة يدوية دقيقة",
    customizationNote_en: "Available with custom name engraving in Arabic calligraphy, English, or Ancient Hieroglyphic cartouche upon request.",
    customizationNote_ar: "إمكانية حفر اسمك بالخط العربي، أو الإنجليزية، أو داخل خرطوشة فرعونية بالهيروغليفية حسب رغبتك."
  },
  {
    id: "prod-passport-hieroglyphic-trio-01",
    category: "passports",
    name_en: "Pharaonic Hieroglyphic Passport Cover — 3 Colors",
    name_ar: "غلاف جواز سفر فرعوني هيروغليفي — ٣ ألوان",
    price: 560,
    isCustomizable: true,
    isFeatured: true,
    tag_en: "Tan · Burgundy · Black • Choose Your Color",
    tag_ar: "تان · نبيتي · أسود • اختر لونك",
    image: "assets/images/product-hieroglyphic-passport-tan-01.jpg",
    gallery: [
      "assets/images/product-hieroglyphic-passport-tan-01.jpg",
      "assets/images/product-hieroglyphic-passport-red-01.jpg",
      "assets/images/product-hieroglyphic-passport-black-01.jpg"
    ],
    description_en: "A handcrafted full-grain leather passport cover engraved with authentic Ancient Egyptian hieroglyphic inscriptions across the entire surface. Each piece is individually embossed, hand-stitched with waxed linen thread, and finished with a secure snap-button strap. Available in three striking colorways: warm Tan/Cognac, deep Burgundy, and classic Black — all celebrating Egypt's timeless pharaonic heritage.",
    description_ar: "غلاف جواز سفر فاخر مصنوع يدويًا من الجلد الطبيعي الفاخر، محفور بنقوش هيروغليفية فرعونية أصيلة على كامل سطحه. كل قطعة مطبوعة بالبسمة يدويًا، مخيطة بخيط شمع كتاني متين، ومزودة بحزام إغلاق بزر كبس آمن. متوفر بثلاثة ألوان مميزة: تان/كونياك الدافئ، النبيتي العميق، والأسود الكلاسيكي — احتفاءً بالتراث الفرعوني الخالد لمصر.",
    dimensions_en: "14.5 cm x 10.5 cm (Fits all standard international & Egyptian passports)",
    dimensions_ar: "١٤.٥ سم × ١٠.٥ سم (ملائم تماماً لجواز السفر المصري وكافة الجوازات الدولية)",
    material_en: "100% Genuine Full-Grain Egyptian Leather, Solid Brass Snap & Waxed Linen Stitching",
    material_ar: "جلد بقر مصري طبيعي ١٠٠٪، زر كبس نحاسي صلب وخياطة يدوية بخيط كتاني شمعي",
    customizationNote_en: "Choose your color: Tan, Burgundy, or Black. Custom name engraving in Arabic calligraphy, English, or Hieroglyphic cartouche available on request.",
    customizationNote_ar: "اختر لونك: تان، نبيتي، أو أسود. إمكانية حفر اسمك بالخط العربي أو الإنجليزية أو داخل خرطوشة فرعونية حسب الطلب."
  },
  {
    id: "prod-belt-01",
    category: "belts",
    name_en: "Classic Alexandria Full-Grain Belt",
    name_ar: "حزام الإسكندرية الكلاسيكي من الجلد الطبيعي",
    price: 750,
    isCustomizable: true,
    isFeatured: true,
    tag_en: "Solid Antique Brass • Lifetime Quality",
    tag_ar: "إبزيم نحاسي عتيق • يدوم لسنوات",
    image: "assets/images/placeholder-product-belt-01.jpg",
    gallery: [
      "assets/images/placeholder-product-belt-01.jpg",
      "assets/images/placeholder-category-belts.jpg"
    ],
    description_en: "Cut from heavy 3.8mm vegetable-tanned leather harness strips. Beveled and burnished by hand with beeswax for silky edges, secured with a solid cast brass buckle.",
    description_ar: "حزام مصنوع من شرائح جلدية سميكة ٣.٨ مم مدبوغة نباتياً. الحواف مصقولة يدوياً بشمع العسل الطبيعي لإعطاء ملمس فائق النعومة، مع إبزيم نحاسي أصيل.",
    dimensions_en: "3.5 cm width, custom waist size (85 - 125 cm)",
    dimensions_ar: "عرض ٣.٥ سم، تفصيل حسب مقاس الخصر (٨٥ - ١٢٥ سم)",
    material_en: "3.8mm Full-Grain Bridle Leather, Solid Brass",
    material_ar: "جلد طبيعي سميك ٣.٨ مم، نحاس أصفر عتيق",
    customizationNote_en: "Custom sizing to your exact measurement; hidden inner name engraving available.",
    customizationNote_ar: "تفصيل بالمقاس المضبوط لخصرك مع إمكانية حفر اسمك داخليًا."
  },
  {
    id: "prod-quran-01",
    category: "quran",
    name_en: "Ornate Arabesque Quran Cover",
    name_ar: "غلاف المصحف الشريف بزخارف الأرابيسك المذهبة",
    price: 950,
    isCustomizable: true,
    isFeatured: true,
    tag_en: "Hand-Embossed • Keepsake",
    tag_ar: "نقش إسلامي يدوي • إهداء فاخر",
    image: "assets/images/placeholder-product-quran-01.jpg",
    gallery: [
      "assets/images/placeholder-product-quran-01.jpg",
      "assets/images/placeholder-category-quran.jpg"
    ],
    description_en: "An exquisite tribute to Islamic leather craftsmanship. Deeply blind-embossed with traditional geometric floral arches, soft interior velvet lining, and a golden silk ribbon bookmark.",
    description_ar: "تحفة فنية تحتفي بالتراث الإسلامي للمصنوعات الجلدية. نقش غائر عالي الدقة لزخارف المحراب والأرابيسك، مع بطانة داخلية ناعمة وشريط حريري ذهبي كفاصل للمصحف.",
    dimensions_en: "Standard (Jawami' 20x14cm) & Large sizes",
    dimensions_ar: "متوفر للمقاس العادي (جوامعي ٢٠×١٤ سم) والمقاس الكبير",
    material_en: "Natural Tan Camel/Cow Leather with Gold Foil Highlights",
    material_ar: "جلد طبيعي ممتاز بتفاصيل مذهبة وبطانة مخملية",
    customizationNote_en: "Add recipient's name or custom dedication calligraphy on the front or inside flap.",
    customizationNote_ar: "إمكانية كتابة اسم المهدى إليه أو إهداء خاص بخط عربي أنيق."
  },
  {
    id: "prod-backpack-01",
    category: "bags",
    name_en: "Artisanal Heritage Leather Backpack",
    name_ar: "حقيبة ظهر تراثية من الجلد الطبيعي",
    price: 1850,
    isCustomizable: true,
    isFeatured: false,
    tag_en: "Spacious • Everyday Luxury",
    tag_ar: "سعة مريحة • فخامة يومية",
    image: "assets/images/placeholder-product-backpack-01.jpg",
    gallery: [
      "assets/images/placeholder-product-backpack-01.jpg",
      "assets/images/placeholder-hero.jpg"
    ],
    description_en: "Handcrafted everyday leather backpack with reinforced padded straps, laptop compartment, exterior quick-access pockets, and hand-stitched stress points.",
    description_ar: "حقيبة ظهر جلدية متكاملة للاستخدام اليومي، مع حمالات كتف مبطنة وقسم مخصص للابتوب وجيوب أمامية سهلة الوصول مع تقوية الخياطة اليدوية.",
    dimensions_en: "40 cm x 30 cm x 12 cm (Fits 15\" Laptop)",
    dimensions_ar: "٤٠ سم × ٣٠ سم × ١٢ سم (تتسع للابتوب حتى ١٥ بوصة)",
    material_en: "Full-Grain Oiled Cowhide with Cotton Canvas Lining",
    material_ar: "جلد بقر طبيعي معالج بالزيوت وبطانة قماشية متينة",
    customizationNote_en: "Personalized monogram stamp on the top handle flap.",
    customizationNote_ar: "حفر الحروف الأولى على المقبض الجلدي العلوي."
  },
  {
    id: "prod-owl-tote-01",
    category: "bags",
    additionalCategories: ["custom"],
    name_en: "Hand-Painted Owl Leather Tote Bag",
    name_ar: "حقيبة توت جلدية سوداء برسمة البومة",
    price: 2000,
    isCustomizable: true,
    isFeatured: false,
    tag_en: "Made to Order • Hand-Painted",
    tag_ar: "تنفيذ حسب الطلب • رسم يدوي",
    image: "assets/images/product-owl-tote-01.jpg",
    gallery: [
      "assets/images/product-owl-tote-01.jpg",
      "assets/images/product-owl-tote-02.jpg",
      "assets/images/product-owl-tote-03.jpg",
      "assets/images/product-owl-tote-04.jpg"
    ],
    description_en: "A structured black leather tote crafted by hand and finished with a playful hand-painted owl illustration. Features long shoulder handles, a front artwork panel, secure zip compartments, and a durable lined interior for everyday essentials.",
    description_ar: "حقيبة توت سوداء بهيكل متين مصنوعة يدويًا من الجلد، ومزينة برسمة بومة ملونة مرسومة يدويًا. تتميز بحمالات كتف طويلة، وواجهة فنية، وجيوب آمنة بسحّاب، وبطانة داخلية متينة للاستخدام اليومي.",
    dimensions_en: "Made to order — dimensions customized on request",
    dimensions_ar: "تنفيذ حسب الطلب — المقاسات تُخصص وفق رغبة العميل",
    material_en: "Black Full-Grain Leather with Durable Fabric Lining",
    material_ar: "جلد طبيعي أسود مع بطانة قماشية متينة",
    customizationNote_en: "Made to order with your preferred dimensions, leather color, painted motif, name, and interior pocket arrangement.",
    customizationNote_ar: "تنفذ حسب الطلب مع اختيار المقاسات ولون الجلد والرسم والاسم وتقسيم الجيوب الداخلية."
  },
  {
    id: "prod-symphony-backpack-01",
    category: "bags",
    additionalCategories: ["custom"],
    name_en: "Symphony Travel Bespoke Leather Backpack",
    name_ar: "حقيبة ظهر سفر جلدية مخصصة — سيمفوني ترافيل",
    price: 2400,
    isCustomizable: true,
    isFeatured: true,
    tag_en: "Custom Order • Bespoke Edition",
    tag_ar: "طلب خاص • إصدار مخصص",
    image: "assets/images/product-symphony-backpack-01.jpg",
    gallery: [
      "assets/images/product-symphony-backpack-01.jpg",
      "assets/images/product-symphony-backpack-02.jpg",
      "assets/images/product-symphony-backpack-03.jpg"
    ],
    description_en: "A distinguished bespoke travel backpack handcrafted from rich slate-blue genuine full-grain leather. Crafted with solid brass hardware, double front utility buckle pockets, drawstring top closure with embossed flap, and a tailored flat back with laptop sizing compatibility. Originally customized for Symphony Travel with precision blind embossing.",
    description_ar: "حقيبة ظهر سفر استثنائية صُنعت كطلب خاص وتفصيل يدوي من أجود أنواع جلد البقر الطبيعي المدبوغ بلون أزرق رمادي مميز. مزودة بإكسسوارات نحاسية عتيقة، وجيبين أماميين بأبازيم أنيقة، وحبل شد جلدي مع غطاء علوي منقوش، وظهر مستوٍ متين متوافق مع مقاسات أجهزة اللابتوب. نُفذت كإصدار خاص لـ Symphony Travel مع حفر غائر دقيق للشعار.",
    dimensions_en: "43 cm x 32 cm x 14 cm (Fits up to 15.6\" / 16\" Laptops)",
    dimensions_ar: "٤٣ سم × ٣٢ سم × ١٤ سم (تتسع للابتوب حتى ١٥.٦ / ١٦ بوصة)",
    material_en: "100% Genuine Full-Grain Slate Leather, Solid Brass Fittings & Waxed Thread",
    material_ar: "جلد طبيعي مصري فاخر ١٠٠٪، إكسسوارات نحاس أصيل وخياطة بخيوط مشمعة",
    customizationNote_en: "Bespoke order: customize dimensions, leather dye, company logos, names, and internal organizer compartments.",
    customizationNote_ar: "تفصيل مخصص بالكامل: يمكن تعديل المقاسات، درجات لون الجلد، حفر لوجو الشركات أو الأسماء الخاصة وتقسيم المساحات الداخلية."
  },
  {
    id: "prod-pebble-tote-01",
    category: "bags",
    name_en: "Espresso Pebbled Leather Shoulder Tote Bag",
    name_ar: "حقيبة توت جلد طبيعي محبب — بني إسبريسو",
    price: 1950,
    isCustomizable: true,
    isFeatured: true,
    tag_en: "Pebbled Full-Grain Leather • Organizer Interior",
    tag_ar: "جلد طبيعي محبب • تقسيم داخلي منظم",
    image: "assets/images/product-pebble-tote-01.jpg",
    gallery: [
      "assets/images/product-pebble-tote-01.jpg",
      "assets/images/product-pebble-tote-02.jpg",
      "assets/images/product-pebble-tote-03.jpg",
      "assets/images/product-pebble-tote-04.jpg"
    ],
    description_en: "An impeccably crafted daily shoulder tote made from rich espresso brown pebbled full-grain leather. Designed with sturdy long shoulder straps accented by antique brass hardware, an easy-access front slip pocket with curved cut-out detail, and an exterior zippered back pocket. The thoughtfully organized lined interior features multiple compartments, an inner zip pocket, and a central padded zip divider to secure your essentials with everyday elegance.",
    description_ar: "حقيبة توت وكتف يومية فائقة الأناقة والعملية، مصنوعة يدويًا من جلد البقر الطبيعي المحبب بلون بني إسبريسو غني. مصممة بحمالات كتف متينة ومريحة مع حلية معدنية نحاسية راقية، وجيب أمامي سريع الوصول بتفصيلة دائرية أنيقة، بالإضافة إلى جيب خلفي خارجي بسحاب أمان. تتميز بمساحة داخلية منظمة بعناية مع بطانة ناعمة، وجيوب متعددة، وقاطع وسطي مبطن بسحاب لتنظيم كافة مستلزماتك اليومية.",
    dimensions_en: "38 cm (top) / 30 cm (base) x 28 cm x 12 cm",
    dimensions_ar: "٣٨ سم (علوي) / ٣٠ سم (قاعدة) × ٢٨ سم × ١٢ سم",
    material_en: "100% Full-Grain Pebbled Cowhide Leather, Antique Brass Zippers & Hardware, Reinforced Interior Lining",
    material_ar: "جلد بقر مصري طبيعي محبب ١٠٠٪، سحابات وإكسسوارات نحاسية عتيقة، بطانة داخلية متينة",
    customizationNote_en: "Available with custom monogram stamping, personalized leather charm, or customized strap lengths on request.",
    customizationNote_ar: "إمكانية حفر الأحرف الأولى أو الاسم، وإضافة تعليقة جلدية مخصصة، أو تعديل طول حمالات الكتف حسب الرغبة."
  },
  {
    id: "prod-laptop-01",
    category: "wallets",
    name_en: "Handcrafted Minimalist Laptop Sleeve",
    name_ar: "جراب لابتوب فاخر من الجلد الطبيعي",
    price: 890,
    isCustomizable: true,
    isFeatured: false,
    tag_en: "Custom Sizing • Felt Padded",
    tag_ar: "تفصيل حسب مقاس جهازك • مبطن باللباد",
    image: "assets/images/placeholder-product-laptop-01.jpg",
    gallery: [
      "assets/images/placeholder-product-laptop-01.jpg",
      "assets/images/placeholder-category-wallets.jpg"
    ],
    description_en: "A tailored protective sleeve for MacBook and laptops. Lined with soft merino wool felt and finished with contrasting saddle stitching and custom engraved initials.",
    description_ar: "جراب أنيق لحماية أجهزة الماك بوك واللابتوب، مبطن بلباد صوف ناعم ومخيط بغرزة السراجة اليدوية مع إمكانية حفر الاسم أو الشعار.",
    dimensions_en: "Available for 13\", 14\", 15\", and 16\" Laptops",
    dimensions_ar: "متاح لمقاسات ١٣، ١٤، ١٥، و١٦ بوصة",
    material_en: "Cognac Tan Full-Grain Leather & Wool Felt",
    material_ar: "جلد طبيعي تان كونياك فاخر مع لباد صوفي واقي",
    customizationNote_en: "Specify your exact device model and custom monogram name upon order.",
    customizationNote_ar: "اذكر موديل جهازك والاسم المراد حفره عند الطلب."
  },
  {
    id: "prod-keychain-01",
    category: "accessories",
    name_en: "Braided Leather Keychain with Brass Tag",
    name_ar: "ميدالية مفاتيح جلدية مجدولة مع قرص نحاسي",
    price: 320,
    isCustomizable: true,
    isFeatured: false,
    tag_en: "Custom Name Tag • Perfect Add-on",
    tag_ar: "حفر الاسم على النحاس • إضافة مميزة",
    image: "assets/images/placeholder-product-keychain-01.jpg",
    gallery: [
      "assets/images/placeholder-product-keychain-01.jpg",
      "assets/images/placeholder-category-belts.jpg"
    ],
    description_en: "Durable hand-braided leather lanyard attached to a heavy solid brass swivel clasp and an engraved brass monogram charm.",
    description_ar: "ميدالية مفاتيح متينة من الجلد المجدول يدويًا مع حلقة نحاسية دوارة وقرص نحاسي محفور عليه الاسم أو الحرف المطلوب.",
    dimensions_en: "12 cm length",
    dimensions_ar: "طول ١٢ سم",
    material_en: "Vegetable-Tanned Cowhide & Solid Cast Brass",
    material_ar: "جلد طبيعي مدبوغ نباتياً ونحاس أصفر مصبوب",
    customizationNote_en: "Custom single initial or short name engraved on the brass charm.",
    customizationNote_ar: "حفر حرف أو اسم قصير على القرص النحاسي الأنيق."
  }
  ,
  {
    id: "prod-bag-02",
    category: "bags",
    name_en: "Alexandria Vintage Satchel",
    name_ar: "حقيبة ساتشل الإسكندرية العتيقة",
    price: 1650,
    isCustomizable: true,
    isFeatured: false,
    tag_en: "Vintage Style • Customizable",
    tag_ar: "طراز عتيق • قابل للتخصيص",
    image: "assets/images/placeholder-product-bag-01.jpg",
    gallery: ["assets/images/placeholder-product-bag-01.jpg", "assets/images/placeholder-hero.jpg"],
    description_en: "A spacious vintage satchel crafted from aged full-grain leather with antique brass buckles and dual front pockets.",
    description_ar: "حقيبة ساتشل عتيقة واسعة مصنوعة من الجلد الطبيعي المعتق مع إبزيم نحاسي وجيوب أمامية مزدوجة.",
    dimensions_en: "32 cm x 25 cm x 10 cm",
    dimensions_ar: "٣٢ سم × ٢٥ سم × ١٠ سم",
    material_en: "100% Full-Grain Vegetable-Tanned Leather",
    material_ar: "جلد طبيعي مدبوغ نباتياً ١٠٠٪",
    customizationNote_en: "Custom monogram and adjustable strap options available.",
    customizationNote_ar: "متوفر مع حفر الحروف الأولى وحزام قابل للتعديل."
  },
  {
    id: "prod-bag-03",
    category: "bags",
    name_en: "Nile Messenger Briefcase",
    name_ar: "حقيبة مستنجر النيل للعمل",
    price: 2100,
    isCustomizable: true,
    isFeatured: true,
    tag_en: "Professional • Laptop Ready",
    tag_ar: "مهني • ملائم للابتوب",
    image: "assets/images/placeholder-product-bag-01.jpg",
    gallery: ["assets/images/placeholder-product-bag-01.jpg"],
    description_en: "Designed for professionals, featuring dedicated padded laptop space, secure brass locks, and comfortable handle.",
    description_ar: "مصممة للمحترفين، وتضم مساحة مبطنة مخصصة للابتوب وأقفال نحاسية آمنة ومقبض مريح.",
    dimensions_en: "38 cm x 28 cm x 9 cm",
    dimensions_ar: "٣٨ سم × ٢٨ سم × ٩ سم",
    material_en: "Premium Oiled Cowhide Leather",
    material_ar: "جلد بقر معالج بالزيوت الفاخرة",
    customizationNote_en: "Personalized name plate or embossed initials.",
    customizationNote_ar: "لوحة اسم مخصصة أو حفر الحروف الأولى."
  },
  {
    id: "prod-bag-04",
    category: "bags",
    name_en: "Pharaonic Tote Bag",
    name_ar: "حقيبة توت فرعونية جلدية",
    price: 1350,
    isCustomizable: true,
    isFeatured: false,
    tag_en: "Spacious • Everyday Elegance",
    tag_ar: "واسعة • أناقة يومية",
    image: "assets/images/placeholder-product-bag-01.jpg",
    gallery: ["assets/images/placeholder-product-bag-01.jpg"],
    description_en: "An elegant daily tote bag with reinforced handles, interior zip pocket, and spacious compartment.",
    description_ar: "حقيبة توت يومية أنيقة مع مقابض معززة وجيب داخلي بسحاب ومساحة واسعة.",
    dimensions_en: "35 cm x 30 cm x 12 cm",
    dimensions_ar: "٣٥ سم × ٣٠ سم × ١٢ سم",
    material_en: "Soft Grain Leather & Cotton Lining",
    material_ar: "جلد ناعم وبطانة قطنية",
    customizationNote_en: "Custom name tag attached to the strap.",
    customizationNote_ar: "بطاقة اسم مخصصة مثبتة على الحزام."
  },
  {
    id: "prod-bag-05",
    category: "bags",
    name_en: "Pyramids Saddle Bag",
    name_ar: "حقيبة سادل الأهرامات",
    price: 1280,
    isCustomizable: true,
    isFeatured: false,
    tag_en: "Compact • Chic",
    tag_ar: "صغيرة ومميزة • أنيقة",
    image: "assets/images/placeholder-product-bag-01.jpg",
    gallery: ["assets/images/placeholder-product-bag-01.jpg"],
    description_en: "A stylish compact saddle bag featuring curved flap closure and solid brass magnetic snap.",
    description_ar: "حقيبة سادل أنيقة ومدمجة تتميز بغطاء منحني وإغلاق مغناطيسي نحاسي صلب.",
    dimensions_en: "21 cm x 18 cm x 6 cm",
    dimensions_ar: "٢١ سم × ١٨ سم × ٦ سم",
    material_en: "Full-Grain Leather",
    material_ar: "جلد طبيعي بالكامل",
    customizationNote_en: "Initials stamping on the front flap.",
    customizationNote_ar: "ختم الأحرف الأولى على الغطاء الأمامي."
  },
  {
    id: "prod-wallet-02",
    category: "wallets",
    name_en: "Minimalist Slim Card Sleeve",
    name_ar: "حامل كروت رفيع وعصري",
    price: 350,
    isCustomizable: true,
    isFeatured: false,
    tag_en: "Ultra Slim • Quick Access",
    tag_ar: "نحيف للغاية • وصول سريع",
    image: "assets/images/placeholder-product-wallet-01.jpg",
    gallery: ["assets/images/placeholder-product-wallet-01.jpg"],
    description_en: "Designed for minimalists, holding up to 6 cards and cash fold with easy thumb push slot.",
    description_ar: "مصمم لأصحاب الذوق البسيط، يتسع لـ ٦ بطاقات ونقود مطوية مع فتحة إبهام لسهولة الاستخدام.",
    dimensions_en: "10 cm x 7 cm",
    dimensions_ar: "١٠ سم × ٧ سم",
    material_en: "Italian Style Cowhide",
    material_ar: "جلد بقر بنمط إيطالي",
    customizationNote_en: "Hot foil name stamping available.",
    customizationNote_ar: "متوفر حفر الاسم بالختم الحراري."
  },
  {
    id: "prod-wallet-03",
    category: "wallets",
    name_en: "Alexandria Zip-Around Wallet",
    name_ar: "محفظة بسحاب للإسكندرية",
    price: 790,
    isCustomizable: true,
    isFeatured: false,
    tag_en: "Secure Zip • Multi-Slot",
    tag_ar: "سحاب آمن • فتحات متعددة",
    image: "assets/images/placeholder-product-wallet-01.jpg",
    gallery: ["assets/images/placeholder-product-wallet-01.jpg"],
    description_en: "Secure zip-around closure with 8 card slots, coin compartment, and dual cash dividers.",
    description_ar: "إغلاق محكم بسحاب يحيط بالمحفظة مع ٨ فتحات للبطاقات، جيب للعملات المعدنية، وقسمين للنقود.",
    dimensions_en: "19 cm x 10 cm",
    dimensions_ar: "١٩ سم × ١٠ سم",
    material_en: "Waxed Pull-Up Leather",
    material_ar: "جلد بول آب مشمع",
    customizationNote_en: "Monogram engraving on front leather surface.",
    customizationNote_ar: "حفر الحروف على السطح الجلدي الأمامي."
  },
  {
    id: "prod-wallet-04",
    category: "wallets",
    name_en: "Traveler Passport & Wallet Combo",
    name_ar: "محفظة ومستندات السفر",
    price: 920,
    isCustomizable: true,
    isFeatured: false,
    tag_en: "Travel Essential • Spacious",
    tag_ar: "أساسي للسفر • واسعة",
    image: "assets/images/placeholder-product-wallet-01.jpg",
    gallery: ["assets/images/placeholder-product-wallet-01.jpg"],
    description_en: "All-in-one travel organizer for passport, boarding passes, cards, and currency.",
    description_ar: "منظم سفر متكامل لجواز السفر، تذاكر الطيران، البطاقات، والعملات.",
    dimensions_en: "15 cm x 11 cm",
    dimensions_ar: "١٥ سم × ١١ سم",
    material_en: "Full-Grain Leather",
    material_ar: "جلد طبيعي أصلي",
    customizationNote_en: "Custom calligraphy name on cover.",
    customizationNote_ar: "اسم بخط عربي مخصص على الغلاف."
  },
  {
    id: "prod-wallet-05",
    category: "wallets",
    name_en: "Classic Tri-Fold Leather Wallet",
    name_ar: "محفظة ثلاثية الطي من الجلد",
    price: 620,
    isCustomizable: true,
    isFeatured: false,
    tag_en: "Tri-Fold • High Capacity",
    tag_ar: "ثلاثية الطي • سعة عالية",
    image: "assets/images/placeholder-product-wallet-01.jpg",
    gallery: ["assets/images/placeholder-product-wallet-01.jpg"],
    description_en: "Traditional tri-fold design offering maximum storage capacity with ID window and card pockets.",
    description_ar: "تصميم تقليدي ثلاثي الطي يوفر أقصى سعة تخزين مع نافذة للبطاقة الشخصية وجيوب للبطاقات.",
    dimensions_en: "11 cm x 9.5 cm (folded)",
    dimensions_ar: "١١ سم × ٩.٥ سم (مغلقة)",
    material_en: "Vegetable-Tanned Leather",
    material_ar: "جلد مدبوغ نباتياً",
    customizationNote_en: "Inner flap monogram stamping.",
    customizationNote_ar: "ختم الحروف على القلاب الداخلي."
  },
  {
    id: "prod-mandala-wallet-01",
    category: "wallets",
    name_en: "Hand-Painted Mandala Leather Wallet Collection",
    name_ar: "محفظة جلدية بزخرفة ماندالا مرسومة يدويًا",
    price: 680,
    isCustomizable: true,
    isFeatured: true,
    tag_en: "Hand-Painted • Multi-Color • Choose Your Style",
    tag_ar: "رسم يدوي • ألوان متعددة • اختر تصميمك",
    image: "assets/images/product-mandala-wallet-01.jpg",
    gallery: [
      "assets/images/product-mandala-wallet-01.jpg",
      "assets/images/product-mandala-wallet-02.jpg",
      "assets/images/product-mandala-wallet-03.jpg"
    ],
    description_en: "A stunning collection of handcrafted leather wallets adorned with vibrant hand-painted mandala and floral motifs. Each wallet is individually crafted from smooth full-grain leather and decorated with a unique carved and painted artwork panel — featuring intricate patterns in turquoise, coral, amber, and green. Available in multiple styles and colors: Mandala on Cognac, Mandala on Red, Mandala on Green, and Hand-Painted Calla Lily on Cognac. A wearable piece of art that makes the perfect gift.",
    description_ar: "مجموعة رائعة من المحافظ الجلدية المصنوعة يدويًا والمزيّنة بزخارف ماندالا وزهور حيّة مرسومة بالألوان. كل محفظة مصنوعة بشكل فردي من الجلد الطبيعي الناعم ومزيّنة بلوحة فنية منقوشة ومصبوغة يدويًا بألوان التركواز والمرجاني والعنبر والأخضر. متوفرة بأنماط وألوان متعددة: ماندالا على كونياك، ماندالا على أحمر، ماندالا على أخضر، وزنبق كالا على كونياك. تحفة فنية ترتديها، وهدية مثالية لكل من تحب.",
    dimensions_en: "10.5 cm x 8.5 cm (compact bi-fold profile)",
    dimensions_ar: "١٠.٥ سم × ٨.٥ سم (محفظة ثنائية الطي مدمجة)",
    material_en: "100% Genuine Full-Grain Leather, Hand-Carved & Hand-Painted with Leather Dyes, Waxed Stitching",
    material_ar: "جلد طبيعي فاخر ١٠٠٪، نقش يدوي وتلوين يدوي بأصباغ جلدية متخصصة، خياطة بخيوط مشمعة",
    customizationNote_en: "Choose your color and motif: Mandala (Cognac, Red, or Green) or Calla Lily (Cognac). Personalized name engraving available on request.",
    customizationNote_ar: "اختر لونك وزخرفتك: ماندالا (كونياك، أحمر، أو أخضر) أو زنبق كالا (كونياك). إمكانية حفر الاسم أو الحروف الأولى حسب الطلب."
  },
  {
    id: "prod-passport-02",
    category: "passports",
    name_en: "Royal Gold Foil Passport Cover",
    name_ar: "غلاف جواز سفر ملكي بختم ذهبي",
    price: 580,
    isCustomizable: true,
    isFeatured: false,
    tag_en: "Gold Foil • Luxury",
    tag_ar: "رقائق ذهبية • فخامة",
    image: "assets/images/placeholder-product-passport-01.jpg",
    gallery: ["assets/images/placeholder-product-passport-01.jpg"],
    description_en: "Luxury travel cover accented with gold foil stamped border patterns and custom name.",
    description_ar: "غلاف سفر فاخر مزين بإطارات مزخرفة بالرقائق الذهبية المحفورة واسم مخصص.",
    dimensions_en: "14 cm x 10 cm",
    dimensions_ar: "١٤ سم × ١٠ سم",
    material_en: "Smooth Calfskin Leather",
    material_ar: "جلد فريسك ناعم",
    customizationNote_en: "Gold foil name stamping included.",
    customizationNote_en_ar: "يشمل حفر الاسم بالرقائق الذهبية."
  },
  {
    id: "prod-passport-03",
    category: "passports",
    name_en: "Nomad Leather Passport Wallet",
    name_ar: "غلاف جواز سفر رحالة",
    price: 490,
    isCustomizable: true,
    isFeatured: false,
    tag_en: "Rugged • Durable",
    tag_ar: "متين • عملي للرحلات",
    image: "assets/images/placeholder-product-passport-01.jpg",
    gallery: ["assets/images/placeholder-product-passport-01.jpg"],
    description_en: "Rugged distressed leather passport holder designed to withstand worldly travels.",
    description_ar: "غلاف جواز سفر من الجلد المعتق المصمم ليتحمل السفر والرحلات الطويلة.",
    dimensions_en: "14 cm x 10 cm",
    dimensions_ar: "١٤ سم × ١٠ سم",
    material_en: "Distressed Crazy Horse Leather",
    material_ar: "جلد كريزي هورس المعتق",
    customizationNote_en: "Blind debossed initials.",
    customizationNote_ar: "حفر الحروف الأولى بدون لون."
  },
  {
    id: "prod-passport-04",
    category: "passports",
    name_en: "Pharaonic Emblem Passport Holder",
    name_ar: "غلاف جواز سفر برمز فرعوني",
    price: 550,
    isCustomizable: true,
    isFeatured: false,
    tag_en: "Pharaonic Motif • Unique",
    tag_ar: "نقش فرعوني • فريد",
    image: "assets/images/placeholder-product-passport-01.jpg",
    gallery: ["assets/images/placeholder-product-passport-01.jpg"],
    description_en: "Embossed with ancient Egyptian symbolic motifs alongside secure passport slot pockets.",
    description_ar: "مشهور بالزخارف والرموز المصرية القديمة مع جيوب آمنة لحفظ جواز السفر.",
    dimensions_en: "14 cm x 10 cm",
    dimensions_ar: "١٤ سم × ١٠ سم",
    material_en: "Full-Grain Cowhide",
    material_ar: "جلد بقر طبيعي",
    customizationNote_en: "Custom name or text on back cover.",
    customizationNote_ar: "اسم أو نص مخصص على الغلاف الخلفي."
  },
  {
    id: "prod-passport-05",
    category: "passports",
    name_en: "Minimalist Leather Travel Cover",
    name_ar: "غلاف سفر جلدي مبسط",
    price: 420,
    isCustomizable: true,
    isFeatured: false,
    tag_en: "Simple • Lightweight",
    tag_ar: "بسيط • خفيف الوزن",
    image: "assets/images/placeholder-product-passport-01.jpg",
    gallery: ["assets/images/placeholder-product-passport-01.jpg"],
    description_en: "A lightweight, slip-on leather passport cover with zero bulk and clean saddle stitching.",
    description_ar: "غلاف جواز سفر جلدي خفيف الوزن وسهل الانزلاق بدون إضافات سميكة مع خياطة سراجة نظيفة.",
    dimensions_en: "13.5 cm x 9.5 cm",
    dimensions_ar: "١٣.٥ سم × ٩.٥ سم",
    material_en: "Slim Vegetable Leather",
    material_ar: "جلد نباتي رفيع",
    customizationNote_en: "Initials embossing available.",
    customizationNote_ar: "حفر الحروف الأولى متاح."
  },
  {
    id: "prod-belt-02",
    category: "belts",
    name_en: "Heritage Heavy Duty Leather Belt",
    name_ar: "حزام جلد ثقيل تراثي",
    price: 820,
    isCustomizable: true,
    isFeatured: false,
    tag_en: "Extra Thick • Heavy Duty",
    tag_ar: "سميك للغاية • شديد التحمل",
    image: "assets/images/placeholder-product-belt-01.jpg",
    gallery: ["assets/images/placeholder-product-belt-01.jpg"],
    description_en: "Crafted from 4mm thick bridle leather with heavy-duty roller buckle and screw rivets.",
    description_ar: "مصنوع من جلد بريدل سميك بقوة ٤ مم مع إبزيم دوار شديد التحمل ومسامير تثبيت.",
    dimensions_en: "4 cm width, custom length",
    dimensions_ar: "عرض ٤ سم، طول مخصص",
    material_en: "4mm Bridle Leather & Steel Buckle",
    material_ar: "جلد بريدل ٤ مم وإبزيم فولاذي",
    customizationNote_en: "Custom sizing and inner tail engraving.",
    customizationNote_ar: "مقاس مخصص وحفر على الطرف الداخلي."
  },
  {
    id: "prod-belt-03",
    category: "belts",
    name_en: "Slim Casual Dress Belt",
    name_ar: "حزام كاجوال رفيع للأزياء",
    price: 680,
    isCustomizable: true,
    isFeatured: false,
    tag_en: "Sleek • Formal & Casual",
    tag_ar: "أنيق • رسمي وكاجوال",
    image: "assets/images/placeholder-product-belt-01.jpg",
    gallery: ["assets/images/placeholder-product-belt-01.jpg"],
    description_en: "A sleeker 3cm width belt suitable for both formal trousers and casual denim.",
    description_ar: "حزام بعرض ٣ سم أنيق مناسب للسراويل الرسمية والجينز الكاجوال.",
    dimensions_en: "3 cm width, custom length",
    dimensions_ar: "عرض ٣ سم، طول مخصص",
    material_en: "Soft Calf Leather",
    material_ar: "جلد عجل ناعم",
    customizationNote_en: "Initials engraving near buckle.",
    customizationNote_ar: "حفر الحروف بالقرب من الإبزيم."
  },
  {
    id: "prod-belt-04",
    category: "belts",
    name_en: "Brass Buckle Artisan Belt",
    name_ar: "حزام حرفي بإبزيم نحاسي",
    price: 790,
    isCustomizable: true,
    isFeatured: false,
    tag_en: "Solid Brass • Hand Burnished",
    tag_ar: "نحاس صلب • مصقول يدويًا",
    image: "assets/images/placeholder-product-belt-01.jpg",
    gallery: ["assets/images/placeholder-product-belt-01.jpg"],
    description_en: "Hand-burnished edges with beeswax and fitted with a solid cast brass buckle.",
    description_ar: "حواف مصقولة يدويًا بشمع العسل ومزودة بإبزيم نحاسي أصيل مصبوب.",
    dimensions_en: "3.5 cm width, custom length",
    dimensions_ar: "عرض ٣.٥ سم، طول مخصص",
    material_en: "Full-Grain Leather & Brass",
    material_ar: "جلد طبيعي ونحاس",
    customizationNote_en: "Custom belt length and name stamping.",
    customizationNote_ar: "طول حزام مخصص وختم الاسم."
  },
  {
    id: "prod-belt-05",
    category: "belts",
    name_en: "Double-Stitched Oiled Belt",
    name_ar: "حزام زيتي بخياطة مزدوجة",
    price: 850,
    isCustomizable: true,
    isFeatured: false,
    tag_en: "Double Stitched • Oiled",
    tag_ar: "خياطة مزدوجة • معالج بالزيوت",
    image: "assets/images/placeholder-product-belt-01.jpg",
    gallery: ["assets/images/placeholder-product-belt-01.jpg"],
    description_en: "Featured with decorative dual saddle stitching along the borders and oiled finish.",
    description_ar: "يتميز بغرز سراجة مزدوجة مزخرفة على طول الحواف ولمسات نهائية معالجة بالزيوت.",
    dimensions_en: "3.5 cm width, custom length",
    dimensions_ar: "عرض ٣.٥ سم، طول مخصص",
    material_en: "Oiled Full-Grain Leather",
    material_ar: "جلد طبيعي معالج بالزيوت",
    customizationNote_en: "Personalized monogram stamp.",
    customizationNote_ar: "ختم الحروف الأولى المخصص."
  },
  {
    id: "prod-quran-02",
    category: "quran",
    name_en: "Golden Arabesque Velvet Quran Cover",
    name_ar: "غلاف مصحف مخملي بنقش أرابيسك ذهبي",
    price: 1100,
    isCustomizable: true,
    isFeatured: true,
    tag_en: "Velvet Lining • Gold Embossed",
    tag_ar: "بطانة مخملية • نقش ذهبي",
    image: "assets/images/golden-arabesque-velvet.jpg",
    gallery: ["assets/images/golden-arabesque-velvet.jpg"],
    description_en: "Exquisite Quran cover combining genuine leather exterior with rich velvet interior and gold arabesque stamping.",
    description_ar: "غلاف مصحف فاخر يجمع بين الجلد الطبيعي الخارجي والبطانة المخملية الغنية مع ختم الأرابيسك الذهبي.",
    dimensions_en: "Standard & Large sizes available",
    dimensions_ar: "متوفر للمقاسات العادية والكبيرة",
    material_en: "Leather, Velvet & Gold Foil",
    material_ar: "جلد، مخمل ورف رقائق ذهبية",
    customizationNote_en: "Custom dedication name on front.",
    customizationNote_ar: "اسم إهداء مخصص على المقدمة."
  },
  {
    id: "prod-crossbody-dark-01",
    category: "bags",
    additionalCategories: ["bags"],
    name_en: "Dark Burgundy Structured Crossbody Bag",
    name_ar: "حقيبة كروس هيكلية بني داكن عنابي",
    price: 1350,
    isCustomizable: true,
    isFeatured: true,
    tag_en: "Full-Grain Leather • Antique Brass",
    tag_ar: "جلد طبيعي فاخر • إكسسوارات نحاسية",
    image: "assets/images/product-crossbody-dark-01.jpg",
    gallery: [
      "assets/images/product-crossbody-dark-01.jpg",
      "assets/images/product-crossbody-dark-02.jpg",
      "assets/images/product-crossbody-dark-03.jpg",
      "assets/images/product-crossbody-dark-04.jpg",
      "assets/images/product-crossbody-dark-05.jpg",
      "assets/images/product-crossbody-dark-06.jpg"
    ],
    description_en: "A beautifully structured crossbody bag handcrafted from rich dark burgundy full-grain leather. Features a front flap pocket with an elegant tab-and-bar antique brass closure, a back zip pocket, adjustable crossbody strap with solid brass hardware, and a spacious interior. The deep ombre burgundy-to-black tone adds a luxurious depth to this everyday statement piece.",
    description_ar: "حقيبة كروس هيكلية أنيقة مصنوعة يدويًا من جلد طبيعي فاخر بلون بني داكن عنابي عميق. تتميز بجيب أمامي بغطاء مع إغلاق بمزلاج نحاسي عتيق أنيق، وجيب خلفي بسحاب، وحزام كروس قابل للتعديل مع إكسسوارات نحاسية صلبة. اللون التدرجي العميق من العنابي إلى الأسود يمنح هذه القطعة اليومية عمقاً وفخامة استثنائية.",
    dimensions_en: "25 cm x 20 cm x 8 cm",
    dimensions_ar: "٢٥ سم × ٢٠ سم × ٨ سم",
    material_en: "100% Genuine Full-Grain Leather, Antique Brass Hardware & Fittings",
    material_ar: "جلد طبيعي فاخر ١٠٠٪، إكسسوارات وتجهيزات نحاسية عتيقة",
    customizationNote_en: "Available with custom name engraving or personalized initials stamp on the front flap.",
    customizationNote_ar: "متوفر بإمكانية حفر الاسم أو الحروف الأولى على الغطاء الأمامي حسب الطلب."
  },
  {
    id: "prod-navy-arabesque-crossbody-01",
    category: "bags",
    name_en: "Navy Blue Arabesque Leather Crossbody Bag",
    name_ar: "حقيبة كروس جلدية أرابيسك — أزرق نيلي",
    price: 1350,
    isCustomizable: true,
    isFeatured: true,
    tag_en: "Hand-Engraved Arabesque • Navy Full-Grain",
    tag_ar: "زخرفة أرابيسك يدوية • جلد نيلي طبيعي",
    image: "assets/images/product-navy-crossbody-01.jpg",
    gallery: [
      "assets/images/product-navy-crossbody-01.jpg",
      "assets/images/product-navy-crossbody-02.jpg",
      "assets/images/product-navy-crossbody-03.jpg",
      "assets/images/product-navy-crossbody-04.jpg"
    ],
    description_en: "A stunning handcrafted crossbody bag in rich navy blue full-grain leather, adorned with an intricately hand-engraved arabesque mandala panel on the front flap. Features antique brass hardware including an ornate buckle closure and adjustable strap, a back exterior zip pocket with an engraved brand logo, and a spacious interior with card slots and a secure snap-button compartment. The beautiful arabesque medallion is carved and highlighted in warm golden tones — a true wearable work of art.",
    description_ar: "حقيبة كروس استثنائية مصنوعة يدويًا من الجلد الطبيعي الفاخر بلون أزرق نيلي غامق، مزيّنة بلوحة أرابيسك ماندالا منقوشة يدويًا بتفاصيل ذهبية دافئة على الغطاء الأمامي. تتميز بإكسسوارات نحاسية عتيقة راقية مع إبزيم زخرفي أنيق وحزام قابل للتعديل، وجيب خلفي بسحاب مع نقش شعار العلامة بالخط العربي، ومساحة داخلية واسعة مع فتحات بطاقات وجيب أمامي بزر كبس آمن. تحفة فنية ترتديها كل يوم.",
    dimensions_en: "22 cm x 16 cm x 7 cm",
    dimensions_ar: "٢٢ سم × ١٦ سم × ٧ سم",
    material_en: "100% Genuine Full-Grain Navy Leather, Antique Brass Hardware, Waxed Hand Stitching",
    material_ar: "جلد طبيعي نيلي فاخر ١٠٠٪، إكسسوارات نحاسية عتيقة، خياطة يدوية بخيوط مشمعة",
    customizationNote_en: "Available with custom name or initials engraving in Arabic calligraphy or English on the front flap.",
    customizationNote_ar: "إمكانية حفر اسمك أو حروفك الأولى بالخط العربي أو الإنجليزية على الغطاء الأمامي حسب الطلب."
  },
  {
    id: "prod-mushroom-saddle-bag-01",
    category: "bags",
    name_en: "Cognac Saddle Crossbody Bag with Mushroom Charm",
    name_ar: "حقيبة ساديل كروس كونياك مع تعليقة فطر جلدية",
    price: 1200,
    isCustomizable: true,
    isFeatured: true,
    tag_en: "Vegetable-Tanned • Handstitched • Charm Included",
    tag_ar: "مدبوغة نباتياً • خياطة يدوية • تعليقة مميزة مرفقة",
    image: "assets/images/product-mushroom-saddle-bag-01.jpg",
    gallery: [
      "assets/images/product-mushroom-saddle-bag-01.jpg"
    ],
    description_en: "A beautifully crafted cognac tan vegetable-tanned leather saddle crossbody bag, handstitched throughout with contrasting cream waxed thread. Features a structured curved flap with an interwoven leather tab-and-ring closure, a solid antique brass buckle strap, and an adjustable crossbody shoulder strap. Comes complete with a handcrafted turquoise leather mushroom charm with a fringe tassel dangling from a solid brass O-ring — a playful, one-of-a-kind detail that sets this piece apart.",
    description_ar: "حقيبة ساديل كروس أنيقة مصنوعة يدويًا من جلد طبيعي مدبوغ نباتياً بلون كونياك دافئ، مخيطة بالكامل بخيوط شمعية كريمية متباينة. تتميز بغطاء منحني هيكلي مع إغلاق جلدي مبتكر بحلقة وعروة، وحزام أمامي بإبزيم نحاسي عتيق، وحزام كروس قابل للتعديل. تأتي مع تعليقة فطر جلدية يدوية باللون الفيروزي مع شرابة جلدية أنيقة معلقة على حلقة نحاسية صلبة.",
    dimensions_en: "22 cm x 18 cm x 7 cm",
    dimensions_ar: "٢٢ سم × ١٨ سم × ٧ سم",
    material_en: "100% Vegetable-Tanned Full-Grain Cognac Leather, Antique Brass Hardware, Cream Waxed Saddle Stitching",
    material_ar: "جلد طبيعي كونياك مدبوغ نباتياً ١٠٠٪، إكسسوارات نحاسية عتيقة، خياطة سراجة بخيوط شمعية كريمية",
    customizationNote_en: "Available with custom name or initials engraving. Charm motif can be customized on request.",
    customizationNote_ar: "إمكانية حفر الاسم أو الحروف الأولى. يمكن تخصيص شكل التعليقة حسب الطلب."
  },
  {
    id: "prod-floral-wallet-01",
    category: "wallets",
    name_en: "Burgundy Floral Leather Wallet with Tassel",
    name_ar: "محفظة جلدية نبيتي بزهور جلدية يدوية وشرابة أنيقة",
    price: 750,
    isCustomizable: true,
    isFeatured: true,
    tag_en: "Hand-Appliqué Floral • Zip Coin Pocket • ID Window",
    tag_ar: "زهور جلدية يدوية • جيب سحاب • نافذة هوية",
    image: "assets/images/product-floral-wallet-01.jpg",
    gallery: [
      "assets/images/product-floral-wallet-01.jpg",
      "assets/images/product-floral-wallet-02.jpg"
    ],
    description_en: "A beautifully handcrafted compact wallet in rich burgundy full-grain leather, adorned with a hand-cut and hand-stitched leather floral appliqué — featuring teal feather-shaped leaves and a layered red and white flower blossom. The wallet opens to reveal a highly organized interior: multiple card slots, a clear ID window, a cash compartment, and a secure antique brass zip coin pocket with a matching leather tassel pull. The Zahra brand mark is embossed on the interior. Comes packaged in a Zahra Leather Crafts gift bag.",
    description_ar: "محفظة مدمجة راقية مصنوعة يدويًا من الجلد الطبيعي الفاخر بلون نبيتي غني، مزيّنة بزخرفة زهور جلدية مقصوصة ومخيطة يدويًا — تتضمن أوراق ريش فيروزية وزهرة طبقية حمراء وبيضاء مبهجة. تنفتح المحفظة على مساحة داخلية منظمة بعناية: فتحات متعددة للبطاقات، ونافذة شفافة للهوية، وقسم للأوراق النقدية، وجيب سحاب نحاسي عتيق آمن للعملات المعدنية مع شرابة جلدية أنيقة. ختم شعار زهرة منقوش على الجانب الداخلي. تُسلَّم في كيس هدايا زهرة للمصنوعات الجلدية.",
    dimensions_en: "11 cm x 8 cm (closed) — Compact bi-fold profile",
    dimensions_ar: "١١ سم × ٨ سم (مغلقة) — محفظة ثنائية الطي مدمجة",
    material_en: "100% Full-Grain Burgundy Leather, Hand-Cut Leather Floral Appliqué, Antique Brass Zipper, Waxed Saddle Stitching",
    material_ar: "جلد طبيعي نبيتي فاخر ١٠٠٪، زخرفة زهور جلدية مقصوصة يدويًا، سحاب نحاسي عتيق، خياطة سراجة بخيوط مشمعة",
    customizationNote_en: "Available with custom name or initials engraving on the interior. Floral motif colors can be customized on request.",
    customizationNote_ar: "إمكانية حفر الاسم أو الحروف الأولى على الجانب الداخلي. يمكن تخصيص ألوان الزهور حسب الطلب."
  },
  {
    id: "prod-daisy-wallet-01",
    category: "wallets",
    name_en: "Hand-Tooled Daisy Garden Long Wallet",
    name_ar: "محفظة طويلة بنقوش زهور الأقحوان اليدوية",
    price: 780,
    isCustomizable: true,
    isFeatured: true,
    tag_en: "Hand-Tooled Floral Art • Multi-Card Interior",
    tag_ar: "نقش زهور يدوي • فتحات متعددة للبطاقات",
    image: "assets/images/product-daisy-wallet-01.png",
    gallery: [
      "assets/images/product-daisy-wallet-01.png",
      "assets/images/product-daisy-wallet-02.png",
      "assets/images/product-daisy-wallet-03.png"
    ],
    description_en: "A distinctive long wallet handcrafted from natural vegetable-tanned leather and covered with hand-tooled daisy artwork. Warm rust-colored flower centers bring the detailed botanical pattern to life, while two antique brass snap closures keep the wallet secure. Inside, a full-length arrangement of card slots keeps everyday essentials organized in an elegant, slim profile.",
    description_ar: "محفظة طويلة مميزة مصنوعة يدويًا من الجلد الطبيعي المدبوغ نباتيًا، ومزينة بالكامل بنقوش زهور الأقحوان المحفورة يدويًا. تضيف مراكز الزهور الملونة بدرجات الصدأ دفئًا إلى التصميم النباتي الدقيق، بينما يحافظ زرا الإغلاق النحاسيان على محتويات المحفظة بأمان. تضم من الداخل مجموعة من فتحات البطاقات الممتدة بطول المحفظة لتنظيم الاحتياجات اليومية بأناقة.",
    dimensions_en: "19 cm x 9.5 cm (closed)",
    dimensions_ar: "١٩ سم × ٩.٥ سم (مغلقة)",
    material_en: "Vegetable-Tanned Full-Grain Leather, Hand-Tooled Artwork, Antique Brass Snaps, Waxed Saddle Stitching",
    material_ar: "جلد طبيعي كامل الحبيبات مدبوغ نباتيًا، نقش يدوي، أزرار نحاسية عتيقة، خياطة سراجة بخيوط مشمعة",
    customizationNote_en: "Floral colors and interior name engraving can be customized on request.",
    customizationNote_ar: "يمكن تخصيص ألوان الزهور وإضافة حفر الاسم على الجزء الداخلي حسب الطلب."
  },
  {
    id: "prod-navy-charm-crossbody-01",
    category: "bags",
    name_en: "Midnight Navy Leather Crossbody with Leaf Charm",
    name_ar: "حقيبة كروس جلد كحلي مع تعليقة أوراق",
    price: 1350,
    isCustomizable: true,
    isFeatured: true,
    tag_en: "Pebbled Leather • Detachable Charm • Zip Closure",
    tag_ar: "جلد محبب • تعليقة قابلة للفصل • إغلاق بسحاب",
    image: "assets/images/product-navy-charm-crossbody-01.png",
    gallery: [
      "assets/images/product-navy-charm-crossbody-01.png",
      "assets/images/product-navy-charm-crossbody-02.png"
    ],
    description_en: "A sleek everyday crossbody handcrafted from rich midnight-navy pebbled leather. Its slim structured profile features a secure full-length zip closure, an exterior slip pocket, an adjustable leather strap with an ornate antique-brass buckle, and a detachable handcrafted leaf-and-star tassel charm for a distinctive finishing touch.",
    description_ar: "حقيبة كروس يومية أنيقة مصنوعة يدويًا من الجلد الطبيعي المحبب بلون كحلي داكن. تتميز بتصميم رفيع ومتماسك، وإغلاق آمن بسحاب ممتد بطول الحقيبة، وجيب خارجي سهل الوصول، وحزام جلدي قابل للتعديل بإبزيم نحاسي عتيق مزخرف، بالإضافة إلى تعليقة يدوية قابلة للفصل بتصميم أوراق ونجمة وشرابة جلدية.",
    dimensions_en: "28 cm x 16 cm x 6 cm",
    dimensions_ar: "٢٨ سم × ١٦ سم × ٦ سم",
    material_en: "Full-Grain Pebbled Leather, Antique Brass Hardware, Waxed Saddle Stitching",
    material_ar: "جلد طبيعي كامل الحبيبات محبب، إكسسوارات نحاسية عتيقة، خياطة سراجة بخيوط مشمعة",
    customizationNote_en: "Available with custom strap length, personalized name engraving, or a made-to-order charm motif.",
    customizationNote_ar: "متوفرة بطول حزام مخصص، أو حفر الاسم، أو تصميم تعليقة حسب الطلب."
  }
];

const TRANSLATIONS = {
  ar: {
    // Header & Global
    announcement: "صناعة يدوية في الإسكندرية 🏛️ | توصيل في جميع أنحاء مصر",
    searchPlaceholder: "ابحث عن منتج، حقيبة، محفظة...",
    searchTitle: "البحث في المنتجات",
    searchResults: "نتائج البحث",
    searchNoResults: "لم يتم العثور على منتجات مطابقة.",
    orderViaWhatsApp: "اطلب عبر واتساب",
    whatsappBadge: "تواصل معنا مباشرة عبر واتساب",
    languageName: "English",
    langCode: "EN",
    
    // Navigation
    navHome: "الرئيسية",
    navShop: "جميع المنتجات",
    navBags: "حقائب وكروس",
    navWallets: "محافظ وكروت",
    navPassports: "أغلفة جواز السفر",
    navBelts: "أحزمة جلدية",
    navQuran: "أغلفة المصحف",
    navCustom: "طلبات خاصة",
    navProducts: "المنتجات",
    navAboutShort: "من نحن",
    navAbout: "قصتنا وحرفتنا",
    navContact: "تواصل معنا",
    // Reviews Page
    navReviews: "آراء العملاء",
    reviewsTitle: "آراء عملائنا وتجاربهم",
    reviewsSubtitle: "فخورون بثقة عملائنا في قطع زهرة الجلدية المصنوعة يدوياً بحب وإتقان",
    allReviewsBtn: "عرض كل التقييمات",
    leaveReviewBtn: "شاركنا تجربتك",
    verifiedReviews: "تقييم معتمد",
    shareExperienceTitle: "✍️ شاركنا تجربتك مع منتجات زهرة",
    shareExperienceSubtitle: "رأيك يهمنا ويساعد الآخرين في اختيار القطعة المثالية لهم",
    fieldNameLabel: "الاسم بالكامل *",
    fieldNamePlaceholder: "مثال: أحمد عبد الله",
    reviewLocationLabel: "المحافظة أو المدينة *",
    reviewLocationPlaceholder: "مثال: الإسكندرية أو القاهرة",
    ratingLabel: "تقييمك للمنتج والتجربة *",
    uploadPhotoLabel: "صورة لقطعتك الجلدية (اختياري، تسعدنا مشاركتك!)",
    uploadPhotoPrompt: "انقر لاختيار صورة من هاتفك أو جهازك",
    uploadPhotoHelp: "يدعم صور JPG, PNG حتى 5 ميجابايت",
    reviewCommentLabel: "تفاصيل رأيك وتجربتك *",
    reviewCommentPlaceholder: "كيف كانت جودة الجلد، الخياطة، والتغليف؟ هل ناسبت توقعاتك؟",
    submitReviewBtn: "إرسال التقييم",
    approvedReviewsTitle: "تجارب العملاء المعتمدة",
    approvedReviewsSubtitle: "شهادات حقيقية من مقتني منتجات زهرة في مصر والعالم",
    noReviewsYet: "لا توجد تقييمات منشورة بعد",
    beFirstToReview: "كن أول من يشاركنا رأيه وتجربته عبر النموذج أعلاه!",
    reviewSuccessTitle: "شكراً لمشاركتك القيّمة!",
    reviewSuccessMsg: "تم إرسال تقييمك بنجاح. وحرصاً على مصداقية المنصة، سيظهر تقييمك للجميع فور اعتماده من إدارة ورشة زهرة.",
    reviewSuccessClose: "حسناً، فهمت",

    // Hero Section
    heroBadge: "جلود طبيعية ١٠٠٪",
    heroTitle: "أصالة الجلد الطبيعي.. بتفاصيل تصنع خصيصاً لك",
    heroSubtitle: "منتجات جلدية يدوية الصنع تجمع بين متانة التراث المصري، وأناقة التصميم العصري، مع إمكانية حفر الأسماء والخط العربي المميز.",
    heroCtaPrimary: "استكشف المجموعة",
    heroCtaSecondary: "اطلب تصميمك الخاص",
    heroFeature1: "جلد طبيعي مصري فاخر",
    heroFeature2: "خياطة يدوية دقيقة",
    heroFeature3: "تخصيص وحفر أسماء",

    // Categories Section
    categoriesTitle: "تسوق حسب الفئة",
    categoriesSubtitle: "قطع متقنة صممت لتدوم مدى الحياة وتزداد جمالاً مع كل استخدام",
    categoryItemsCount: "منتجات",
    exploreCategory: "عرض المنتجات",

    // Featured / Bestsellers
    featuredTitle: "المنتجات الأكثر طلباً",
    featuredSubtitle: "منتجات مفضلة لدى عملائنا مصنوعة بأعلى درجات العناية الحرفية",
    viewAllProducts: "مشاهدة كافة المنتجات",
    viewDetails: "تفاصيل المنتج",
    quickOrder: "طلب سريع",
    customizableBadge: "قابل للتخصيص",

    // Custom Orders Banner
    customBannerBadge: "خدمة التخصيص والهدايا المصنوعة خصيصاً",
    customBannerTitle: "اصنع قطعتك بلمستك الخاصة: أسماء، حفر، ورسم يدوي",
    customBannerDesc: "في زهرة، نؤمن أن كل قطعة جلدية يجب أن تحكي قصتك. نوفر لك إمكانية حفر الأسماء، الحروف الأولى، أبيات الشعر والخط العربي الأصيل، أو رسم زخارف الماندالا بالألوان الزاهية على منتجاتك المفضلة.",
    customFeature1: "حفر ودق فريد للأسماء والحروف أو اللوجو بالأختام المخصصة",
    customFeature2: "كتابة بالخط العربي التراثي (الثلث، الديواني، الرقعة)",
    customFeature3: "تنفيذ هدايا تذكارية وهدايا شركات حسب الطلب",
    customBannerCta: "ابدأ طلباً مخصصاً",
    customOrderModalTitle: "ابدأ طلباً مخصصاً",
    customOrderModalSubtitle: "ارفع صور التصميم المطلوب واكتب كل تفاصيل القطعة لنجهز لك التسعير.",
    customOrderImageLabel: "صور المنتج أو التصميم المطلوب *",
    customOrderImagePrompt: "اختر صورة أو أكثر من جهازك",
    customOrderImageHelp: "يمكنك رفع حتى 10 صور مرجعية لإرسالها مباشرة مع طلبك.",
    customOrderDescriptionLabel: "وصف القطعة المطلوبة *",
    customOrderDescriptionPlaceholder: "نوع القطعة، شكلها، الجيوب، النقوش، الاسم أو الخط المطلوب...",
    customOrderColorLabel: "اللون *",
    customOrderColorPlaceholder: "مثال: بني عسلي",
    customOrderColorPrompt: "اختر اللون المطلوب من لوحة الألوان أو حدد درجة مخصصة",
    customOrderDimensionsLabel: "المقاسات *",
    customOrderDimensionsPlaceholder: "الطول × العرض × الارتفاع",
    customOrderNotesLabel: "تفاصيل أو ملاحظات إضافية (اختياري)",
    customOrderNotesPlaceholder: "نوع الجلد، لون الخيط، الموعد المطلوب، أو أي ملاحظات أخرى",
    customOrderSendBtn: "إرسال الطلب المخصص",
    customOrderDisclaimer: "سيتم حفظ طلبك المخصص مع الصور في نظام الطلبات، ثم فتح واتساب برقم الطلب للتأكيد.",

    // About Teaser
    aboutTeaserBadge: "قصة زهرة • ورشتنا في الإسكندرية",
    aboutTeaserTitle: "شغف صناعة الجلد الطبيعي من قلب عروس البحر المتوسط",
    aboutTeaserText: "بدأت رحلتنا في الإسكندرية بحلم إحياء فنون الدباغة والصناعة اليدوية المصرية. نختار جلودنا بعناية فائقة، ونقصها ونثقبها ونخيطها يدويًا غرزة بغرزة باستخدام خيوط مشمعة وإكسسوارات نحاسية متينة، لنقدم لك قطعاً فريدة تدوم لأجيال وتكتسب شخصية تزداد سحراً مع مرور السنوات.",
    aboutTeaserLink: "تعرف على قصتنا الكاملة",
    aboutStat1Val: "١٠٠٪",
    aboutStat1Label: "جلد طبيعي يدوي",
    aboutStat2Val: "١٠٠٠+",
    aboutStat2Label: "قطعة مخصصة صُنعت بحب",
    aboutStat3Val: "الإسكندرية",
    aboutStat3Label: "ورشة عمل مصرية أصيلة",

    // Instagram Feed Teaser
    instaTitle: "تابعنا على مواقع التواصل",
    instaSubtitle: "كواليس الورشة، تفاصيل الخياطة، وآخر إبداعات عملائنا المخصصة",
    instaCta: "تابعنا على إنستغرام",
    facebookCta: "تابعنا على فيسبوك",

    // Shop Catalog Page
    shopTitle: "كتالوج المنتجات الحرفية",
    shopSubtitle: "تصفح مجموعتنا الكاملة من الحقائب والمحافظ والإكسسوارات المصنوعة يدويًا في مصر",
    filterAll: "الكل",
    filterCustomizableOnly: "المنتجات القابلة للتخصيص فقط",
    sortBy: "ترتيب حسب:",
    sortFeatured: "المميز والأكثر طلباً",
    sortPriceLow: "السعر: من الأقل للأعلى",
    sortPriceHigh: "السعر: من الأعلى للأقل",
    showingProducts: "عرض",
    ofProducts: "من أصل",

    // Product Detail Page
    productHomeBreadcrumb: "الرئيسية",
    productShopBreadcrumb: "المتجر",
    specifications: "مواصفات القطعة",
    materialLabel: "نوع الجلد والخامات:",
    dimensionsLabel: "الأبعاد والمقاس:",
    customizationBoxTitle: "إمكانية التخصيص والحفر اليدوي",
    customizationBoxDesc: "يمكنك إضافة اسمك، حروفك الأولى، أو عبارة بالخط العربي عند الطلب.",
    customPreviewPlaceholder: "اكتب الاسم أو العبارة لمعاينة طلبك (مثال: سارة محمد)",
    quantityLabel: "الكمية المطلوبة:",
    orderNowWhatsApp: "اطلب الآن عبر واتساب",
    orderHelpText: "سيتم فتح محادثة واتساب مباشرة مع ورشة زهرة لتأكيد مقاساتك وتفاصيل حفر الاسم وعنوان الشحن.",
    guaranteeTitle: "ضمان زهرة للحرف اليدوية:",
    guarantee1: "جلد طبيعي مصري أصيل مدبوغ نباتياً بالكامل.",
    guarantee2: "خياطة يدوية بخيوط مشمعة لا تنقطع.",
    guarantee3: "معاينة التصميم وتفاصيل الخط العربي قبل التنفيذ.",
    relatedProductsTitle: "قطع أخرى قد تنال إعجابك",

    // WhatsApp Order Modal
    modalTitle: "تأكيد طلبك عبر واتساب",
    modalSubtitle: "اكتب بياناتك عشان نجهز رسالة طلبك ونبعتها مباشرة لورشة زهرة في الإسكندرية",
    shippingFeeNote: "تضاف رسوم الشحن",
    modalProductLabel: "المنتج المحدد:",
    modalQuantityLabel: "الكمية:",
    fieldNameLabel: "الاسم بالكامل *",
    fieldNamePlaceholder: "مثال: أحمد محمود",
    fieldPhoneLabel: "رقم الهاتف / واتساب *",
    fieldPhonePlaceholder: "مثال: 01012345678",
    fieldSecondaryPhoneLabel: "رقم هاتف بديل *",
    fieldSecondaryPhonePlaceholder: "مثال: 01012345678",
    fieldAddressLabel: "عنوان التوصيل بالتفصيل *",
    fieldAddressPlaceholder: "المحافظة، المدينة، اسم الشارع، رقم العمارة، وأقرب علامة مميزة",
    fieldCustomLabel: "ملاحظات أو طلب تخصيص (اختياري)",
    fieldCustomPlaceholder: "مثال: اكتب الاسم المطلوب حفره أو أي تفاصيل خاصة",
    modalSubmitBtn: "إرسال الطلب عبر واتساب الآن",
    modalFooterNote: "سيتم تحويلك فوراً إلى محادثة واتساب الرسمية مع فريق العمل لتأكيد الطلب وبدء التنفيذ.",
    validationAlert: "من فضلك املأ البيانات المطلوبة: الاسم، رقم الهاتف، رقم الهاتف البديل، وعنوان التوصيل.",

    // About Page
    aboutHeroTitle: "حكاية شغف.. من شواطئ الإسكندرية إلى يديك",
    aboutHeroSubtitle: "نصنع كل قطعة جلدية بقلب وفكر فنان، لنحافظ على تراث الصنعة المصرية الأصيلة.",
    aboutStoryTitle: "كيف بدأت زهرة للمصنوعات الجلدية",
    aboutStoryP1: "في عصر الإنتاج التجاري السريع والمنتجات الصناعية المتشابهة، ولدت علامة 'زهرة للمصنوعات الجلدية' في الإسكندرية بواسطة نرمين حسين برؤية واضحة: إعادة الاعتبار للجلد الطبيعي وروحه الملموسة من خلال الحرفة اليدوية الصادقة.",
    aboutStoryP2: "كل قطعة نصنعها مصممة بعناية ودقة متناهية من البداية وحتى النهاية. نختار أجود أنواع الجلود المحلية، ونقص كل تصميم يدويًا، وننهي كل حافة بإتقان تام. ومن خلال خياطة كل غرزة يدويًا، نضمن أن تدوم كل قطعة مدى الحياة.",
    aboutValuesTitle: "مبادئنا الحرفية",
    val1Title: "جلود طبيعية ١٠٠٪",
    val1Desc: "لا نستخدم الجلود الصناعية أو المجمعة إطلاقاً. نختار فقط الجلود الطبيعية الحبيبية الكاملة التي تزداد فخامة مع التقادم.",
    val2Title: "تطريز وخط عربي أصيل",
    val2Desc: "ندمج جماليات الحرف العربي وزخارف الأرابيسك الإسلامية مع التصاميم الحديثة لنقدم هوية شرقية أصيلة.",
    val3Title: "قطع مخصصة وفريدة",
    val3Desc: "لا ننتج كميات تجارية متطابقة، بل نصنع كل قطعة على حدة وفق مقاسات وتفضيلات العميل وحفر اسمه المميز.",

    // Contact Page
    contactHeroTitle: "نسعد بالتواصل معك",
    contactHeroSubtitle: "سواء كنت ترغب في استفسار، طلب خاص، أو زيارة ورشتنا في الإسكندرية.. نحن في خدمتك",
    contactDirectTitle: "الطلب والاستفسار المباشر",
    contactWhatsAppBoxTitle: "واتساب الورشة الرسمي",
    contactWhatsAppDesc: "أسرع طريقة للتواصل معنا، الاستفسار عن الأسعار، وإرسال تفاصيل التخصيص وصور التصاميم.",
    contactChatBtn: "محادثة فورية على واتساب",
    contactLocationTitle: "موقعنا",
    contactLocationDesc: "الإسكندرية، جمهورية مصر العربية",
    contactHoursTitle: "أوقات الرد على الرسائل",
    contactHoursDesc: "يوميًا من ١٠ صباحًا حتى ١٠ مساءً",
    contactFormTitle: "أو أرسل استفسارك وسنرد عليك عبر واتساب",
    formMsgLabel: "رسالتك أو استفسارك بالتفصيل",
    formMsgPlaceholder: "اكتب استفسارك هنا وسنقوم بالرد عليك مباشرة...",
    formSubmitWhatsApp: "إرسال الاستفسار إلى واتساب",

    // Footer
    footerBlurb: "علامة مصرية متخصصة في المشغولات والمنتجات الجلدية الطبيعية المصنوعة يدويًا بالكامل في الإسكندرية. تفصيل، تطريز، وحفر أسماء حسب الطلب لتدوم معك مدى الحياة.",
    footerBrandDesc: "علامة مصرية متخصصة في المشغولات والمنتجات الجلدية الطبيعية المصنوعة يدويًا بالكامل في الإسكندرية. تفصيل، تطريز، وحفر أسماء حسب الطلب لتدوم معك مدى الحياة.",
    footerQuickLinks: "روابط سريعة",
    footerCategories: "الفئات",
    footerContactTitle: "معلومات التواصل",
    footerCity: "الإسكندرية، مصر",
    footerRights: "جميع الحقوق محفوظة لـ زهرة للمصنوعات الجلدية",
    footerMadeIn: "صُنع بكل فخر وشغف في مصر 🇪🇬",

    // WhatsApp Message Templates
    waProductOrderMsg: (p) => 
`السلام عليكم ورحمة الله،
أود طلب المنتج التالي من *زهرة للمصنوعات الجلدية*:

📦 *بيانات المنتج:*
• المنتج: ${p.name}
• الكمية: ${p.qty}
• السعر: ${p.price} ج.م

👤 *بيانات العميل:*
• الاسم: ${p.customerName}
• رقم الهاتف: ${p.customerPhone}
• عنوان التوصيل بالتفصيل: ${p.customerAddress}

✨ *طلب التخصيص أو الملاحظات:*
${p.customNotes ? p.customNotes : "لا يوجد تخصيص إضافي"}

---
تم إرسال هذا الطلب عبر موقع Zahra Leather Crafts`,

    waGeneralInquiryMsg: "مرحباً زهرة ، أود الاستفسار عن منتجاتكم، الأسعار، وإمكانية تنفيذ طلب مخصص.",

    // Cart UI
    cartTitle: "سلة التسوق",
    cartEmpty: "سلتك فارغة",
    cartEmptyHint: "أضف منتجات من المتجر وستظهر هنا",
    cartRemoveItem: "إزالة المنتج",
    cartTotal: "الإجمالي",
    cartCheckout: "المتابعة إلى الدفع",
    cartAddedToast: "تمت الإضافة إلى السلة",
    addToCart: "أضف إلى السلة",
    outOfStock: "غير متوفر حالياً",
    viewCart: "عرض السلة",

    // Checkout Modal
    checkoutTitle: "تأكيد طلبك",
    checkoutSubtitle: "أدخل بياناتك لإرسال طلب سلتك إلى ورشة زهرة في الإسكندرية",
    checkoutOrderSummary: "ملخص الطلب",
    checkoutTotalLabel: "الإجمالي الكلي",
    checkoutBackToCart: "← العودة للسلة",
    checkoutSendBtn: "إرسال الطلب",

    // waCartOrderMsg — multi-product cart message
    waCartOrderMsg: function (p) {
      if (p.isAr) {
        var arabicLines = p.items.map(function (item) {
          var arabicName = item.name_ar || item.name_en;
          return '\u2022 ' + arabicName + '\n  \u0627\u0644\u0643\u0645\u064a\u0629: ' + item.qty + '\n  \u0627\u0644\u0633\u0639\u0631: ' + (item.price * item.qty) + ' ' + p.currency + (item.customNote ? '\n  \u2728 \u0627\u0644\u062a\u062e\u0635\u064a\u0635: ' + item.customNote : '');
        }).join('\n\n');
        var arabicPrice = (p.coupon && p.discountAmount > 0)
          ? '\n\n\ud83d\udcb0 \u0627\u0644\u0625\u062c\u0645\u0627\u0644\u064a: ' + p.total + ' ' + p.currency + '\n\u0627\u0644\u062e\u0635\u0645: -' + p.discountAmount + ' ' + p.currency
          : '\n\n\ud83d\udcb0 \u0627\u0644\u0625\u062c\u0645\u0627\u0644\u064a: ' + p.total + ' ' + p.currency;
        return '\u0627\u0647\u0644\u0627 \u0632\u0647\u0631\u0647\n:\u0639\u0627\u064a\u0632 \u0627\u0639\u0645\u0644 \u0627\u0644\u0627\u0648\u0631\u062f\u0631 \u062f\u0647\n\n:\ud83d\udce6 \u0627\u0644\u0645\u0646\u062a\u062c\u0627\u062a \u0627\u0644\u0645\u0637\u0644\u0648\u0628\u0629\n\n' + arabicLines + arabicPrice + '\n\n\ud83d\udc64 \u0628\u064a\u0627\u0646\u0627\u062a \u0627\u0644\u0639\u0645\u064a\u0644:\n\u2022 \u0627\u0644\u0627\u0633\u0645 \u0628\u0627\u0644\u0643\u0627\u0645\u0644: ' + p.customerName + '\n\u2022 \u0631\u0642\u0645 \u0627\u0644\u0647\u0627\u062a\u0641: ' + p.customerPhone + '\n\u2022 \u0631\u0642\u0645 \u0647\u0627\u062a\u0641 \u0628\u062f\u064a\u0644: ' + p.customerSecondaryPhone + '\n\u2022 \u0639\u0646\u0648\u0627\u0646 \u0627\u0644\u062a\u0648\u0635\u064a\u0644: ' + p.customerAddress + (p.customerNotes ? '\n\n:\u2728 \u0645\u0644\u0627\u062d\u0638\u0627\u062a \u0623\u0648 \u062a\u062e\u0635\u064a\u0635\n' + p.customerNotes : '');
      }
      var lines = p.items.map(function (item) {
        var name = p.isAr ? item.name_ar : item.name_en;
        return '• ' + name + '  ×' + item.qty + '  —  ' + (item.price * item.qty) + ' ' + p.currency +
          (item.customNote ? '\n  ✨ ' + item.customNote : '');
      }).join('\n');
      lines = lines.replace(/â€¢ ([^\n]+)  أ—(\d+)  â€”  ([^\n]+)/g, 'â€¢ Product: $1\\n  Quantity: $2\\n  Price: $3');
      lines = lines.replace(/^(.+?)\s{2}.\s*(\d+)\s{2}.\s{2}([^\n]+)$/gm, function (_, name, qty, price) { return name + String.fromCharCode(10) + '  Quantity: ' + qty + String.fromCharCode(10) + '  Price: ' + price; });
      var priceBlock = (p.coupon && p.discountAmount > 0)
        ? '\n\n• المجموع الفرعي: ' + p.subtotal + ' ' + p.currency +
          '\n• كود الخصم (' + p.coupon.code + ' - ' + p.coupon.discount_percent + '%): -' + p.discountAmount + ' ' + p.currency +
          '\n💰 *الإجمالي النهائي: ' + p.total + ' ' + p.currency + '*'
        : '\n\n💰 *الإجمالي: ' + p.total + ' ' + p.currency + '*';
      return 'السلام عليكم ورحمة الله،\nأود تقديم طلب من *زهرة للمصنوعات الجلدية*:\n\n📦 *المنتجات المطلوبة:*\n' + lines +
        priceBlock + '\n\n👤 *بيانات العميل:*\n• الاسم: ' + p.customerName +
        '\n• رقم الهاتف: ' + p.customerPhone + '\n• رقم هاتف بديل: ' + p.customerSecondaryPhone + '\n• عنوان التوصيل: ' + p.customerAddress +
        (p.customerNotes ? '\n\n✨ *ملاحظات:*\n' + p.customerNotes : '');
    }
  },

  en: {
    // Header & Global
    announcement: "Handcrafted in Alexandria 🏛️ | Custom orders | Shipping all over Egypt",
    searchPlaceholder: "Search for bags, wallets, passport covers...",
    searchTitle: "Search Handcrafted Products",
    searchResults: "Search Results",
    searchNoResults: "No products matched your search.",
    orderViaWhatsApp: "Order via WhatsApp",
    whatsappBadge: "Direct Workshop Consultation via WhatsApp",
    languageName: "العربية",
    langCode: "AR",
    
    // Navigation
    navHome: "Home",
    navShop: "All Products",
    navBags: "Crossbody & Bags",
    navWallets: "Wallets & Cards",
    navPassports: "Passport Holders",
    navBelts: "Belts",
    navQuran: "Quran Covers",
    navCustom: "Custom Orders",
    navProducts: "Products",
    navAboutShort: "About",
    navAbout: "About & Craft",
    navContact: "Contact Us",
    // Reviews Page
    navReviews: "Reviews",
    reviewsTitle: "What Our Customers Say",
    reviewsSubtitle: "Honest feedback from people who love authentic Egyptian leather craftsmanship",
    allReviewsBtn: "View All Reviews",
    leaveReviewBtn: "Share Your Experience",
    reviewLocationLabel: "City or Governorate *",
    reviewLocationPlaceholder: "e.g. Alexandria or Cairo",
    verifiedReviews: "verified reviews",
    shareExperienceTitle: "✍️ Share Your Experience with Zahra",
    shareExperienceSubtitle: "Your feedback helps others choose the perfect piece",
    fieldNameLabel: "Full Name *",
    fieldNamePlaceholder: "e.g. Ahmed Mohamed",
    ratingLabel: "Your Rating *",
    uploadPhotoLabel: "Product photo (Optional)",
    uploadPhotoPrompt: "Click to choose a photo",
    uploadPhotoHelp: "Supports JPG, PNG up to 5MB",
    reviewCommentLabel: "Your Review *",
    reviewCommentPlaceholder: "How was the leather quality, stitching, and packaging?",
    submitReviewBtn: "Submit Review",
    approvedReviewsTitle: "Verified Customer Experiences",
    approvedReviewsSubtitle: "Real testimonials from Zahra leather owners",
    noReviewsYet: "No reviews published yet",
    beFirstToReview: "Be the first to share your experience!",
    reviewSuccessTitle: "Thank you for your valuable feedback!",
    reviewSuccessMsg: "Your review has been successfully submitted and is pending approval by our team.",
    reviewSuccessClose: "Got it",

    // Hero Section
    heroBadge: "100% Genuine Leather",
    heroTitle: "Egyptian Leather, Crafted Exclusively for You",
    heroSubtitle: "Heritage leather goods blending timeless craftsmanship with modern refinement.",
    heroCtaPrimary: "Explore Collection",
    heroCtaSecondary: "Order custom made piece",
    heroFeature1: "100% Genuine Full-Grain Leather",
    heroFeature2: "Hand-Stitched Durability",
    heroFeature3: "Custom Name Engraving",

    // Categories Section
    categoriesTitle: "Shop by Category",
    categoriesSubtitle: "Curated heirloom leather pieces designed to age gracefully with daily use",
    categoryItemsCount: "items",
    exploreCategory: "View Collection",

    // Featured / Bestsellers
    featuredTitle: "Featured & Bestsellers",
    featuredSubtitle: "Our most coveted handcrafted creations, tailored with obsessive attention to detail",
    viewAllProducts: "View All Products",
    viewDetails: "View Details",
    quickOrder: "Quick Order",
    customizableBadge: "Customizable",

    // Custom Orders Banner
    customBannerBadge: "Personalization & Custom-made Gifts",
    customBannerTitle: "Make it truly yours: Names, Engravings, and Hand-Painted Mandalas",
    customBannerDesc: "At Zahra, we believe every piece should tell a personal story. We personalize our leather goods with custom foil-stamped names, initials, poetic Arabic calligraphy, or vibrant hand-painted turquoise and mustard motifs.",
    customFeature1: "Hot foil or blind stamped monograms and names",
    customFeature2: "Authentic Arabic calligraphy scripts (Thuluth, Diwani, Ruq'ah)",
    customFeature3: "Tailored bespoke dimensions and corporate keepsake gifting",
    customBannerCta: "Start Custom Order",
    customOrderModalTitle: "Start Custom Order",
    customOrderNameLabel: "Full Name *",
    customOrderNamePlaceholder: "Your full name",
    customOrderPhoneLabel: "Phone Number *",
    customOrderPhonePlaceholder: "Primary phone number",
    customOrderSecondaryPhoneLabel: "Secondary Phone *",
    customOrderSecondaryPhonePlaceholder: "Secondary phone number",
    customOrderLocationLabel: "Delivery Location *",
    customOrderLocationPlaceholder: "City, area, and address",
    customOrderModalSubtitle: "Upload reference photos and tell us exactly how you want your piece made.",
    customOrderImageLabel: "Product or design reference photos *",
    customOrderImagePrompt: "Choose one or more photos from your device",
    customOrderImageHelp: "Upload up to 10 reference photos to send directly with your request.",
    customOrderDescriptionLabel: "Describe the piece you want *",
    customOrderDescriptionPlaceholder: "Product type, shape, pockets, artwork, name, or calligraphy...",
    customOrderColorLabel: "Color *",
    customOrderColorPlaceholder: "e.g. Honey brown",
    customOrderColorPrompt: "Choose a color from the palette or pick any custom shade",
    customOrderDimensionsLabel: "Dimensions *",
    customOrderDimensionsPlaceholder: "Length × width × height",
    customOrderNotesLabel: "Additional details",
    customOrderNotesPlaceholder: "Leather type, thread color, deadline, or any other requirements",
    customOrderSendBtn: "Submit Custom Order",
    customOrderDisclaimer: "Your custom order and photos will be saved to our orders system for pricing, then WhatsApp will open with your order number.",

    // About Teaser
    aboutTeaserBadge: "The Zahra Story • Alexandria Workshop",
    aboutTeaserTitle: "Reviving Heritage Leathercraft by the Mediterranean Sea",
    aboutTeaserText: "Our journey began in Alexandria with a mission to preserve the tactile art of Egyptian leathercraft. We hand-select premium vegetable-tanned hides, hand-cut each pattern, and bevel and hand-stitch every seam using wax thread and solid brass fixtures, ensuring a piece that endures for generations.",
    aboutTeaserLink: "Read Our Full Craft Story",
    aboutStat1Val: "100%",
    aboutStat1Label: "Handmade Full-Grain Leather",
    aboutStat2Val: "1,000+",
    aboutStat2Label: "Personalized Pieces Crafted",
    aboutStat3Val: "Alexandria",
    aboutStat3Label: "Authentic Egyptian Workshop",

    // Instagram Feed Teaser
    instaTitle: "Follow Us",
    instaSubtitle: "Behind the bench, stitching highlights, and latest custom creations",
    instaCta: "Follow @zahraleathercrafts",
    facebookCta: "Follow us on Facebook",

    // Shop Catalog Page
    shopTitle: "Leather Catalog",
    shopSubtitle: "Browse our complete collection of handmade bags, wallets, belts, and accessories",
    filterAll: "All Pieces",
    filterCustomizableOnly: "Customizable Only",
    sortBy: "Sort by:",
    sortFeatured: "Featured & Bestsellers",
    sortPriceLow: "Price: Low to High",
    sortPriceHigh: "Price: High to Low",
    showingProducts: "Showing",
    ofProducts: "of",

    // Product Detail Page
    productHomeBreadcrumb: "Home",
    productShopBreadcrumb: "Shop",
    specifications: "Craft Specifications",
    materialLabel: "Leather & Materials:",
    dimensionsLabel: "Dimensions:",
    customizationBoxTitle: "Personalization & Custom Engraving Available",
    customizationBoxDesc: "Personalize this item with your name, initials, or custom Arabic calligraphy during order.",
    customPreviewPlaceholder: "Type your name or initials to preview (e.g. OMAR / عمر)",
    quantityLabel: "Quantity:",
    orderNowWhatsApp: "Order via WhatsApp",
    orderHelpText: "Opens a direct WhatsApp consultation with Zahra's workshop to confirm your custom engraving, sizing, and shipping address.",
    guaranteeTitle: "Zahra Craft Guarantee:",
    guarantee1: "100% Genuine Egyptian full-grain vegetable-tanned leather.",
    guarantee2: "Indestructible hand-stitched saddle seam with waxed thread.",
    guarantee3: "Design proof & calligraphy preview sent before crafting.",
    relatedProductsTitle: "You May Also Like",

    // WhatsApp Order Modal
    modalTitle: "Complete Order via WhatsApp",
    modalSubtitle: "Enter your delivery details to generate an instant order message to our Alexandria workshop",
    shippingFeeNote: "Shipping fees will be added",
    modalProductLabel: "Selected Item:",
    modalQuantityLabel: "Quantity:",
    fieldNameLabel: "Full Name *",
    fieldNamePlaceholder: "e.g. Omar Al-Fayed",
    fieldPhoneLabel: "Phone Number / WhatsApp *",
    fieldPhonePlaceholder: "e.g. 01014954900",
    fieldSecondaryPhoneLabel: "Secondary Phone Number *",
    fieldSecondaryPhonePlaceholder: "e.g. 01012345678",
    fieldAddressLabel: "Location Details *",
    fieldAddressPlaceholder: "City, area, street, building, and landmark",
    fieldCustomLabel: "Customization, Name to Engrave, or Notes (Optional)",
    fieldCustomPlaceholder: "e.g. Engrave initials 'O.F' in gold foil on bottom right corner",
    modalSubmitBtn: "Send Order via WhatsApp Now",
    modalFooterNote: "You will be directed straight to our official WhatsApp Business chat (+20 1014954900) with your pre-filled order.",
    validationAlert: "Please fill in all required fields (Full Name, Phone Number, and Full Delivery Address).",

    // About Page
    aboutHeroTitle: "A Passion for Egyptian Leather, Born in Alexandria",
    aboutHeroSubtitle: "We craft each leather piece with the heart and patience of an artisan, honoring centuries of Egyptian leathercrafts.",
    aboutStoryTitle: "How Zahra Leather Crafts started",
    aboutStoryP1: "In an era of mass industrial production and synthetic imitations, Zahra Leather Crafts was founded in Alexandria by Nermin Hussein with a clear purpose: to restore the dignity and tactile soul of genuine leather through honest handcraft.",
    aboutStoryP2: "Every piece we create is built with care and precision from start to finish. We select high-quality local leathers, cut each design by hand, and finish every edge to perfection. By hand-stitching every seam, we ensure every item is made to last a lifetime.",
    aboutValuesTitle: "Our Craft Philosophy",
    val1Title: "100% Genuine Egyptian Leather",
    val1Desc: "No synthetic PU, no bonded leather scraps. Only natural full-grain hides that develop a rich, personal patina over years of use.",
    val2Title: "Heritage Arabic Calligraphy",
    val2Desc: "We celebrate Arab cultural identity by blending classical calligraphy and Arabesque geometry with minimalist modern silhouettes.",
    val3Title: "Bespoke Personalization",
    val3Desc: "Every order can be custom-made with your name, initials, custom dimensions, or tailored thread colors.",

    // Contact Page
    contactHeroTitle: "We'd Love to Hear From You",
    contactHeroSubtitle: "Whether you need a custom bespoke commission, product advice, or wholesale inquiry — we are here to help.",
    contactDirectTitle: "Direct WhatsApp Ordering & Support",
    contactWhatsAppBoxTitle: "Official WhatsApp Workshop",
    contactWhatsAppDesc: "The fastest way to reach us for custom sketches, price inquiries, and delivery updates.",
    contactChatBtn: "Start Direct WhatsApp Chat",
    contactLocationTitle: "Workshop Location",
    contactLocationDesc: "Alexandria, Egypt",
    contactHoursTitle: "Direct Support Hours",
    contactHoursDesc: "Daily from 10:00 AM – 10:00 PM (Cairo Time)",
    contactFormTitle: "Or Send an Inquiry (Hands off to WhatsApp)",
    formMsgLabel: "Your Message or Custom Request",
    formMsgPlaceholder: "Describe your custom piece or question here...",
    formSubmitWhatsApp: "Send Message via WhatsApp",

    // Footer
    footerBlurb: "A master-crafted Egyptian brand specializing in 100% genuine handmade leather goods based in Alexandria. Custom engravings, Arabic calligraphy, and personalized gifts made to last a lifetime.",
    footerBrandDesc: "A master-crafted Egyptian brand specializing in 100% genuine handmade leather goods based in Alexandria. Custom engravings, Arabic calligraphy, and personalized gifts made to last a lifetime.",
    footerQuickLinks: "Quick Links",
    footerCategories: "Categories",
    footerContactTitle: "Contact Info",
    footerCity: "Alexandria, Egypt",
    footerRights: "All Rights Reserved to Zahra Leather Crafts",
    footerMadeIn: "Proudly Handcrafted in Alexandria 🏛️",

    // WhatsApp Message Templates
    waProductOrderMsg: (p) => 
`Hello Zahra Leather Crafts,
I would like to order the following handcrafted item:

📦 *Order Details:*
• Product: ${p.name}
• Quantity: ${p.qty}
• Price: ${p.price} EGP

👤 *Customer Information:*
• Full Name: ${p.customerName}
• Phone Number: ${p.customerPhone}
• Delivery Address: ${p.customerAddress}

✨ *Customization Request / Notes:*
${p.customNotes ? p.customNotes : "No custom notes"}

---
Sent via Zahra Leather Crafts website`,

    waGeneralInquiryMsg: "Hello Zahra Leather Crafts, I would like to inquire about your handcrafted products, prices, and custom bespoke orders.",

    // Cart UI
    cartTitle: "Shopping Cart",
    cartEmpty: "Your cart is empty",
    cartEmptyHint: "Browse the shop and add items — they'll appear here",
    cartRemoveItem: "Remove item",
    cartTotal: "Total",
    cartCheckout: "Proceed to Checkout",
    cartAddedToast: "Added to cart",
    addToCart: "Add to Cart",
    outOfStock: "Out of Stock",
    viewCart: "View Cart",

    // Checkout Modal
    checkoutTitle: "Confirm Your Order",
    checkoutSubtitle: "Enter your details to send your cart order to Zahra Workshop in Alexandria",
    checkoutOrderSummary: "Order Summary",
    checkoutTotalLabel: "Grand Total",
    checkoutBackToCart: "← Back to Cart",
    checkoutSendBtn: "Send Order",

    // waCartOrderMsg — multi-product cart message
    waCartOrderMsg: function (p) {
      var lines = p.items.map(function (item) {
        var name = p.isAr ? item.name_ar : item.name_en;
        return '• ' + name + '  ×' + item.qty + '  —  ' + (item.price * item.qty) + ' ' + p.currency +
          (item.customNote ? '\n  ✨ ' + item.customNote : '');
      }).join('\n');
      lines = lines.replace(/â€¢ ([^\n]+)  أ—(\d+)  â€”  ([^\n]+)/g, 'â€¢ Product: $1\\n  Quantity: $2\\n  Price: $3');
      lines = lines.replace(/^(.+?)\s{2}.\s*(\d+)\s{2}.\s{2}([^\n]+)$/gm, function (_, name, qty, price) { return name + String.fromCharCode(10) + '  Quantity: ' + qty + String.fromCharCode(10) + '  Price: ' + price; });
      var priceBlock = (p.coupon && p.discountAmount > 0)
        ? '\n\n• Subtotal: ' + p.subtotal + ' ' + p.currency +
          '\n• Discount (' + p.coupon.code + ' - ' + p.coupon.discount_percent + '%): -' + p.discountAmount + ' ' + p.currency +
          '\n💰 *Final Total: ' + p.total + ' ' + p.currency + '*'
        : '\n\n💰 *Total: ' + p.total + ' ' + p.currency + '*';
      return 'Hello Zahra Leather Crafts,\nI would like to place the following order:\n\n📦 *Items Ordered:*\n' + lines +
        priceBlock + '\n\n👤 *Customer Details:*\n• Full Name: ' + p.customerName +
        '\n• Phone: ' + p.customerPhone + '\n• Secondary Phone: ' + p.customerSecondaryPhone + '\n• Delivery Address: ' + p.customerAddress +
        (p.customerNotes ? '\n\n✨ *Notes / Customization:*\n' + p.customerNotes : '');
    }
  }
};
