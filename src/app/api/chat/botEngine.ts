import { products, Product } from "@/app/Website/Header/data/products";

/**
 * بات قانون‌محور فروشگاه (بدون هوش مصنوعی، بدون API Key، بدون اینترنت)
 * پیام کاربر را بررسی می‌کند، کلمه‌های کلیدی را پیدا می‌کند و جواب آماده می‌دهد.
 *
 * برای اضافه کردن سوال جدید: یک آیتم به آرایه INTENTS اضافه کن.
 * برای اضافه کردن اسم دیگر برای یک محصول: آرایه PRODUCT_ALIASES را ویرایش کن.
 */

type Lang = "fa" | "en";
type Text = { fa: string; en: string };

// ---------- نرمال‌سازی متن ----------

function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/ة/g, "ه")
    .replace(/[ً-ٰٟـ]/g, "") // اعراب و کشیده
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/‌/g, " ") // نیم‌فاصله
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function prepare(keywords: string[]): string[] {
  return keywords.map(normalize);
}

/** آیا یکی از کلمه‌های کلیدی در پیام هست؟ */
function hasAny(text: string, tokens: string[], keywords: string[]): boolean {
  return keywords.some((kw) => {
    if (kw.includes(" ")) return text.includes(kw);
    return tokens.some(
      (t) => t === kw || (kw.length >= 4 && t.startsWith(kw))
    );
  });
}

// ---------- اطلاعات محصولات ----------

const CATEGORY_FA: Record<string, string> = {
  Furniture: "مبلمان",
  Audio: "صوتی",
  Lighting: "روشنایی",
  Decor: "دکور",
};

const DESCRIPTION_FA: Record<string, string> = {
  "1": "صندلی گهواره‌ای بتنی با طراحی مدرن و مینیمال.",
  "2": "اسپیکر بی‌سیم با صدای غنی و ظاهری شیک.",
  "3": "صندلی راحتی با فرم مدرن و تمیز.",
  "4": "لامپ آویز با نور گرم، مناسب اتاق نشیمن.",
  "5": "میز کناری کوچک از چوب طبیعی با پرداخت طبیعی.",
  "6": "ست گلدان‌های سرامیکی دست‌ساز با فرم‌های هماهنگ.",
};

// کلمه‌هایی که کاربر برای هر محصول می‌نویسد (id همان id در products.ts است)
const PRODUCT_ALIASES: { ids: string[]; keywords: string[] }[] = [
  { ids: ["1"], keywords: prepare(["rocking", "hauteville", "concrete", "راکینگ", "گهواره", "هاتویل", "بتن", "بتنی"]) },
  { ids: ["2"], keywords: prepare(["speaker", "pavilion", "اسپیکر", "بلندگو", "پاویلیون"]) },
  { ids: ["3"], keywords: prepare(["lounge", "لانج", "راحتی"]) },
  { ids: ["4"], keywords: prepare(["lamp", "pendant", "light", "لامپ", "آویز", "چراغ", "آباژور", "لوستر"]) },
  { ids: ["5"], keywords: prepare(["side table", "table", "wooden", "میز", "چوبی"]) },
  { ids: ["6"], keywords: prepare(["vase", "ceramic", "گلدان", "سرامیک", "سرامیکی"]) },
  { ids: ["1", "3"], keywords: prepare(["chair", "صندلی"]) },
];

const CATEGORY_ALIASES: { category: string; keywords: string[] }[] = [
  { category: "Furniture", keywords: prepare(["furniture", "مبلمان", "مبل", "اثاثیه"]) },
  { category: "Audio", keywords: prepare(["audio", "sound", "صوتی", "صدا"]) },
  { category: "Lighting", keywords: prepare(["lighting", "روشنایی", "نور"]) },
  { category: "Decor", keywords: prepare(["decor", "decoration", "دکور", "دکوراسیون", "تزئینی"]) },
];

// ---------- ساخت جواب‌ها ----------

function productDetail(p: Product, lang: Lang): string {
  if (lang === "fa") {
    return `${p.name}\nدسته: ${CATEGORY_FA[p.category] ?? p.category} | قیمت: $${p.price}\n${DESCRIPTION_FA[p.id] ?? p.description}`;
  }
  return `${p.name}\nCategory: ${p.category} | Price: $${p.price}\n${p.description}`;
}

function productList(list: Product[]): string {
  return list.map((p) => `• ${p.name} — $${p.price}`).join("\n");
}

function t(lang: Lang, text: Text): string {
  return text[lang];
}

