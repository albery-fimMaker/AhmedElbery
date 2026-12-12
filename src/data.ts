// Update these arrays to change the portfolio content shown in each section.

export const REELS = [
    { id: 1, title: "Founder Story", category: "Brand Story", year: "", duration: "", description: "A founder-led story introducing the vision and people behind the business.", src: "https://res.cloudinary.com/qxvk3fa8/video/upload/v1796559825/Founder_s_Story.mp4", poster: "" },
    { id: 2, title: "Nursing Academy", category: "Education", year: "", duration: "", description: "A look inside a nursing academy and its learning environment.", src: "https://res.cloudinary.com/qxvk3fa8/video/upload/v1796559868/Nursing_Academy.mp4", poster: "" },
    { id: 3, title: "Product Showcase", category: "Product Video", year: "", duration: "", description: "A focused showcase highlighting the product and its details.", src: "https://res.cloudinary.com/qxvk3fa8/video/upload/v1796559892/Product_Showcase_1.mp4", poster: "" },
    { id: 4, title: "Brand Promotion", category: "Brand Film", year: "", duration: "", description: "A promotional film presenting the brand and what it offers.", src: "https://res.cloudinary.com/qxvk3fa8/video/upload/v1796560018/Brand_Promotion.mp4", poster: "" },
    { id: 5, title: "Brand Activation", category: "Brand Activation", year: "", duration: "", description: "A recap of a brand activation and the audience experience.", src: "https://res.cloudinary.com/qxvk3fa8/video/upload/v1796563085/Brand_Activation-_B2C_-10-26.mp4", poster: "" },
    { id: 6, title: "Medical Commercials", category: "Healthcare", year: "", duration: "", description: "Commercial video content created for the medical and healthcare field.", src: "https://res.cloudinary.com/qxvk3fa8/video/upload/v1796562782/Medical_Commercials.mp4", poster: "" },
    { id: 7, title: "Real Estate", category: "Real Estate", year: "", duration: "", description: "A visual presentation of a real estate property and its spaces.", src: "https://res.cloudinary.com/qxvk3fa8/video/upload/v1796559980/Real_Estate_Commercials.mp4", poster: "" },
];

export const getVideoPoster = (src: string) =>
    src
        ? src.replace("/video/upload/", "/video/upload/so_0,w_480,q_auto,f_jpg/").replace(/\.(mp4|mov)$/i, ".jpg")
        : "";

export const GRADES = [
    {
        id: 1,
        title: "Grand Opening Campaign",
        category: "Product Photography",
        description: "Flat, dull raw footage graded for warmth and contrast, then finished as a launch ad.",
        before: "/grading/coffee-before.webp",
        after: "/grading/coffee-after.webp",
    },
    {
        id: 2,
        title: "Golden Hour Portrait",
        category: "Portrait",
        description: "Skin tones, highlights and mood balanced to match the brand's warm look.",
        before: "",
        after: "",
    },
    {
        id: 3,
        title: "Street Light Story",
        category: "Event",
        description: "Night footage pulled out of the noise with controlled shadows and clean color.",
        before: "",
        after: "",
    },
    {
        id: 4,
        title: "Street Light Story",
        category: "Event",
        description: "Night footage pulled out of the noise with controlled shadows and clean color.",
        before: "",
        after: "",
    },
];

export const FILMS = [
    { id: 1, title: "Medical Center Profile", category: "Healthcare", year: "", duration: "", description: "A profile film introducing a medical center and the services it provides.", src: "https://res.cloudinary.com/qxvk3fa8/video/upload/v1796560033/Medical_Center_Profile.mp4", poster: "" },
    { id: 2, title: "Product Showcase", category: "Product Film", year: "", duration: "", description: "A product-focused film highlighting its design, features, and presentation.", src: "https://res.cloudinary.com/qxvk3fa8/video/upload/v1796562386/Product_Showcase.mp4", poster: "" },
    { id: 3, title: "Outdoor Advertising", category: "Advertising", year: "", duration: "", description: "An advertising film created to present a campaign in an outdoor setting.", src: "https://res.cloudinary.com/qxvk3fa8/video/upload/v1796560133/Outdoor_Advertising.mp4", poster: "" },
    { id: 4, title: "Product Commercials", category: "Product Commercial", year: "", duration: "", description: "Commercial films presenting products and their key features.", src: "https://res.cloudinary.com/qxvk3fa8/video/upload/v1796560024/Product_Commercials.mp4", poster: "" },
    { id: 5, title: "Short Film", category: "Short Film", year: "", duration: "", description: "A short-form film told through a concise visual story.", src: "https://res.cloudinary.com/qxvk3fa8/video/upload/v1796560081/Short_Film.mov", poster: "" },
    { id: 6, title: "Food Industry", category: "Food & Beverage", year: "", duration: "", description: "A film presenting a business or product from the food industry.", src: "https://res.cloudinary.com/qxvk3fa8/video/upload/v1796565614/Food_Industry.mp4", poster: "" },
];