// ---------- قانون‌های ثابت ----------
// ترتیب مهم است: اولین قانونی که مطابقت کند جواب می‌دهد.

const INTENTS: { keywords: string[]; reply: Text }[] = [
  {
    keywords: prepare(["سبد", "cart", "basket"]),
    reply: {
      fa: "برای استفاده از سبد خرید:\n۱. وارد حساب کاربری شوید.\n۲. روی آیکون سبد خرید روی محصول (در صفحه Shop) بزنید.\n۳. آیکون سبد بالای صفحه تعداد محصولات را نشان می‌دهد؛ با کلیک روی آن می‌توانید تعداد را کم/زیاد کنید، محصول را حذف کنید و جمع کل را ببینید.",
      en: "To use the cart:\n1. Sign in to your account.\n2. Click the cart icon on a product (on the Shop page).\n3. The cart icon in the header shows how many items you have; click it to change quantities, remove items and see the total.",
    },
  },
  {
    keywords: prepare(["خرید", "بخرم", "سفارش", "buy", "order", "purchase", "checkout"]),
    reply: {
      fa: "برای خرید:\n۱. از دکمه Sign In وارد شوید (برای افزودن به سبد، ورود لازم است).\n۲. به صفحه Shop بروید و روی محصول، آیکون سبد را بزنید.\n۳. سبد خرید را از بالای صفحه باز کنید و سفارش را مرور کنید.\nمرحله نهایی پرداخت هنوز فعال نشده است.",
      en: "To buy:\n1. Sign in with the Sign In button (you must be signed in to add to the cart).\n2. Go to the Shop page and click the cart icon on a product.\n3. Open the cart from the header and review your order.\nThe final payment step is not active yet.",
    },
  },
  {
    keywords: prepare(["ورود", "لاگین", "ثبت نام", "حساب", "اکانت", "sign in", "signin", "login", "log in", "register", "sign up", "account", "github", "گیت هاب"]),
    reply: {
      fa: "با دکمه Sign In بالای صفحه وارد شوید؛ می‌توانید با ایمیل و رمز عبور یا با حساب GitHub وارد شوید. برای افزودن محصول به سبد خرید، ورود لازم است.",
      en: "Use the Sign In button at the top of the page. You can sign in with email and password or with your GitHub account. You must be signed in to add products to the cart.",
    },
  },
  {
    keywords: prepare(["جستجو", "سرچ", "search"]),
    reply: {
      fa: "از کادر Search بالای صفحه استفاده کنید. می‌توانید بر اساس اسم محصول یا دسته‌بندی (مثل Furniture یا Lighting) جستجو کنید و از همان‌جا محصول را به سبد اضافه کنید.",
      en: "Use the Search box at the top of the page. You can search by product name or category (like Furniture or Lighting) and add products to the cart right from the results.",
    },
  },
  {
    keywords: prepare(["ارسال", "حمل", "پست", "تحویل", "delivery", "shipping", "ship"]),
    reply: {
      fa: "سایت «ارسال رایگان» را به‌عنوان یکی از مزایای فروشگاه معرفی می‌کند. جزئیات (زمان و شرایط ارسال) هنوز در سایت ثبت نشده است.",
      en: "The store highlights \"Free Delivery\" as one of its benefits. Details such as delivery time and conditions are not listed on the site yet.",
    },
  },
  {
    keywords: prepare(["پرداخت", "کارت بانکی", "credit card", "payment", "pay"]),
    reply: {
      fa: "سایت پرداخت با «کارت اعتباری» را به‌عنوان یکی از امکانات معرفی می‌کند. جزئیات روش‌های پرداخت هنوز در سایت ثبت نشده است.",
      en: "The site lists \"Credit Card\" payment as one of its features. Details about payment methods are not available on the site yet.",
    },
  },
  {
    keywords: prepare(["مرجوع", "برگشت", "گارانتی", "ضمانت", "return", "refund", "warranty", "guarantee"]),
    reply: {
      fa: "اطلاعاتی درباره مرجوعی و گارانتی در سایت ثبت نشده است.",
      en: "There is no information about returns or warranty on the site yet.",
    },
  },
  {
    keywords: prepare(["تخفیف", "حراج", "کد تخفیف", "discount", "coupon", "sale", "offer", "promo"]),
    reply: {
      fa: "فعلاً تخفیف یا کد تخفیفی در سایت ثبت نشده است. برای جدیدترین اخبار می‌توانید در خبرنامه (Newsletter) پایین صفحه عضو شوید.",
      en: "There are no discounts or coupon codes listed right now. You can subscribe to the Newsletter at the bottom of the page for updates.",
    },
  },
  {
    keywords: prepare(["خبرنامه", "عضویت", "newsletter", "subscribe"]),
    reply: {
      fa: "پایین صفحه بخش NEWSLETTER هست؛ ایمیل‌تان را وارد کنید و روی Subscribe بزنید.",
      en: "At the bottom of the page there is a NEWSLETTER section: enter your email and click Subscribe.",
    },
  },
  {
    keywords: prepare(["تماس", "ارتباط", "آدرس", "تلفن", "شماره", "ساعت کاری", "contact", "phone", "address", "hours", "open"]),
    reply: {
      fa: "اطلاعات تماس (آدرس، تلفن و ساعت کاری) هنوز در سایت ثبت نشده است.",
      en: "Contact information (address, phone and opening hours) is not available on the site yet.",
    },
  },
  {
    keywords: prepare(["درباره", "فروشگاه چیه", "چی میفروشید", "about", "who are you", "what is this"]),
    reply: {
      fa: "این یک فروشگاه آنلاین لوازم مدرن خانه است: مبلمان، روشنایی، صوتی و دکور. از صفحه Shop همه محصولات را ببینید.",
      en: "This is an online store for modern home products: furniture, lighting, audio and decor. See everything on the Shop page.",
    },
  },
  {
    keywords: prepare(["کمک", "راهنما", "چه کاری", "help", "what can you do"]),
    reply: {
      fa: "می‌توانید درباره این موارد بپرسید:\n• محصولات و دسته‌بندی‌ها\n• قیمت یک محصول (مثلاً «قیمت اسپیکر»)\n• ارزان‌ترین / گران‌ترین محصول\n• نحوه خرید، سبد خرید، ورود و جستجو\n• ارسال و پرداخت",
      en: "You can ask about:\n• Products and categories\n• The price of a product (e.g. \"price of the speaker\")\n• Cheapest / most expensive product\n• How to buy, the cart, signing in and search\n• Delivery and payment",
    },
  },
];