export const TESTIMONIALS = [
    {
        id: 1,
        name: "سيجرتو",
        project: "Annual Summit Aftermovie",
        rating: 5,
        photo: "",
        quote: "حبيبي يا احمد من أول فيديو عملناه كسر الدنيا لدرجة إن الزبائن بقوا جايين يسألوا على التريند بس حقيقي تصوير ومونتاج يخليك تفتح فرع تاني وأنت قاعد حاطط رجل على رجل.. تسلم إيدك يا صاحبي بجد",
    },
    {
        id: 2,
        name: "B2C",
        project: "Travel Film Series",
        rating: 5,
        photo: "",
        quote: "بري كده كده شغلك مش محتاج رأينا بتنقل المكان بالكاميرا بتاعتك ف حته تانيه وبتعملنا أفكار جديدة ع طول تسلم ايدك يا باشا تعبينك معانا وبالتوفيق ليك دايما",
    },
    {
        id: 3,
        name: "د. أسماء موافي",
        project: "Brand Video",
        rating: 5,
        photo: "",
        quote: "بصراحة أنا كنت بتوتر جدا من الكاميرا ومش بحب اتصور اصلا بس لما يبقي معاك تيم عارف يتعامل مع الموضوع ده ويخليك مرتاح وانت بتتكلم وحابب شكلك كمان لأنه أحمد بيوريني شكلي قبل ما نبدأ وبيخلي الدنيا تبقي لذيذه",
    },
    {
        id: 4,
        name: "د. أبو الحسن",
        project: "Our Wedding Day",
        rating: 5,
        photo: "",
        quote: "يا أبو حميد الشغل معاك فوق العظمة دخلت معايا عمليات وواخد لقطات صعب حد تاني ياخدها وده جربته قبل كده وطلعتلي الفيديوهات كلها زي ما عاوز ويمكن أحسن  تسلم ايدك وربنا يباركلك يا حبيبي",
    },
    {
        id: 5,
        name: "BaB",
        project: "Campaign Reels",
        rating: 5,
        photo: "",
        quote: "إحنا مع بعض من أيام ما كنا جوه مصنع صغير شغالين على قدنا ودلوقتي بنصور في أكبر المعارض وثقت رحلتنا خطوة بخطوة من أول يوم ولحد النهاردة ولسه مكملين في حاجات أقوي كمان ربنا يوفقك يا وحش",
    },
    {
        id: 6,
        name: "الروضة",
        project: "Campaign Reels",
        rating: 5,
        photo: "",
        quote: "أول مرة أشوف حد يعرف يصور مجالنا في استثمار المواشي ويخليه شكله شيك مش زي ما بتكون الناس متخيله المواشي وصورتلنا كمان إحنا فى الاستوديو تسلم دماغك وشغلك اللي دايما سابق الكل",
    },
    {
        id: 7,
        name: "R2m",
        project: "Campaign Reels",
        rating: 5,
        photo: "",
        quote: "تصوير الأطفال والتفاعل معاهم أنا بشوفها ك مي من أصعب أنواع الميديا بس الشغل طالع Incredibly smooth أحمد والتيم معاه كانوا قادرين يتعاملو مع الاطفال وعرفوا ياخدوا Shoots طبيعية وثقت أسلوب التعليم والأنشطة عندنا بأسلوب visual مريح ومبهر لكل أولياء الأمور والمونتاج Class أوي ورائع تسلم إيدك",

    },
];

export type ContactIconName = "whatsapp" | "instagram" | "email";

type Contact = {
    id: string;
    label: string;
    value: string;
    note: string;
    href: string;
    external: boolean;
    icon: ContactIconName;
};

export const CONTACTS: Contact[] = [
    {
        id: "whatsapp",
        label: "WhatsApp",
        value: "+201021131112",
        note: "The fastest way to reach me",
        href: "https://wa.me/201021131112",
        external: true,
        icon: "whatsapp",
    },
    {
        id: "instagram",
        label: "Instagram",
        value: "@elbery_visuals",
        note: "Daily work and behind the scenes",
        href: "https://www.instagram.com/elbery_visuals/",
        external: true,
        icon: "instagram",
    },
    {
        id: "email",
        label: "Email",
        value: "ae8540861@gmail.com",
        note: "For projects and bookings",
        href: "mailto:ae8540861@gmail.com",
        external: false,
        icon: "email",
    },
];