const GREETING = prepare(["سلام", "درود", "وقت بخیر", "صبح بخیر", "عصر بخیر", "hi", "hello", "hey", "good morning", "good evening"]);
const THANKS = prepare(["ممنون", "مرسی", "تشکر", "دستت درد نکنه", "thanks", "thank", "thx"]);
const BYE = prepare(["خداحافظ", "بای", "bye", "goodbye"]);

const KW_LIST_PRODUCTS = prepare(["محصولات", "محصول", "چی دارید", "چه چیزی دارید", "میفروشید", "کاتالوگ", "لیست", "products", "catalog", "what do you sell", "what do you have", "list"]);
const KW_CATEGORY_WORD = prepare(["دسته", "دسته بندی", "category", "categories"]);
const KW_CHEAPEST = prepare(["ارزان", "کمترین قیمت", "cheapest", "cheap", "lowest price", "least expensive", "inexpensive"]);
const KW_PRICIEST = prepare(["گران", "بیشترین قیمت", "expensive", "priciest", "highest price", "most expensive"]);
const KW_UNDER = prepare(["زیر", "کمتر", "under", "below", "less than", "cheaper than"]);
const KW_PRICE = prepare(["قیمت", "چند", "چنده", "هزینه", "price", "cost", "how much"]);
const KW_HALUZ = prepare(["haluz", "هالوز"]);

const FALLBACK: Text = {
  fa: "متوجه نشدم 🤔 می‌توانید درباره محصولات، قیمت‌ها، دسته‌بندی‌ها، نحوه خرید، سبد خرید یا ورود به حساب بپرسید. مثلاً: «قیمت اسپیکر چنده؟» یا «ارزان‌ترین محصول کدومه؟»",
  en: "I didn't get that 🤔 You can ask about products, prices, categories, how to buy, the cart or signing in. For example: \"How much is the speaker?\" or \"What is the cheapest product?\"",
};

// ---------- تابع اصلی ----------

export function getReply(message: string): string {
  const lang: Lang = /[؀-ۿ]/.test(message) ? "fa" : "en";
  const text = normalize(message);
  const tokens = text.split(" ").filter(Boolean);

  if (!text) return t(lang, FALLBACK);

  // محصول صفحه اصلی (بنر)
  if (hasAny(text, tokens, KW_HALUZ)) {
    return t(lang, {
      fa: "THE HALUZ ROCKING CHAIR\nقیمت: $530\nمحصول ویژه بنر صفحه اصلی است.",
      en: "THE HALUZ ROCKING CHAIR\nPrice: $530\nThis is the featured product on the homepage banner.",
    });
  }

  // ارزان‌ترین / گران‌ترین
  if (hasAny(text, tokens, KW_CHEAPEST)) {
    const p = [...products].sort((a, b) => a.price - b.price)[0];
    return t(lang, {
      fa: `ارزان‌ترین محصول:\n${productDetail(p, "fa")}`,
      en: `The cheapest product:\n${productDetail(p, "en")}`,
    });
  }
  if (hasAny(text, tokens, KW_PRICIEST)) {
    const p = [...products].sort((a, b) => b.price - a.price)[0];
    return t(lang, {
      fa: `گران‌ترین محصول:\n${productDetail(p, "fa")}`,
      en: `The most expensive product:\n${productDetail(p, "en")}`,
    });
  }

  // محصولات زیر یک مبلغ، مثلا «زیر ۳۰۰ دلار»
  const numberMatch = text.match(/\d+/);
  if (numberMatch && hasAny(text, tokens, KW_UNDER)) {
    const limit = Number(numberMatch[0]);
    const list = products.filter((p) => p.price <= limit);
    if (list.length === 0) {
      return t(lang, {
        fa: `محصولی با قیمت کمتر از $${limit} نداریم.`,
        en: `We have no products priced under $${limit}.`,
      });
    }
    return t(lang, {
      fa: `محصولات تا $${limit}:\n${productList(list)}`,
      en: `Products up to $${limit}:\n${productList(list)}`,
    });
  }

  // محصول مشخص
  const matchedIds = new Set<string>();
  for (const alias of PRODUCT_ALIASES) {
    // آیتم آخر («صندلی» کلی) فقط وقتی استفاده می‌شود که اسم دقیق‌تری پیدا نشده باشد
    const isGeneric = alias.ids.length > 1;
    if (isGeneric && matchedIds.size > 0) continue;
    if (hasAny(text, tokens, alias.keywords)) alias.ids.forEach((id) => matchedIds.add(id));
  }
  const matched = products.filter((p) => matchedIds.has(p.id));
  if (matched.length === 1) return productDetail(matched[0], lang);
  if (matched.length > 1) {
    return t(lang, {
      fa: `این محصولات مرتبط هستند:\n${productList(matched)}\nبرای جزئیات، اسم محصول را بپرسید.`,
      en: `These products match:\n${productList(matched)}\nAsk about a product by name for details.`,
    });
  }

  // دسته‌بندی مشخص
  for (const c of CATEGORY_ALIASES) {
    if (hasAny(text, tokens, c.keywords)) {
      const list = products.filter((p) => p.category === c.category);
      if (list.length > 0) {
        return t(lang, {
          fa: `محصولات دسته ${CATEGORY_FA[c.category] ?? c.category}:\n${productList(list)}`,
          en: `Products in ${c.category}:\n${productList(list)}`,
        });
      }
    }
  }

  // قانون‌های ثابت (سبد، خرید، ورود، ارسال، ...)
  for (const intent of INTENTS) {
    if (hasAny(text, tokens, intent.keywords)) return t(lang, intent.reply);
  }

  // لیست دسته‌ها
  if (hasAny(text, tokens, KW_CATEGORY_WORD)) {
    const cats = Array.from(new Set(products.map((p) => p.category)));
    return t(lang, {
      fa: `دسته‌بندی‌ها: ${cats.map((c) => CATEGORY_FA[c] ?? c).join("، ")}`,
      en: `Categories: ${cats.join(", ")}`,
    });
  }

  // قیمت همه محصولات / لیست محصولات
  if (hasAny(text, tokens, KW_PRICE) || hasAny(text, tokens, KW_LIST_PRODUCTS)) {
    return t(lang, {
      fa: `محصولات فروشگاه:\n${productList(products)}`,
      en: `Our products:\n${productList(products)}`,
    });
  }

  if (hasAny(text, tokens, THANKS)) {
    return t(lang, { fa: "خواهش می‌کنم! اگر سوال دیگری داشتید بپرسید 😊", en: "You're welcome! Ask me anything else 😊" });
  }
  if (hasAny(text, tokens, BYE)) {
    return t(lang, { fa: "خداحافظ! روز خوبی داشته باشید 👋", en: "Goodbye! Have a great day 👋" });
  }
  if (hasAny(text, tokens, GREETING)) {
    return t(lang, {
      fa: "سلام! 👋 درباره محصولات، قیمت‌ها یا نحوه خرید هر سوالی دارید بپرسید.",
      en: "Hello! 👋 Ask me anything about our products, prices or how to buy.",
    });
  }

  return t(lang, FALLBACK);
}
