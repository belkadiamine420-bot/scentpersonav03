/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}
const ai = new GoogleGenAI({ apiKey: API_KEY });

type AppView = 'landing' | 'title' | 'welcome' | 'gender' | 'personal-info' | 'strength' | 'season' | 'quiz' | 'review' | 'loading' | 'results' | 'error' | 'confirmation' | 'checkout' | 'thankyou' | 'library' | 'community' | 'profile';
type Language = 'ar' | 'en';
type Trait = 'O' | 'C' | 'E' | 'A' | 'N';
type Gender = 'male' | 'female';
type ScentStrength = 'subtle' | 'moderate' | 'bold';
type Season = 'spring' | 'summer' | 'autumn' | 'winter';

interface NoteItem {
    ingredient: string;
    ml: number;
    percentage: string;
    description: string;
}

interface ProcedureStep {
    step: string;
    description: string;
}

interface PerfumeResult {
    perfumeName: string;
    story: string;
    concentrationType: string;
    totalVolume: string;
    oilConcentration: string;
    olfactoryFamily: string;
    keyAccords: string[];
    formulation: {
        topNotes: NoteItem[];
        middleNotes: NoteItem[];
        baseNotes: NoteItem[];
    };
    baseSolvent: {
        type: string;
        ml: number;
        detail: string;
    };
    procedure: ProcedureStep[];
    maturationPeriod: string;
    technicalNotes: string;
    safetyWarnings?: {
        hazard: string;
        severity: 'low' | 'medium' | 'high';
        description: string;
    }[];
    stabilityReport?: string;
    environmentalProjections?: {
        heat: string;
        cold: string;
        humidity: string;
    };
    safeAlternative?: {
        summary: string;
        modifications: {
            original: string;
            replacement: string;
            newPercentage: string;
            reason: string;
        }[];
    };
    color?: string;
    barcode?: string;
}

const translations = {
    ar: {
        titleScreenTitle: "بصمة عطرك",
        titleScreenDesc: "أكثر من مجرد عطر، إنه أنت. هوية في كل قطرة.",
        discoverBtn: "اكتشف عطرك",
        welcomeTitle: "عطرك، بصمتك",
        welcomeDesc: "اكتشف العطر الذي يروي قصتك. أجب عن بعض الأسئلة لنصمم لك عطراً فريداً يعكس جوهر شخصيتك.",
        startBtn: "ابدأ الرحلة",
        genderTitle: "لمن هذا العطر؟",
        genderMale: "رجل",
        genderFemale: "امرأة",
        strengthTitle: "اختر حضور عطرك",
        strengthSubtle: "أو دو تواليت (Eau de Toilette)",
        strengthModerate: "أو دو بارفان (Eau de Parfum)",
        strengthBold: "بارفان (Parfum)",
        customizeStrength: "تركيز العطر",
        seasonTitle: "ما هو الفصل المفضل لهذا العطر؟",
        seasonSpring: "الربيع",
        seasonSummer: "الصيف",
        seasonAutumn: "الخريف",
        seasonWinter: "الشتاء",
        desiredSeason: "الفصل المطلوب:",
        footerRights: "جميع الحقوق محفوظة © 2026 AromaCraft",
        footerContact: "اتصل بنا",
        footerPrivacy: "سياسة الخصوصية",
        searchOnWeb: "ابحث في Fragrantica",
        noResultsFound: "لم يتم العثور على عطور تطابق بحثك.",
        exploreMore: "استكشف المزيد من العطور على الويب:",
        perfumeDetails: "تفاصيل العطر",
        longevity: "الثبات:",
        sillage: "الفوحان:",
        bestTime: "أفضل وقت:",
        fragranceNotes: "المكونات العطرية:",
        fragranceType: "العائلة العطرية:",
        nextBtn: "التالي",
        backBtn: "السابق",
        finishBtn: "اصنع عطري",
        reviewBtn: "مراجعة",
        skipQuestionBtn: "تخط السؤال",
        loadingTitle: "نصوغ لك عطراً...",
        loadingDesc: "يستحضر خبراؤنا مزيجاً فريداً يليق بك.",
        resultsStoryTitle: "قصة عطرك",
        resultsCompositionTitle: "التركيبة العطرية",
        notesTop: "النوتات الافتتاحية (العليا)",
        notesMiddle: "قلب العطر (الوسطى)",
        notesBase: "قاعدة العطر (الأساسية)",
        customizeTitle: "صمم قارورتك",
        customizeSize: "الحجم (مل)",
        customizeColor: "لون العطر",
        priceLabel: "السعر:",
        currency: "د.إ",
        orderBtn: "اطلب الآن",
        confirmationTitle: "تم تأكيد الطلب!",
        confirmationDesc: "بصمة عطرك الفريدة قيد التحضير وستصلك قريباً.",
        backToHomeBtn: "صمم آخراً",
        confirmationContinueBtn: "إنهاء",
        loadingLabSteps: [
            "تحليل بصمتك العطرية...",
            "تحديد الزيوت الأساسية المطابقة...",
            "محاكاة التفاعلات الجزيئية...",
            "حساب معدلات الانتشار...",
            "ضمان الامتثال لمعايير السلامة (IFRA)...",
            "تعتيق التركيبة النهائية...",
            "تصميم قارورتك الفريدة..."
        ],
        libraryTitle: "مكتبة العطور العالمية",
        libraryDesc: "اكتشف الإبداعات الأسطورية من دور العطور العالمية الشهيرة.",
        exploreLibraryBtn: "مكتبة العطور",
        perfumeNotes: "النوتات العطرية",
        brandLabel: "العلامة التجارية:",
        searchPlaceholder: "ابحث عن عطور أو علامات تجارية...",
        allCategories: "الكل",
        categoryFloral: "زهري",
        categoryWoody: "خشبي",
        categoryOriental: "شرقي",
        categoryFresh: "منعش",
        perfumeType: "النوع:",
        platformName: "منصة بصمة العطر",
        explorePlatform: "اكتشف عالم العطور المصممة خصيصاً لك وللمجتمع.",
        loginWithGoogle: "تسجيل الدخول بواسطة Google",
        welcomeUser: (name: string) => `مرحباً، ${name || 'ضيف'}`,
        communityScents: "عطور المجتمع",
        myScents: "مجموعتي العطرية",
        logout: "تسجيل الخروج",
        guest: "ضيف",
        saveToProfile: "حفظ في مجموعتي",
        savedSuccess: "تم الحفظ!",
        noResults: "لم يتم العثور على عطور بعد.",
        homeBtn: "الرئيسية",
        shareBtn: "مشاركة",
        exportPdfBtn: "تصدير الوصفة (PDF)",
        exportingPdf: "جاري التصدير...",
        copiedBtn: "تم النسخ!",
        shareMessage: "لقد قمت للتو بتصميم بصمة عطري الفريدة! اكتشف عطرك الخاص:",
        enterNameTitle: "بماذا نناديك؟",
        enterNameDesc: "ساعدنا في تخصيص تجربتك العطرية.",
        firstNameLabel: "Hi",
        fullNameLabel: "Hi",
        firstNamePlaceholder: "أدخل اسمك...",
        fullNamePlaceholder: "أدخل اسمك الكامل...",
        errorTitle: "حدث خطأ ما",
        errorDesc: "لم نتمكن من صياغة عطرك. يرجى المحاولة مرة أخرى.",
        retryBtn: "حاول مرة أخرى",
        personalityProfileTitle: "ملف الشخصية:",
        preferencesProfileTitle: "ملف التفضيلات:",
        intendedFor: "مخصص لـ:",
        desiredScentStrength: "قوة العطر المطلوبة:",
        traitMap: {
            O: 'الانفتاح',
            C: 'الضمير',
            E: 'الانبساط',
            A: 'المقبولية',
            N: 'العصابية'
        },
        neuroticismReplacement: "الاستقرار العاطفي (عكس العصابية)",
        editNameTooltip: "تعديل الاسم",
        saveNameBtn: "حفظ",
        checkoutTitle: "إتمام طلبك",
        orderSummaryTitle: "ملخص الطلب",
        perfumeNameLabel: "اسم العطر",
        bottleSizeLabel: "الحجم",
        scentStrengthLabel: "قوة العطر",
        perfumeColorLabel: "اللون",
        totalPriceLabel: "إجمالي السعر",
        paymentDetailsTitle: "تفاصيل الدفع",
        cardNumberLabel: "رقم البطاقة",
        expiryDateLabel: "تاريخ الانتهاء (MM/YY)",
        cvcLabel: "CVC",
        payBtn: "ادفع الآن",
        thankYouTitle: "شكراً لك",
        thankYouDesc: "نأمل أنك استمتعت برحلة اكتشاف بصمة عطرك الفريدة. يجري الآن تركيب عطرك بدقة.",
        startOverBtn: "تصميم عطر جديد",
        reviewTitle: "مراجعة اختياراتك",
        editBtn: "تعديل",
        safetyTitle: "تقرير السلامة والاستقرار (IFRA)",
        safetyHazard: "الخطر المحتمل:",
        safetySeverity: "مستوى الخطورة:",
        safetyDescription: "التفاصيل:",
        safetyAlternativeTitle: "البديل الآمن المقترح (IFRA)",
        safetyAlternativeSummary: "الملخص:",
        safetyModificationOriginal: "المكون الأصلي:",
        safetyModificationReplacement: "البديل:",
        safetyModificationPercentage: "النسبة الجديدة:",
        noHazards: "لا يوجد مخاطر كيميائية معروفة لهذه التركيبة المحددة وفقاً لمعايير IFRA.",
        diffusionSimulationTitle: "محاكاة انتشار العطر الرقمية",
        diffusionBodyTitle: "على الجسم (نقاط النبض)",
        diffusionRoomTitle: "في الغرفة (الفوحان)",
        stimulateSimulationBtn: "بدء المحاكاة",
        simulationPulsePoints: "نقاط النبض",
        simulationProjection: "مدى الفوحان",
        stabilityTitle: "تقرير الاستقرار:",
        environmentalTitle: "توقعات الاستقرار البيئي:",
        envHeat: "حرارة عالية:",
        envCold: "طقس بارد:",
        envHumidity: "رطوبة عالية:",
        severityLow: "منخفض",
        severityMedium: "متوسط",
        severityHigh: "عالي",
        reviewSectionPreferences: "التفضيلات",
        reviewSectionIdentity: "الهوية",
        reviewSectionPersonality: "الشخصية",
        reviewSectionChoices: "الاختيارات",
        confirmBtn: "تأكيد والإنشاء",
        labBatch: "رقم الدفعة الكيميائية:",
        concentration: "التركيز:",
        volume: "الحجم الإجمالي:",
        oilConcentration: "تركيز الزيت العطري:",
        olfactoryFamily: "العائلة العطرية:",
        keyAccords: "الآكوردات الأساسية:",
        craftedForLabel: "صُمم لـ:",
        productionProcedure: "خطة التركيب والمنطق البنيوي:",
        maturationPeriod: "فترة التعتيق (Maceration):",
        technicalNotes: "ملاحظات العطار التقنية:",
        solvent: "المذيب المستعمل:",
        ingredient: "المكون",
        quantity: "الكمية (مل)",
        percentage: "النسبة (%)",
        geminiPrompt: (profile: string) => `
            أنت خبير كيميائي وعطار محترف (Master Perfumer). مهمتك هي تصميم وصفة عطرية متطورة وفائقة الدقة بناءً على ملف الشخصية التالي:
            ${profile}

            المنطق البنيوي والمتطلبات التقنية:
            1. الهوية والمنطق: يجب أن تعكس الوصفة رابطاً منطقياً بين سمات الشخصية والمكونات المختارة.
            2. اسم العطر (Perfume Name): صمم اسماً راقياً وفنياً يعبر عن جوهر الرائحة. 
               ***تحذير هام جداً: لا تدرج اسم المستخدم إطلاقاً داخل اسم العطر. يجب أن يكون الاسم مستقلاً وفنياً وبتجاهل تام لاسم المستخدم.***
            3. مستويات التركيبة (Structural Levels): 
                - المستوى الأول (Top): النوتات الافتتاحية المباغتة.
                - المستوى الثاني (Heart): جوهر العطر والنشاط العطري الأساسي.
                - المستوى الثالث (Base): الثبات والعمق.
            3. الدقة الرياضية: يجب أن تكون الكميات بالملليلتر (ml) دقيقة جداً. مجموع الزيوت العطرية + المذيب يجب أن يساوي تماماً الحجم المختار (مثلاً 50 مل).
            4. خطة العمل (Procedure): قدم خطوات تنفيذية (Steps) لتركيب العطر، مع توضيح "موضوع" كل خطوة و"نشاطها" الكيميائي.
            5. التوقع البيئي: تحليل علمي لثبات الجزيئات في الحرارة والبرودة والرطوبة.
            6. السلامة (IFRA): الالتزام التام بالنسب المسموح بها عالمياً.
            7. الإيجاز (Conciseness): حافظ على 'القصة' والملاحظات التقنية وجميع الأوصاف مختصرة ومركزة (حد أقصى 150 كلمة لكل حقل).

            المخرج المطلوبة (JSON): يجب أن يتوافق تماماً مع واجهة PerfumeResult المحدثة.
        `,
        translationPrompt: (targetLanguageName: string, result: PerfumeResult) => `
            ترجم جميع الحقول الوصفية والتقنية في هذا الـ JSON إلى ${targetLanguageName}.
            المتطلبات:
            - حافظ على المكونات الكيميائية، الأرقام، ml، و % كما هي بالضبط.
            - حافظ على بنية JSON الأصلية تماماً.
            - استخدم أسلوباً احترافياً وتقنياً.
            البيانات: ${JSON.stringify(result).replace(new RegExp("`", "g"), "\\`")}
        `,
    },
    en: {
        titleScreenTitle: "Scent Persona",
        titleScreenDesc: "More Than Perfume, It’s You. Identity in Every Drop.",
        discoverBtn: "Discover Your Scent",
        welcomeTitle: "Your Scent, Your Signature",
        welcomeDesc: "Discover the fragrance that tells your story. Answer a few questions, and we'll design a unique perfume that reflects your essence.",
        startBtn: "Start the Journey",
        genderTitle: "Who is this scent for?",
        genderMale: "Man",
        genderFemale: "Woman",
        strengthTitle: "Choose your scent's presence",
        strengthSubtle: "Eau de Toilette",
        strengthModerate: "Eau de Parfum",
        strengthBold: "Parfum",
        customizeStrength: "Scent Strength",
        seasonTitle: "What is the preferred season for this scent?",
        seasonSpring: "Spring",
        seasonSummer: "Summer",
        seasonAutumn: "Autumn",
        seasonWinter: "Winter",
        desiredSeason: "Desired Season:",
        footerRights: "All Rights Reserved © 2026 AromaCraft",
        footerContact: "Contact Us",
        footerPrivacy: "Privacy Policy",
        searchOnWeb: "Search on Fragrantica",
        noResultsFound: "No perfumes found matching your search.",
        exploreMore: "Explore more scents on the web:",
        perfumeDetails: "Perfume Details",
        longevity: "Longevity:",
        sillage: "Sillage:",
        bestTime: "Best Time:",
        fragranceNotes: "Fragrance Notes:",
        fragranceType: "Fragrance Family:",
        nextBtn: "Next",
        backBtn: "Back",
        finishBtn: "Create My Scent",
        reviewBtn: "Review",
        skipQuestionBtn: "Skip Question",
        loadingTitle: "Crafting your scent...",
        loadingDesc: "Our experts are concocting a unique blend just for you.",
        resultsStoryTitle: "Scent Narrative",
        resultsCompositionTitle: "Laboratory Formulation",
        notesTop: "Top Notes (The Opening)",
        notesMiddle: "Heart Notes (The Soul)",
        notesBase: "Base Notes (The Foundation)",
        labBatch: "Lab Batch #:",
        concentration: "Concentration:",
        volume: "Total Volume:",
        oilConcentration: "Oil Concentration:",
        maturationPeriod: "Maturation Period:",
        technicalNotes: "Perfumer's Technical Notes:",
        solvent: "Solvent:",
        ingredient: "Ingredient",
        quantity: "Qty (ml)",
        percentage: "Ratio (%)",
        customizeTitle: "Design Your Bottle",
        customizeSize: "Size (ml)",
        customizeColor: "Perfume Color",
        priceLabel: "Price:",
        currency: "AED",
        orderBtn: "Order Now",
        confirmationTitle: "Order Confirmed!",
        confirmationDesc: "Your unique Scent Persona is being prepared and will be with you shortly.",
        backToHomeBtn: "Create Another",
        confirmationContinueBtn: "Finish",
        loadingLabSteps: [
            "Analyzing your olfactory persona...",
            "Filtering thousands of essential oils...",
            "Simulating molecular bonding...",
            "Calculating projection and sillage...",
            "Verifying IFRA safety standards...",
            "Synthesizing the rare accords...",
            "Polishing your digital scent identity..."
        ],
        libraryTitle: "International Scent Library",
        libraryDesc: "Explore the legendary creations from world-renowned perfume houses that have defined luxury for centuries.",
        exploreLibraryBtn: "Perfume Library",
        perfumeNotes: "Fragrance Notes",
        brandLabel: "Brand:",
        searchPlaceholder: "Search perfumes or brands...",
        allCategories: "All",
        categoryFloral: "Floral",
        categoryWoody: "Woody",
        categoryOriental: "Oriental",
        categoryFresh: "Fresh",
        perfumeType: "Type:",
        platformName: "Scent Persona Platform",
        explorePlatform: "Explore the world of personalized scents for you and the community.",
        loginWithGoogle: "Sign in with Google",
        welcomeUser: (name: string) => `Welcome, ${name || 'Guest'}`,
        communityScents: "Community Scents",
        myScents: "My Scent Collection",
        logout: "Logout",
        guest: "Guest",
        saveToProfile: "Save to My Scents",
        savedSuccess: "Saved!",
        noResults: "No scents found yet.",
        homeBtn: "Home",
        shareBtn: "Share",
        exportPdfBtn: "Export Recipe (PDF)",
        exportingPdf: "Exporting...",
        copiedBtn: "Copied!",
        shareMessage: "I just created my unique Scent Persona! Discover yours:",
        enterNameTitle: "What should we call you?",
        enterNameDesc: "Help us personalize your olfactory journey.",
        firstNameLabel: "Hi",
        fullNameLabel: "Hi",
        firstNamePlaceholder: "Enter your name...",
        fullNamePlaceholder: "Enter your full name...",
        errorTitle: "An Error Occurred",
        errorDesc: "We couldn't craft your perfume. Please try again.",
        retryBtn: "Try Again",
        personalityProfileTitle: "Personality Profile:",
        preferencesProfileTitle: "Preferences Profile:",
        intendedFor: "Intended for:",
        desiredScentStrength: "Desired Scent Strength:",
        traitMap: {
            O: 'Openness',
            C: 'Conscientiousness',
            E: 'Extraversion',
            A: 'Agreeableness',
            N: 'Neuroticism'
        },
        neuroticismReplacement: "Emotional Stability (inverse of Neuroticism)",
        editNameTooltip: "Edit Name",
        saveNameBtn: "Save",
        checkoutTitle: "Finalize Your Order",
        orderSummaryTitle: "Order Summary",
        perfumeNameLabel: "Perfume Name",
        bottleSizeLabel: "Size",
        scentStrengthLabel: "Strength",
        perfumeColorLabel: "Color",
        totalPriceLabel: "Total Price",
        paymentDetailsTitle: "Payment Details",
        cardNumberLabel: "Card Number",
        expiryDateLabel: "Expiry (MM/YY)",
        cvcLabel: "CVC",
        payBtn: "Pay Now",
        thankYouTitle: "Thank You",
        thankYouDesc: "We hope you enjoyed the journey of discovering your unique Scent Persona. Your fragrance is now being crafted.",
        startOverBtn: "Design a New Scent",
        reviewTitle: "Review Your Choices",
        editBtn: "Edit",
        safetyTitle: "Safety & Stability Report (IFRA)",
        safetyHazard: "Potential Hazard:",
        safetySeverity: "Severity Level:",
        safetyDescription: "Details:",
        safetyAlternativeTitle: "Proposed Safe Alternative (IFRA)",
        safetyAlternativeSummary: "Summary:",
        safetyModificationOriginal: "Original Ingredient:",
        safetyModificationReplacement: "Replacement:",
        safetyModificationPercentage: "New Percentage:",
        noHazards: "No known chemical hazards for this specific formulation according to IFRA standards.",
        diffusionSimulationTitle: "Digital Scent Diffusion Simulation",
        diffusionBodyTitle: "On Body (Pulse Points)",
        diffusionRoomTitle: "In Room (Projection)",
        stimulateSimulationBtn: "Start Simulation",
        simulationPulsePoints: "Pulse Points",
        simulationProjection: "Projection Range",
        stabilityTitle: "Stability Report:",
        environmentalTitle: "Environmental Stability Projections:",
        envHeat: "High Heat:",
        envCold: "Cold Weather:",
        envHumidity: "High Humidity:",
        severityLow: "Low",
        severityMedium: "Medium",
        severityHigh: "High",
        reviewSectionPreferences: "Preferences",
        reviewSectionIdentity: "Identity",
        reviewSectionPersonality: "Personality",
        reviewSectionChoices: "Choices",
        confirmBtn: "Confirm & Create",
        olfactoryFamily: "Olfactory Family:",
        keyAccords: "Key Accords:",
        craftedForLabel: "Crafted for:",
        productionProcedure: "Formulation Procedure & Building Logic:",
        geminiPrompt: (profile: string) => `
            You are a Master Perfumer and Aroma-Chemist. Your goal is to design a highly professional and scientifically accurate perfume formulation based on the following scent persona:
            ${profile}
            
            Logical Requirements & Constraints:
            1. STRUCTURAL LOGIC: Define the formulation across three levels: Top (Immediate impact), Heart (Core theme), and Base (Long-term bond).
            2. PERFUME NAME: Create a sophisticated, artistic name. 
               ***CRITICAL WARNING: NEVER include the user's name in the perfume name. The name must be independent and artistic.***
            3. MATHEMATICAL ACCURACY: Provide exact quantities in ml. The sum of all Note ml + Solvent ml MUST equal the total selected volume.
            3. CHEMICAL RATIONALE: Explain the "Subject" and "Topic" of the chosen ingredients in the technical notes.
            4. PROCEDURE: Detail the "Building Logic" (Steps) required to blend, stabilize, and mature this specific scent profile.
            5. ENVIRONMENTAL ANALYTICS: Predict molecular stability under varying environmental factors (Heat, Cold, Humidity).
            6. IFRA COMPLIANCE: Ensure all percentages fulfill international safety standards.
            7. CONCISENESS: Keep the 'story', 'technicalNotes', and all descriptions concise and focused (max 150 words per field).
            
            Output MUST be a valid JSON object strictly matching the PerfumeResult interface.
        `,
        translationPrompt: (targetLanguageName: string, result: PerfumeResult) => `
            Translate all technical and descriptive fields in this JSON to ${targetLanguageName}.
            Constraints:
            - Keep chemical names, numbers, ml, and % exactly as they are.
            - Maintain the exact JSON structure.
            - Be technical and professional.
            Data: ${JSON.stringify(result).replace(new RegExp("`", "g"), "\\`")}
        `,
    }
};

type QuestionType = 'scale' | 'multi-choice';

interface ScaleQuestion {
    type: 'scale';
    trait: Trait;
    statement: string;
    lowLabel: string;
    highLabel: string;
}

interface MultiChoiceQuestion {
    type: 'multi-choice';
    id: string;
    question: string;
    options: {
        key: string;
        label: string;
    }[];
}

type QuizQuestion = ScaleQuestion | MultiChoiceQuestion;

const quizQuestions: { [key in Language]: QuizQuestion[] } = {
    ar: [
        { type: 'scale', trait: 'O', statement: "أنجذب للعطور المباغتة وغير المتوقعة التي تتحدى حواسي وتأخذني في رحلة استكشافية.", lowLabel: "لا أوافق", highLabel: "أوافق" },
        { type: 'scale', trait: 'C', statement: "أبحث عن الدقة والقرار الحاسم عند اختيار عطري، مع التركيز على التخطيط لكل تفصيل.", lowLabel: "لا أوافق", highLabel: "أوافق" },
        { type: 'scale', trait: 'E', statement: "تجذبني العطور ذات الجاذبية البصرية القوية والرائحة التي تترك أثراً فورياً في التجمعات.", lowLabel: "لا أوافق", highLabel: "أوافق" },
        { type: 'scale', trait: 'A', statement: "أبحث عن الرابط العاطفي والذكريات المشتركة التي تعزز التفاهم والتعاطف مع الآخرين.", lowLabel: "لا أوافق", highLabel: "أوافق" },
        { type: 'scale', trait: 'N', statement: "أعتمد على اختبار المشاعر الفوري لأجد عطراً يمنحني الثبات والهدوء في المواقف العصيبة.", lowLabel: "لا أوافق", highLabel: "أوافق" },
        { type: 'multi-choice', id: 'visual_appeal', question: "ما هو أول ما يشد انتباهك ويجذبك بصرياً للعطر؟", options: [
                { key: 'bottle', label: 'فخامة تصميم الزجاجة وألوانها' },
                { key: 'brand', label: 'هوية العلامة التجارية وجمالياتها' },
                { key: 'ingredients', label: 'بساطة المكونات الموضحة بصرياً' },
                { key: 'experience', label: 'الرائحة نفسها هي التي تقودني' }
            ]
        },
        { type: 'multi-choice', id: 'instant_emotion', question: "عندما تشم رائحة مباغتة، ما هو رد فعلك الفوري؟", options: [
                { key: 'analysis', label: 'تحليل مكونات العطر بعقلانية' },
                { key: 'emotion', label: 'شعور عاطفي جارف بالراحة أو الإثارة' },
                { key: 'visualization', label: 'استحضار صورة بصرية لمكان أو ذكرى' },
                { key: 'bond', label: 'رغبة فورية في خلق رابط مع هذا العطر' },
            ]
        },
        { type: 'multi-choice', id: 'memory_link', question: "ما هو نوع الرابط والذكرى التي تبحث عنها في عطرك المفضل؟", options: [
                { key: 'home', label: 'دفء البيت وذكريات العائلة' },
                { key: 'adventure', label: 'مغامرة سفر غير متوقعة ومباغتة' },
                { key: 'romance', label: 'لحظات عاطفية ورومانسية خالدة' },
                { key: 'nature', label: 'هدوء الطبيعة بعد المطر (الرأد)' },
            ]
        },
        { type: 'multi-choice', id: 'scent_bond', question: "كيف تتخذ قرارك الحاسم بأن هذا العطر يمثل رابطك الشخصي؟", options: [
                { key: 'feedback', label: 'عندما يثني الناس على حضوري العطري بوضوح' },
                { key: 'comfort', label: 'عندما أشعر براحة نفسية ورابط فوري عميق' },
                { key: 'evolution', label: 'عندما تباغتني الرائحة بجمالها المتغير عبر الوقت' },
                { key: 'identity', label: 'عندما تكتمل الصورة البصرية والعاطفية للعطر في ذهني' },
            ]
        }
    ],
    en: [
        { type: 'scale', trait: 'O', statement: "I am drawn to unexpected and surprising scents that challenge my senses and lead me on a journey.", lowLabel: "Disagree", highLabel: "Agree" },
        { type: 'scale', trait: 'C', statement: "I seek precision and decisive choices when picking a fragrance, planning every detail carefully.", lowLabel: "Disagree", highLabel: "Agree" },
        { type: 'scale', trait: 'E', statement: "I am attracted to fragrances with strong visual appeal and a scent that leaves an immediate impression.", lowLabel: "Disagree", highLabel: "Agree" },
        { type: 'scale', trait: 'A', statement: "I look for emotional links and shared memories that foster empathy and connection with others.", lowLabel: "Disagree", highLabel: "Agree" },
        { type: 'scale', trait: 'N', statement: "I rely on instant emotional feedback to find a scent that provides calm and stability in stress.", lowLabel: "Disagree", highLabel: "Agree" },
        { type: 'multi-choice', id: 'visual_appeal', question: "What is the first thing that visually attracts you to a fragrance?", options: [
                { key: 'bottle', label: 'Luxurious bottle design and colors' },
                { key: 'brand', label: 'Brand identity and visual aesthetics' },
                { key: 'ingredients', label: 'The visible simplicity of ingredients' },
                { key: 'experience', label: 'The scent experience itself leads me' }
            ]
        },
        { type: 'multi-choice', id: 'instant_emotion', question: "When you encounter a surprising scent, what is your immediate reaction?", options: [
                { key: 'analysis', label: 'Analytically deconstructing the notes' },
                { key: 'emotion', label: 'An instant surge of comfort or excitement' },
                { key: 'visualization', label: 'Visualizing a specific place or memory' },
                { key: 'bond', label: 'An immediate desire to form a bond with it' },
            ]
        },
        { type: 'multi-choice', id: 'memory_link', question: "What kind of link or memory do you seek in your signature scent?", options: [
                { key: 'home', label: 'Warmth of home and family memories' },
                { key: 'adventure', label: 'An unexpected and daring travel adventure' },
                { key: 'romance', label: 'Timeless emotional and romantic moments' },
                { key: 'nature', label: 'The serenity of nature after rain (Petrichor)' },
            ]
        },
        { type: 'multi-choice', id: 'scent_bond', question: "How do you make the decisive choice that a scent is your personal bond?", options: [
                { key: 'feedback', label: 'When others provide strong positive feedback' },
                { key: 'comfort', label: 'When I feel deep psychological comfort and a link' },
                { key: 'evolution', label: 'When the scent surprises me with its beauty over time' },
                { key: 'identity', label: 'When the visual and emotional image of the scent is complete' },
            ]
        }
    ]
};

const perfumeColors = [
    { name: "Golden Amber", value: "#E6A100", gradient: "linear-gradient(135deg, #FFC947, #E6A100)" },
    { name: "Rose Quartz", value: "#F7CAC9", gradient: "linear-gradient(135deg, #E6B0AA, #D8AFA6)" },
    { name: "Smoky Oud", value: "#5C5249", gradient: "linear-gradient(135deg, #70665D, #4A423B)" },
    { name: "Vetiver Green", value: "#8A9A5B", gradient: "linear-gradient(135deg, #A5B379, #7E8C51)" },
    { name: "Midnight Iris", value: "#584B77", gradient: "linear-gradient(135deg, #6D5C91, #4A3E63)" },
    { name: "Crystal Clear", value: "rgba(255, 255, 255, 0.1)", gradient: "linear-gradient(135deg, rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0.05))" },
];

const prices = {
    "30": 250,
    "50": 350,
    "100": 500
};

interface InternationalPerfume {
    id: string;
    name: { ar: string, en: string };
    brand: { ar: string, en: string };
    description: { ar: string, en: string };
    notes: { ar: string, en: string };
    type: { ar: string, en: string };
    image: string;
    longevity?: { ar: string, en: string };
    sillage?: { ar: string, en: string };
    bestTime?: { ar: string, en: string };
}

const internationalPerfumes: InternationalPerfume[] = [
    {
        id: "chanel-5",
        name: { ar: "شانيل رقم 5", en: "Chanel No. 5" },
        brand: { ar: "شانيل", en: "Chanel" },
        description: { ar: "أيقونة العطور العالمية، يجمع بين الأناقة الكلاسيكية والأنوثة الخالدة.", en: "The iconic world-renowned fragrance, blending classic elegance with timeless femininity." },
        notes: { ar: "الألدهيدات، الياسمين، الورد، خشب الصندل، الفانيليا", en: "Aldehydes, Jasmine, Rose, Sandalwood, Vanilla" },
        type: { ar: "أزهار - ألدهيد", en: "Floral Aldehyde" },
        image: "https://images.unsplash.com/photo-1541643600914-78b084683601?q=80&w=300&h=400&auto=format&fit=crop"
    },
    {
        id: "dior-sauvage",
        name: { ar: "ديور سوفاج", en: "Dior Sauvage" },
        brand: { ar: "ديور", en: "Dior" },
        description: { ar: "عطر قوي ونقي، مستوحى من المساحات المفتوحة والبرية.", en: "A powerful and pure fragrance, inspired by wide-open, wild spaces." },
        notes: { ar: "برغموت كالابريا، الفلفل، الخزامى، الباتشولي، الأمبروكسان", en: "Calabrian Bergamot, Pepper, Lavender, Patchouli, Ambroxan" },
        type: { ar: "أروماتك - فوغير", en: "Aromatic Fougere" },
        image: "https://images.unsplash.com/photo-1523293182086-7651a899d37f?q=80&w=300&h=400&auto=format&fit=crop"
    },
    {
        id: "creed-aventus",
        name: { ar: "كريد أفينتوس", en: "Creed Aventus" },
        brand: { ar: "كريد", en: "Creed" },
        description: { ar: "عطر مخصص للرجل الواثق، يجسد القوة والنجاح والرؤية.", en: "Dedicated to the confident man, embodying strength, success, and vision." },
        notes: { ar: "الأناناس، البرغموت، البتولا، المسك، طحلب البلوط", en: "Pineapple, Bergamot, Birch, Musk, Oakmoss" },
        type: { ar: "فاكهي - تشيبر", en: "Chypre Fruity" },
        image: "https://images.unsplash.com/photo-1594035910387-fea47794261f?q=80&w=300&h=400&auto=format&fit=crop"
    },
    {
        id: "ysl-black-opium",
        name: { ar: "إيف سان لوران بلاك أوبيوم", en: "YSL Black Opium" },
        brand: { ar: "إيف سان لوران", en: "YSL" },
        description: { ar: "عطر غامض ومثير، يجمع بين طاقة القهوة السوداء والأنوثة الزهرية.", en: "A mysterious and seductive scent, combining black coffee energy with floral femininity." },
        notes: { ar: "القهوة، الفانيليا، زهر البرتقال، الياسمين، الأرز", en: "Coffee, Vanilla, Orange Blossom, Jasmine, Cedar" },
        type: { ar: "شرقي - فانيليا", en: "Amber Vanilla" },
        image: "https://images.unsplash.com/photo-1605141019672-881373539564?q=80&w=300&h=400&auto=format&fit=crop"
    },
    {
        id: "tom-ford-oud-wood",
        name: { ar: "توم فورد عود وود", en: "Tom Ford Oud Wood" },
        brand: { ar: "توم فورد", en: "Tom Ford" },
        description: { ar: "رحلة عطرية فاخرة في أعماق الشرق، تتميز برائحة العود النادر.", en: "A luxurious olfactory journey into the heart of the East, featuring rare Oud wood." },
        notes: { ar: "العود، خشب الصندل، الهيل، الفانيليا، العنبر", en: "Oud, Sandalwood, Cardamom, Vanilla, Amber" },
        type: { ar: "خشبي - شرقي", en: "Amber Woody" },
        image: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?q=80&w=300&h=400&auto=format&fit=crop"
    },
    {
        id: "bacarat-rouge",
        name: { ar: "باكارات روج 540", en: "Baccarat Rouge 540" },
        brand: { ar: "ميزون فرانسيس كوركدجيان", en: "Maison Francis Kurkdjian" },
        description: { ar: "توقيع عطري فريد يداعب الحواس بلمساته العنبرية والزهرية والخشبية.", en: "A unique olfactory signature that caresses the senses with amber, floral, and woody notes." },
        notes: { ar: "الزعفران، الياسمين، خشب العنبر، راتنج التنوب، الأرز", en: "Saffron, Jasmine, Amberwood, Fir Resin, Cedar" },
        type: { ar: "شرقي - زهري", en: "Amber Floral" },
        image: "https://images.unsplash.com/photo-1595425970377-c9703cf48b6d?q=80&w=300&h=400&auto=format&fit=crop"
    },
    {
        id: "bleu-de-chanel",
        name: { ar: "بلو دي شانيل", en: "Bleu de Chanel" },
        brand: { ar: "شانيل", en: "Chanel" },
        description: { ar: "عطر يعبر عن الحرية المطلقة، يجمع بين القوة والأناقة.", en: "A fragrance expressing absolute freedom, combining strength and elegance." },
        notes: { ar: "الجريب فروت، الليمون، النعناع، الفلفل الوردي، خشب الأرز", en: "Grapefruit, Lemon, Mint, Pink Pepper, Cedar" },
        type: { ar: "أروماتك - خشبي", en: "Aromatic Woody" },
        image: "https://images.unsplash.com/photo-1627384113743-6bd5a479fffd?q=80&w=300&h=400&auto=format&fit=crop"
    },
    {
        id: "terre-d-hermes",
        name: { ar: "تير ديرميس", en: "Terre d'Hermès" },
        brand: { ar: "هيرميس", en: "Hermès" },
        description: { ar: "ترجمة عطرية لعلاقة الإنسان بالأرض والروح.", en: "An olfactory translation of man's relationship with the earth and spirit." },
        notes: { ar: "البرتقال، الجريب فروت، الفلفل، حجر الصوان، نجيل الهند", en: "Orange, Grapefruit, Pepper, Flint, Vetiver" },
        type: { ar: "خشبي - تشيبر", en: "Woody Chypre" },
        image: "https://images.unsplash.com/photo-1582211594533-268f4f1edeb9?q=80&w=300&h=400&auto=format&fit=crop"
    },
    {
        id: "aqua-di-gio",
        name: { ar: "أكوا دي جيو", en: "Acqua di Gio" },
        brand: { ar: "جورجيو أرماني", en: "Giorgio Armani" },
        description: { ar: "عطر منعش يستحضر نسيم البحر وحرارة الشمس في منطقة البحر الأبيض المتوسط.", en: "A fresh scent evoking sea breeze and Mediterranean sun." },
        notes: { ar: "مياه البحر، البرغموت، الخزامى، إكليل الجبل، الباتشولي", en: "Sea Notes, Bergamot, Lavender, Rosemary, Patchouli" },
        type: { ar: "مائي - أروماتك", en: "Aromatic Aquatic" },
        image: "https://images.unsplash.com/photo-1557170334-a9632e77c6e4?q=80&w=300&h=400&auto=format&fit=crop"
    },
    {
        id: "black-orchid",
        name: { ar: "بلاك أوركيد", en: "Black Orchid" },
        brand: { ar: "توم فورد", en: "Tom Ford" },
        description: { ar: "عطر فاخر ومظلم وحسي يدوم طويلاً، يجمع بين التوابل والأزهار النادرة.", en: "A luxurious, dark, and sensual long-lasting scent, blending spices and rare florals." },
        notes: { ar: "الأوركيد الأسود، الكمأة، الباتشولي، البخور، الشوكولاتة المكسيكية", en: "Black Orchid, Truffle, Patchouli, Incense, Mexican Chocolate" },
        type: { ar: "شرقي - زهري", en: "Amber Floral" },
        image: "https://images.unsplash.com/photo-1594035910387-fea47794261f?q=80&w=300&h=400&auto=format&fit=crop"
    },
    {
        id: "good-girl",
        name: { ar: "جود جيرل", en: "Good Girl" },
        brand: { ar: "كارولينا هيريرا", en: "Carolina Herrera" },
        description: { ar: "عطر يجسد ازدواجية المرأة الحديثة، جريء ومتطور.", en: "A fragrance embodying the duality of the modern woman, bold and sophisticated." },
        notes: { ar: "اللوز، القهوة، ياسمين سامباك، مسك الروم، حبوب التونكا", en: "Almond, Coffee, Jasmine Sambac, Tuberose, Tonka Bean" },
        type: { ar: "شرقي - زهري", en: "Amber Floral" },
        image: "https://images.unsplash.com/photo-1541643600914-78b084683601?q=80&w=300&h=400&auto=format&fit=crop"
    },
    {
        id: "la-vie-est-belle",
        name: { ar: "لا في إي بيل", en: "La Vie Est Belle" },
        brand: { ar: "لانكوم", en: "Lancôme" },
        description: { ar: "إعلان عن السعادة، يجمع بين حلاوة السوسن ونبل الباتشولي.", en: "A declaration of happiness, combining iris sweetness with patchouli nobility." },
        notes: { ar: "الكشمش الأسود، الكمثرى، السوسن، زهر البرتقال، الفانيليا", en: "Black Currant, Pear, Iris, Orange Blossom, Vanilla" },
        type: { ar: "زهري - فواكه - حلويات", en: "Floral Fruity Gourmand" },
        image: "https://images.unsplash.com/photo-1594035910387-fea47794261f?q=80&w=300&h=400&auto=format&fit=crop",
        longevity: { ar: "أبدي (10+ ساعات)", en: "Eternal (10+ hrs)" },
        sillage: { ar: "قوي", en: "Strong" },
        bestTime: { ar: "النهار / طوال العام", en: "Day / All Seasons" }
    },
    {
        id: "versace-eros",
        name: { ar: "فرزاتشي إيروس", en: "Versace Eros" },
        brand: { ar: "فرزاتشي", en: "Versace" },
        description: { ar: "عطر يجسد الحب والشغف والجمال، رجولي ومثير.", en: "A fragrance embodying love, passion, and beauty, masculine and seductive." },
        notes: { ar: "النعناع، التفاح الأخضر، الليمون، التونكا، الأمبروكسان", en: "Mint, Green Apple, Lemon, Tonka Bean, Ambroxan" },
        type: { ar: "أروماتك - فوغير", en: "Aromatic Fougere" },
        image: "https://images.unsplash.com/photo-1582211594533-268f4f1edeb9?q=80&w=300&h=400&auto=format&fit=crop",
        longevity: { ar: "جيد جداً (9+ ساعات)", en: "Very Good (9+ hrs)" },
        sillage: { ar: "قوي", en: "Strong" },
        bestTime: { ar: "الليل / طوال العام", en: "Night / All Seasons" }
    },
    {
        id: "si-armani",
        name: { ar: "سي أرماني", en: "Sì" },
        brand: { ar: "جورجيو أرماني", en: "Giorgio Armani" },
        description: { ar: "تحية للأنوثة العصرية، يجمع بين النعمة والقوة والاستقلال.", en: "A tribute to modern femininity, combining grace, strength, and independence." },
        notes: { ar: "الكشمش الأسود، الورد، الفريزيا، الباتشولي، الفانيليا", en: "Blackcurrant, Rose, Freesia, Patchouli, Vanilla" },
        type: { ar: "تشيبر - زهري", en: "Chypre Floral" },
        image: "https://images.unsplash.com/photo-1605141019672-881373539564?q=80&w=300&h=400&auto=format&fit=crop",
        longevity: { ar: "جيد جداً (8+ ساعات)", en: "Very Good (8+ hrs)" },
        sillage: { ar: "معتدل", en: "Moderate" },
        bestTime: { ar: "النهار / الخريف / الربيع", en: "Day / Autumn / Spring" }
    }
];

// --- Scent Diffusion Simulation Component ---
const DiffusionSimulation = ({ t, lang, color }: { t: any, lang: Language, color: string }) => {
    const [mode, setMode] = useState<'body' | 'room'>('body');
    const [isActive, setIsActive] = useState(false);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const particles = useRef<any[]>([]);
    const animationFrameRef = useRef<number | null>(null);

    const initParticles = useCallback(() => {
        particles.current = [];
        const canvas = canvasRef.current;
        if (!canvas) return;

        // Optimized particle counts for better performance
        const count = mode === 'body' ? 15 : 25; 
        for (let i = 0; i < count; i++) {
            if (mode === 'body') {
                // Pulse points: Neck, Wrists
                const points = [
                    { x: canvas.width / 2, y: canvas.height * 0.25 }, // Neck
                    { x: canvas.width * 0.4, y: canvas.height * 0.5 }, // Left Wrist
                    { x: canvas.width * 0.6, y: canvas.height * 0.5 }, // Right Wrist
                ];
                const point = points[Math.floor(Math.random() * points.length)];
                particles.current.push({
                    x: point.x,
                    y: point.y,
                    vx: (Math.random() - 0.5) * 1.5,
                    vy: (Math.random() - 1) * 1.5,
                    life: 1,
                    size: Math.random() * 4 + 2,
                    color: color
                });
            } else {
                // Room: Start from center spread outwards
                particles.current.push({
                    x: canvas.width / 2,
                    y: canvas.height / 2,
                    vx: (Math.random() - 0.5) * 4,
                    vy: (Math.random() - 0.5) * 4,
                    life: 1,
                    size: Math.random() * 5 + 3,
                    color: color
                });
            }
        }
    }, [mode, color]);

    const animate = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw background reference
        if (mode === 'body') {
            ctx.strokeStyle = 'rgba(212, 162, 118, 0.1)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            // Simple head and torso outline
            ctx.arc(canvas.width / 2, canvas.height * 0.15, 20, 0, Math.PI * 2);
            ctx.moveTo(canvas.width / 2, canvas.height * 0.2);
            ctx.lineTo(canvas.width / 2, canvas.height * 0.4);
            ctx.lineTo(canvas.width * 0.4, canvas.height * 0.6);
            ctx.moveTo(canvas.width / 2, canvas.height * 0.4);
            ctx.lineTo(canvas.width * 0.6, canvas.height * 0.6);
            ctx.moveTo(canvas.width * 0.35, canvas.height * 0.25);
            ctx.lineTo(canvas.width * 0.65, canvas.height * 0.25);
            ctx.stroke();
        } else {
            ctx.strokeStyle = 'rgba(212, 162, 118, 0.1)';
            ctx.strokeRect(canvas.width * 0.1, canvas.height * 0.1, canvas.width * 0.8, canvas.height * 0.8);
        }

        particles.current.forEach((p, index) => {
            p.x += p.vx;
            p.y += p.vy;
            p.life -= 0.005;

            if (p.life <= 0) {
                // Reset particle
                if (mode === 'body') {
                    const points = [
                        { x: canvas.width / 2, y: canvas.height * 0.25 },
                        { x: canvas.width * 0.4, y: canvas.height * 0.5 },
                        { x: canvas.width * 0.6, y: canvas.height * 0.5 },
                    ];
                    const point = points[Math.floor(Math.random() * points.length)];
                    p.x = point.x;
                    p.y = point.y;
                    p.vx = (Math.random() - 0.5) * 1.5;
                    p.vy = (Math.random() - 1) * 1.5;
                } else {
                    p.x = canvas.width / 2;
                    p.y = canvas.height / 2;
                    p.vx = (Math.random() - 0.5) * 4;
                    p.vy = (Math.random() - 0.5) * 4;

                    // Bounce off walls in room mode
                    if (p.x < canvas.width * 0.1 || p.x > canvas.width * 0.9) p.vx *= -1;
                    if (p.y < canvas.height * 0.1 || p.y > canvas.height * 0.9) p.vy *= -1;
                }
                p.life = 1;
            }

            // Draw particle
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.globalAlpha = p.life * 0.6;
            ctx.fill();
            
            // Add a slight glow
            ctx.shadowBlur = 10;
            ctx.shadowColor = p.color;
        });

        if (isActive) {
            animationFrameRef.current = requestAnimationFrame(animate);
        }
    }, [isActive, mode]);

    useEffect(() => {
        if (isActive) {
            initParticles();
            animationFrameRef.current = requestAnimationFrame(animate);
        } else {
            if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
            const canvas = canvasRef.current;
            if (canvas) {
                const ctx = canvas.getContext('2d');
                ctx?.clearRect(0, 0, canvas.width, canvas.height);
            }
        }
        return () => {
            if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
        };
    }, [isActive, mode, animate, initParticles]);

    return (
        <div className="diffusion-sim-container">
            <h3>{t.diffusionSimulationTitle}</h3>
            <div className="sim-controls" data-html2canvas-ignore>
                <button 
                    className={`sim-mode-btn ${mode === 'body' ? 'active' : ''}`}
                    onClick={() => setMode('body')}
                >
                    {t.diffusionBodyTitle}
                </button>
                <button 
                    className={`sim-mode-btn ${mode === 'room' ? 'active' : ''}`}
                    onClick={() => setMode('room')}
                >
                    {t.diffusionRoomTitle}
                </button>
            </div>
            
            <div className="canvas-wrapper">
                <canvas 
                    ref={canvasRef} 
                    width={400} 
                    height={300} 
                    className="diffusion-canvas"
                />
                {!isActive && (
                    <div className="sim-overlay" data-html2canvas-ignore>
                        <button className="btn outline" onClick={() => setIsActive(true)}>
                            {t.stimulateSimulationBtn}
                        </button>
                    </div>
                )}
                {isActive && (
                    <button className="btn-stop-sim" onClick={() => setIsActive(false)} data-html2canvas-ignore>
                        <X size={20} />
                    </button>
                )}
            </div>
            
            <div className="sim-legend">
                <div className="legend-item">
                    <div className="legend-dot" style={{ backgroundColor: color }}></div>
                    <span>{mode === 'body' ? t.simulationPulsePoints : t.simulationProjection}</span>
                </div>
            </div>
        </div>
    );
};

// --- React Components ---
import React, { useState, useEffect, useCallback, useMemo, useRef, useLayoutEffect, ReactNode, PropsWithChildren } from 'react';
import ReactDOM from 'react-dom/client';
import { 
    signInWithPopup, 
    onAuthStateChanged, 
    signOut, 
    User as FirebaseUser 
} from "firebase/auth";
import { 
    collection, 
    addDoc, 
    getDocs, 
    query, 
    where, 
    orderBy, 
    limit, 
    serverTimestamp,
    doc,
    getDoc,
    setDoc
} from "firebase/firestore";
import { auth, db, googleProvider } from "./firebase";
import { 
    LogOut, 
    User, 
    Compass, 
    History, 
    Plus, 
    Heart, 
    Share2, 
    ChevronLeft, 
    ChevronRight, 
    Search,
    Home as HomeIcon,
    Library as LibraryIcon,
    Moon,
    Sun,
    Star,
    Leaf,
    Snowflake,
    Sprout,
    Flower2,
    Download,
    X,
    FileText
} from "lucide-react";
import { motion, AnimatePresence } from 'motion/react';

const getInitialLanguage = (): Language => {
    const storedLang = localStorage.getItem('scent-persona-lang') as Language;
    if (storedLang && ['ar', 'en'].includes(storedLang)) {
        return storedLang;
    }
    // Default to 'ar' if the browser's language is Arabic, otherwise 'en'
    return navigator.language.startsWith('ar') ? 'ar' : 'en';
};

const Footer = ({ t }: { t: any }) => (
    <footer className="footer-web">
        <div className="footer-content">
            <div className="footer-links">
                <a href="#">{t.footerContact}</a>
                <a href="#">{t.footerPrivacy}</a>
            </div>
            <p className="copyright">{t.footerRights}</p>
        </div>
    </footer>
);

const App = () => {
    const [view, setView] = useState<AppView>('title');
    const [user, setUser] = useState<FirebaseUser | null>(null);
    const [authLoading, setAuthLoading] = useState(true);
    const [lang, setLang] = useState<Language>(getInitialLanguage);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
            setUser(firebaseUser);
            setAuthLoading(false);
        });
        return () => unsubscribe();
    }, []);

    const [gender, setGender] = useState<Gender | null>(null);
    const [strength, setStrength] = useState<ScentStrength | null>(null);
    const [season, setSeason] = useState<Season | null>(null);
    const [userName, setUserName] = useState<string>('');
    const [fullName, setFullName] = useState<string>('');
    const [answers, setAnswers] = useState<{ [key: string]: number | string }>({});
    const [quizIndex, setQuizIndex] = useState(0);
    const [perfumeResult, setPerfumeResult] = useState<PerfumeResult | null>(null);
    const [errorMessage, setErrorMessage] = useState<string>('');
    const [bottleSize, setBottleSize] = useState<keyof typeof prices>("50");
    const [perfumeColor, setPerfumeColor] = useState(perfumeColors[0]);
    const [editablePerfumeName, setEditablePerfumeName] = useState("");
    const [viewHistory, setViewHistory] = useState<AppView[]>(['title']);
    const [animationDirection, setAnimationDirection] = useState<'forward' | 'backward'>('forward');
    const viewContainerRef = useRef<HTMLDivElement>(null);
    const [isTranslating, setIsTranslating] = useState(false);
    const [translationsCache, setTranslationsCache] = useState<{ [key in Language]?: PerfumeResult }>({});
    const [editingFromReview, setEditingFromReview] = useState<AppView | null>(null);


    // Set document language and direction
    useEffect(() => {
        document.documentElement.lang = lang;
        document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
        localStorage.setItem('scent-persona-lang', lang);
    }, [lang]);
    
    // Sync editable name with the current perfume result (which changes on translation)
    useEffect(() => {
        if (perfumeResult) {
            setEditablePerfumeName(perfumeResult.perfumeName);
        }
    }, [perfumeResult]);

    const t = useMemo(() => translations[lang], [lang]);
    const questions = useMemo(() => quizQuestions[lang], [lang]);

    useEffect(() => {
        const handleClick = (event: MouseEvent) => {

        };
        // A single click listener on the document is efficient
        document.addEventListener('click', handleClick);
        // Cleanup on component unmount
        return () => document.removeEventListener('click', handleClick);
    }, []);

    const changeView = useCallback((newView: AppView, direction: 'forward' | 'backward' = 'forward') => {
        if (view === newView) return;

        setAnimationDirection(direction);
        setView(newView);
        
        if (direction === 'forward') {
            if (editingFromReview && newView === 'review') {
                // Return to review
            } else {
                setViewHistory(prev => [...prev, newView]);
            }
        } else {
            setViewHistory(prev => {
                const newHistory = [...prev];
                if (newHistory.length > 1) newHistory.pop();
                return newHistory;
            });
        }
    }, [view, editingFromReview]);
    
    const handleBack = useCallback(() => {
         if (editingFromReview) {
            changeView(editingFromReview, 'backward');
            setEditingFromReview(null);
            return;
        }

        const prevView = viewHistory[viewHistory.length - 2];
        if (prevView) {
            changeView(prevView, 'backward');
        }
    }, [editingFromReview, viewHistory, changeView]);
    
    const goHome = useCallback(() => {
        // Reset state
        setGender(null);
        setUserName('');
        setFullName('');
        setStrength(null);
        setSeason(null);
        setAnswers({});
        setQuizIndex(0);
        setPerfumeResult(null);
        setErrorMessage('');
        setBottleSize("50");
        setPerfumeColor(perfumeColors[0]);
        setEditablePerfumeName("");
        setTranslationsCache({});
        setIsTranslating(false);
        setEditingFromReview(null);

        // Navigate home
        setView('title');
        setViewHistory(['title']);
    }, []);

    const handleNextQuestion = () => {
        const isLastQuestion = quizIndex === questions.length - 1;

        if (editingFromReview) {
            changeView('review', 'backward');
            setEditingFromReview(null);
        } else if (isLastQuestion) {
            changeView('review');
        } else {
            setQuizIndex(prevIndex => prevIndex + 1);
        }
    };

    const handleAnswer = (key: string, value: number | string) => {
        setAnswers(prev => ({ ...prev, [key]: value }));
    };

    const handleToggleMultiChoice = useCallback((questionId: string, optionKey: string) => {
        setAnswers(prev => {
            const newAnswers = {...prev};
            if(prev[questionId] === optionKey) {
                delete newAnswers[questionId];
            } else {
                newAnswers[questionId] = optionKey;
            }
            return newAnswers;
        })
    }, []);

    const handleSetMultiChoice = useCallback((questionId: string, optionKey: string) => {
        setAnswers(prev => ({ ...prev, [questionId]: optionKey }));
    }, []);

    const handlePrevQuestion = () => {
        if (quizIndex > 0) {
            setQuizIndex(quizIndex - 1);
        }
    };
    // --- Robust AI Generation Helper with Exponential Backoff ---
    const generateContentWithRetry = useCallback(async (prompt: string, schema: any, maxRetries = 3) => {
        let lastError: any = null;
        for (let attempt = 0; attempt <= maxRetries; attempt++) {
            try {
                if (attempt > 0) {
                    // Exponential backoff with jitter to handle peaks from 200+ users
                    const delay = Math.pow(2, attempt - 1) * 1000 + Math.random() * 1000;
                    console.log(`AI Rate limit hit or overload. Retry ${attempt} in ${Math.round(delay)}ms...`);
                    await new Promise(resolve => setTimeout(resolve, delay));
                }

                const response = await ai.models.generateContent({
                    model: "gemini-3-flash-preview",
                    contents: prompt,
                    config: {
                        responseMimeType: "application/json",
                        responseSchema: schema,
                        thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
                    }
                });
                
                const text = response.text;
                if (!text || text === "undefined") throw new Error("Empty AI response");
                return JSON.parse(text);
            } catch (error: any) {
                lastError = error;
                const isRetryable = error?.message?.includes('429') || error?.message?.includes('503') || error?.status === 429 || error?.status === 503;
                if (!isRetryable && attempt > 0) throw error; 
                if (attempt === maxRetries) throw error;
            }
        }
        throw lastError;
    }, [ai.models]);

    const translateAndCache = useCallback(async (sourceResult: PerfumeResult, sourceLang: Language, targetLang: Language) => {
        if (!sourceResult || translationsCache[targetLang]) return;
        
        const targetLanguageName = targetLang === 'ar' ? 'Arabic' : 'English';
        
        try {
            const translatedResultValue = await generateContentWithRetry(translations[sourceLang].translationPrompt(targetLanguageName, sourceResult), {
                type: Type.OBJECT,
                properties: {
                    perfumeName: { type: Type.STRING },
                    story: { type: Type.STRING },
                    concentrationType: { type: Type.STRING },
                    totalVolume: { type: Type.STRING },
                    oilConcentration: { type: Type.STRING },
                    olfactoryFamily: { type: Type.STRING },
                    keyAccords: { type: Type.ARRAY, items: { type: Type.STRING } },
                    formulation: {
                        type: Type.OBJECT,
                        properties: {
                            topNotes: {
                                type: Type.ARRAY,
                                items: {
                                    type: Type.OBJECT,
                                    properties: {
                                        ingredient: { type: Type.STRING },
                                        ml: { type: Type.NUMBER },
                                        percentage: { type: Type.STRING },
                                        description: { type: Type.STRING }
                                    },
                                    required: ["ingredient", "ml", "percentage", "description"]
                                }
                            },
                            middleNotes: {
                                type: Type.ARRAY,
                                items: {
                                    type: Type.OBJECT,
                                    properties: {
                                        ingredient: { type: Type.STRING },
                                        ml: { type: Type.NUMBER },
                                        percentage: { type: Type.STRING },
                                        description: { type: Type.STRING }
                                    },
                                    required: ["ingredient", "ml", "percentage", "description"]
                                }
                            },
                            baseNotes: {
                                type: Type.ARRAY,
                                items: {
                                    type: Type.OBJECT,
                                    properties: {
                                        ingredient: { type: Type.STRING },
                                        ml: { type: Type.NUMBER },
                                        percentage: { type: Type.STRING },
                                        description: { type: Type.STRING }
                                    },
                                    required: ["ingredient", "ml", "percentage", "description"]
                                }
                            }
                        },
                        required: ["topNotes", "middleNotes", "baseNotes"]
                    },
                    baseSolvent: {
                        type: Type.OBJECT,
                        properties: {
                            type: { type: Type.STRING },
                            ml: { type: Type.NUMBER },
                            detail: { type: Type.STRING }
                        },
                        required: ["type", "ml", "detail"]
                    },
                    procedure: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                step: { type: Type.STRING },
                                description: { type: Type.STRING }
                            },
                            required: ["step", "description"]
                        }
                    },
                    maturationPeriod: { type: Type.STRING },
                    technicalNotes: { type: Type.STRING },
                    safetyWarnings: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                hazard: { type: Type.STRING },
                                severity: { type: Type.STRING, enum: ["low", "medium", "high"] },
                                description: { type: Type.STRING }
                            },
                            required: ["hazard", "severity", "description"]
                        }
                    },
                    stabilityReport: { type: Type.STRING },
                    environmentalProjections: {
                        type: Type.OBJECT,
                        properties: {
                            heat: { type: Type.STRING },
                            cold: { type: Type.STRING },
                            humidity: { type: Type.STRING }
                        },
                        required: ["heat", "cold", "humidity"]
                    },
                    safeAlternative: {
                        type: Type.OBJECT,
                        properties: {
                            summary: { type: Type.STRING },
                            modifications: {
                                type: Type.ARRAY,
                                items: {
                                    type: Type.OBJECT,
                                    properties: {
                                        original: { type: Type.STRING },
                                        replacement: { type: Type.STRING },
                                        newPercentage: { type: Type.STRING },
                                        reason: { type: Type.STRING }
                                    },
                                    required: ["original", "replacement", "newPercentage", "reason"]
                                }
                            }
                        },
                        required: ["summary", "modifications"]
                    },
                    color: { type: Type.STRING }
                },
                required: ["perfumeName", "story", "concentrationType", "totalVolume", "oilConcentration", "olfactoryFamily", "keyAccords", "formulation", "baseSolvent", "procedure", "maturationPeriod", "technicalNotes", "safetyWarnings", "stabilityReport", "environmentalProjections", "safeAlternative"]
            });

            if (translatedResultValue) {
                (translatedResultValue as any).barcode = sourceResult.barcode;
                setTranslationsCache(prev => ({ ...prev, [targetLang]: translatedResultValue }));
                return translatedResultValue;
            }
        } catch (error) {
            console.error(`Background translation to ${targetLang} failed after retries:`, error);
        }
        return null;
    }, [translationsCache, ai.models, generateContentWithRetry]);

    const generateScentProfile = useCallback(async () => {
        changeView('loading');
        setErrorMessage('');

        let profile = `User Name: ${userName} (Internal Full Name: ${fullName})\n${t.personalityProfileTitle}\n`;
        const oceanScores: { [key in Trait]?: number } = {};

        questions.forEach(q => {
            if (q.type === 'scale') {
                const score = answers[q.trait] as number;
                if (score !== undefined) {
                    oceanScores[q.trait] = score;
                }
            }
        });

        // Format OCEAN profile
        Object.entries(oceanScores).forEach(([trait, score]) => {
            const traitName = t.traitMap[trait as Trait];
            const finalScore = trait === 'N' ? 6 - score : score;
            const displayName = trait === 'N' ? t.neuroticismReplacement : traitName;
            profile += `- ${displayName}: ${finalScore}/5\n`;
        });
        
        profile += `\n${t.preferencesProfileTitle}\n`;
        if (gender) profile += `- ${t.intendedFor} ${gender === 'male' ? t.genderMale : t.genderFemale}\n`;
        if (strength) profile += `- ${t.desiredScentStrength} ${strength === 'subtle' ? t.strengthSubtle : strength === 'moderate' ? t.strengthModerate : t.strengthBold}\n`;
        if (season) profile += `- ${t.desiredSeason} ${t[`season${season.charAt(0).toUpperCase() + season.slice(1)}` as keyof typeof t]}\n`;

        questions.forEach(q => {
            if (q.type === 'multi-choice') {
                const answerKey = answers[q.id] as string;
                if (answerKey) {
                    const label = q.options.find(opt => opt.key === answerKey)?.label;
                    if (label) {
                         profile += `- ${q.question} ${label}\n`;
                    }
                }
            }
        });

        try {
            const seed = Math.random().toString(36).substring(7);
            const resultJson = await generateContentWithRetry(`${t.geminiPrompt(profile)}\n\nIMPORTANT: Generate a unique, creative perfume name. Use this random seed for uniqueness: ${seed}`, {
                type: Type.OBJECT,
                properties: {
                    perfumeName: { type: Type.STRING },
                    story: { type: Type.STRING },
                    concentrationType: { type: Type.STRING, description: "e.g., Extrait de Parfum, Eau de Parfum" },
                    totalVolume: { type: Type.STRING, description: "e.g., 50ml, 100ml" },
                    oilConcentration: { type: Type.STRING, description: "e.g., 20%" },
                    olfactoryFamily: { type: Type.STRING },
                    keyAccords: { type: Type.ARRAY, items: { type: Type.STRING } },
                    formulation: {
                        type: Type.OBJECT,
                        properties: {
                            topNotes: {
                                type: Type.ARRAY,
                                items: {
                                    type: Type.OBJECT,
                                    properties: {
                                        ingredient: { type: Type.STRING },
                                        ml: { type: Type.NUMBER },
                                        percentage: { type: Type.STRING },
                                        description: { type: Type.STRING }
                                    },
                                    required: ["ingredient", "ml", "percentage", "description"]
                                }
                            },
                            middleNotes: {
                                type: Type.ARRAY,
                                items: {
                                    type: Type.OBJECT,
                                    properties: {
                                        ingredient: { type: Type.STRING },
                                        ml: { type: Type.NUMBER },
                                        percentage: { type: Type.STRING },
                                        description: { type: Type.STRING }
                                    },
                                    required: ["ingredient", "ml", "percentage", "description"]
                                }
                            },
                            baseNotes: {
                                type: Type.ARRAY,
                                items: {
                                    type: Type.OBJECT,
                                    properties: {
                                        ingredient: { type: Type.STRING },
                                        ml: { type: Type.NUMBER },
                                        percentage: { type: Type.STRING },
                                        description: { type: Type.STRING }
                                    },
                                    required: ["ingredient", "ml", "percentage", "description"]
                                }
                            }
                        },
                        required: ["topNotes", "middleNotes", "baseNotes"]
                    },
                    baseSolvent: {
                        type: Type.OBJECT,
                        properties: {
                            type: { type: Type.STRING },
                            ml: { type: Type.NUMBER },
                            detail: { type: Type.STRING }
                        },
                        required: ["type", "ml", "detail"]
                    },
                    procedure: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                step: { type: Type.STRING },
                                description: { type: Type.STRING }
                            },
                            required: ["step", "description"]
                        }
                    },
                    maturationPeriod: { type: Type.STRING },
                    technicalNotes: { type: Type.STRING },
                    safetyWarnings: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                hazard: { type: Type.STRING },
                                severity: { type: Type.STRING, enum: ["low", "medium", "high"] },
                                description: { type: Type.STRING }
                            },
                            required: ["hazard", "severity", "description"]
                        }
                    },
                    stabilityReport: { type: Type.STRING },
                    environmentalProjections: {
                        type: Type.OBJECT,
                        properties: {
                            heat: { type: Type.STRING },
                            cold: { type: Type.STRING },
                            humidity: { type: Type.STRING }
                        },
                        required: ["heat", "cold", "humidity"]
                    },
                    safeAlternative: {
                        type: Type.OBJECT,
                        properties: {
                            summary: { type: Type.STRING },
                            modifications: {
                                type: Type.ARRAY,
                                items: {
                                    type: Type.OBJECT,
                                    properties: {
                                        original: { type: Type.STRING },
                                        replacement: { type: Type.STRING },
                                        newPercentage: { type: Type.STRING },
                                        reason: { type: Type.STRING }
                                    },
                                    required: ["original", "replacement", "newPercentage", "reason"]
                                }
                            }
                        },
                        required: ["summary", "modifications"]
                    },
                    color: { type: Type.STRING, description: "hex color for liquid" }
                },
                required: ["perfumeName", "story", "concentrationType", "totalVolume", "oilConcentration", "olfactoryFamily", "keyAccords", "formulation", "baseSolvent", "procedure", "maturationPeriod", "technicalNotes", "safetyWarnings", "stabilityReport", "environmentalProjections", "safeAlternative"],
            });

            const initialResult = resultJson as PerfumeResult;
            
            // Generate unique professional batch ID/Barcode
            initialResult.barcode = `AC-${Math.random().toString(36).substring(2, 5).toUpperCase()}-${Math.floor(Date.now() / 1000).toString(16).toUpperCase()}-${Math.floor(Math.random() * 900 + 100)}`;
            
            setPerfumeResult(initialResult);
            setTranslationsCache({ [lang]: initialResult });
            setEditablePerfumeName(initialResult.perfumeName);
            setPerfumeColor({ 
                name: 'Generated', 
                value: initialResult.color || '#d4a276', 
                gradient: `linear-gradient(135deg, ${initialResult.color || '#d4a276'} 0%, #1a1a1a 100%)` 
            });

            // Parallel background translation for all other languages
            const otherLangs = (Object.keys(translations) as Language[]).filter(l => l !== lang);
            otherLangs.forEach(otherLang => {
                translateAndCache(initialResult, lang, otherLang);
            });

            changeView('results');

        } catch (error: any) {
            console.error("Error generating scent profile:", error);
            if (error.message?.includes("429") || error.message?.includes("RESOURCE_EXHAUSTED")) {
                setErrorMessage(lang === 'ar' 
                    ? "تم تجاوز حد الطلبات المسموح به (Quota Exceeded). يرجى الانتظار قليلاً ثم المحاولة مرة أخرى." 
                    : "API quota exceeded. Please wait a moment and try again.");
            } else {
                setErrorMessage(t.errorDesc);
            }
            changeView('error');
        }
    }, [answers, gender, strength, season, userName, fullName, questions, t, lang, changeView, translateAndCache, generateContentWithRetry]);

    const handleTranslate = useCallback(async (targetLang: Language, currentCache: { [key in Language]?: PerfumeResult }) => {
        if (currentCache[targetLang]) {
            setPerfumeResult(currentCache[targetLang]!);
            return;
        }

        const sourceLang = Object.keys(currentCache)[0] as Language | undefined;

        if (!sourceLang || !currentCache[sourceLang]) {
            console.error("No source language found in cache to translate from.");
            return;
        }

        setIsTranslating(true);
        const sourceResult = currentCache[sourceLang]!;
        
        try {
            const translated = await translateAndCache(sourceResult, sourceLang, targetLang);
            if (translated) {
                setPerfumeResult(translated);
            }
        } catch (error) {
            console.error(`On-demand translation failed:`, error);
            setErrorMessage(t.errorDesc);
            changeView('error');
        } finally {
            setIsTranslating(false);
        }
    }, [translateAndCache, t.errorDesc, changeView]);

    // Effect to handle language changes on the results screen
    useEffect(() => {
        if (!['results', 'checkout'].includes(view)) {
            return;
        }

        const cachedResult = translationsCache[lang];

        if (cachedResult) {
            setPerfumeResult(cachedResult);
            setIsTranslating(false);
        } else {
            // Only show loader and attempt to translate if there's something to translate from.
            if (Object.keys(translationsCache).length > 0) {
                handleTranslate(lang, translationsCache);
            }
        }
    }, [lang, view, translationsCache, handleTranslate]);


    const currentView = useMemo(() => {
        const props = {
            t,
            lang, setLang,
            changeView, handleBack, goHome,
            gender, setGender,
            strength, setStrength,
            season, setSeason,
            quizIndex, setQuizIndex, questions, answers, handleAnswer,
            userName, setUserName,
            fullName, setFullName,
            handleNextQuestion, handlePrevQuestion,
            generateScentProfile,
            perfumeResult, setPerfumeResult,
            errorMessage,
            bottleSize, setBottleSize,
            perfumeColor, setPerfumeColor,
            editablePerfumeName, setEditablePerfumeName,
            isTranslating,
            setTranslationsCache,
            animationDirection,
            editingFromReview, setEditingFromReview,
            handleToggleMultiChoice,
            handleSetMultiChoice,
            user, authLoading
        };

        let component;
        switch (view) {
            case 'community': component = <CommunityScreen {...props} />; break;
            case 'profile': component = <ProfileScreen {...props} />; break;
            case 'title': component = <TitleScreen {...props} />; break;
            case 'welcome': component = <WelcomeScreen {...props} />; break;
            case 'library': component = <LibraryScreen {...props} />; break;
            case 'gender': component = <GenderScreen {...props} />; break;
            case 'personal-info': component = <PersonalInfoScreen {...props} />; break;
            case 'strength': component = <StrengthScreen {...props} />; break;
            case 'season': component = <SeasonScreen {...props} />; break;
            case 'quiz': component = <QuizScreen {...props} />; break;
            case 'review': component = <ReviewScreen {...props} />; break;
            case 'loading': component = <LoadingScreen {...props} />; break;
            case 'results': component = <ResultsScreen {...props} />; break;
            case 'error': component = <ErrorScreen {...props} />; break;
            case 'confirmation': component = <ConfirmationScreen {...props} />; break;
            case 'checkout': component = <CheckoutScreen {...props} />; break;
            case 'thankyou': component = <ThankYouScreen {...props} />; break;
            default: component = <TitleScreen {...props} />;
        }
        // Add a key to force re-render on view change, which helps with animations
        return React.cloneElement(component, { key: view });

    }, [
        view, t, lang, gender, strength, season, userName, fullName, quizIndex, questions, answers,
        perfumeResult, errorMessage, bottleSize, perfumeColor,
        editablePerfumeName, isTranslating, generateScentProfile, animationDirection,
        editingFromReview, handleToggleMultiChoice, handleTranslate, handleSetMultiChoice,
        changeView, handleBack, goHome
    ]);

    const isRTL = lang === 'ar';

    return (
        <div id="app-root-container">
            <AnimatePresence mode="wait" custom={animationDirection}>
                <motion.div 
                    key={view}
                    className="view-transition-container"
                    initial={{ opacity: 0, x: animationDirection === 'forward' ? (isRTL ? -30 : 30) : (isRTL ? 30 : -30) }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: animationDirection === 'forward' ? (isRTL ? 30 : -30) : (isRTL ? -30 : 30) }}
                    transition={{ duration: 0.2, ease: [0.25, 1, 0.5, 1] }}
                >
                    {currentView}
                </motion.div>
            </AnimatePresence>
            <Footer t={t} />
        </div>
    );
};

// --- Screen Components ---

// --- Header Component (Memoized) ---
const Header = React.memo(({ t, lang, setLang, goHome, changeView, showHome = true }: any) => (
    <>
        <div className="lang-switcher">
            <button onClick={() => setLang('en')} className={`lang-btn ${lang === 'en' ? 'active' : ''}`}>EN</button>
            <button onClick={() => setLang('ar')} className={`lang-btn ${lang === 'ar' ? 'active' : ''}`}>AR</button>
        </div>
        <div className="nav-actions-left">
            {showHome && goHome && (
                 <button onClick={goHome} className="nav-btn-fixed" aria-label="Home">
                    <HomeIcon size={20} />
                 </button>
            )}
            {changeView && (
                <button onClick={() => changeView('library')} className="nav-btn-fixed" title={t.exploreLibraryBtn} aria-label="Library">
                    <LibraryIcon size={20} />
                </button>
            )}
        </div>
    </>
));
Header.displayName = 'Header';

const Logo = React.memo(({ t }: { t: any }) => (
    <div className="logo-container">
        <svg className="logo-svg" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
             {/* An elegant, 8-pointed star */}
             <path d="M50 0 L60 40 L100 50 L60 60 L50 100 L40 60 L0 50 L40 40 Z" />
        </svg>
        <span className="logo-text">{t.titleScreenTitle}</span>
    </div>
));
Logo.displayName = 'Logo';

const ViewContainer = React.memo(({ id, children }: PropsWithChildren<{ id: string }>) => {
    return (
        <div id={id} className="app-view">
            {children}
        </div>
    );
});
ViewContainer.displayName = 'ViewContainer';

const ProfileScreen = React.memo(({ t, user, changeView, animationDirection, goHome, lang, setLang }: any) => {
    const [myPersonas, setMyPersonas] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            setLoading(false);
            return;
        }
        const fetchMyPersonas = async () => {
            const q = query(
                collection(db, "personas"),
                where("userId", "==", user.uid),
                orderBy("createdAt", "desc")
            );
            const querySnapshot = await getDocs(q);
            const personas = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setMyPersonas(personas);
            setLoading(false);
        };
        fetchMyPersonas();
    }, [user]);

    const handleLogout = () => signOut(auth);

    return (
        <ViewContainer id="profile-view" animationDirection={animationDirection}>
            <Header t={t} lang={lang} setLang={setLang} showHome goHome={goHome} changeView={changeView} />
            <div className="profile-header">
                <div className="user-info">
                    {user?.photoURL ? <img src={user.photoURL} alt="" className="avatar" /> : <div className="avatar placeholder"><User size={32}/></div>}
                    <h2>{user?.displayName || (t.guest || 'Guest')}</h2>
                </div>
                {user && (
                    <button className="btn-secondary" onClick={handleLogout}>
                        <LogOut size={16} />
                        {t.logout}
                    </button>
                )}
            </div>

            <div className="persona-grid">
                {loading ? <div className="loader small"></div> : (
                    myPersonas.length > 0 ? myPersonas.map(p => (
                        <div key={p.id} className="persona-card">
                            <div className="persona-bottle" style={{ background: p.color?.gradient || 'var(--gold-color)' }} />
                            <h3>{p.personaName}</h3>
                            <p>{p.description?.substring(0, 60)}...</p>
                        </div>
                    )) : <p>{t.noResults || 'No scents saved yet.'}</p>
                )}
            </div>
        </ViewContainer>
    );
});
ProfileScreen.displayName = 'ProfileScreen';

const CommunityScreen = React.memo(({ t, changeView, animationDirection, lang, setLang, goHome }: any) => {
    const [recentPersonas, setRecentPersonas] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchRecent = async () => {
            const q = query(
                collection(db, "personas"),
                orderBy("createdAt", "desc"),
                limit(20)
            );
            const querySnapshot = await getDocs(q);
            const personas = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setRecentPersonas(personas);
            setLoading(false);
        };
        fetchRecent();
    }, []);

    return (
        <ViewContainer id="community-view" animationDirection={animationDirection}>
            <Header t={t} lang={lang} setLang={setLang} showHome goHome={goHome} changeView={changeView} />
            <div className="community-header">
                <h2>{t.communityScents}</h2>
            </div>
            <div className="persona-grid">
                {loading ? <div className="loader small"></div> : (
                    recentPersonas.map(p => (
                        <div key={p.id} className="persona-card">
                            <div className="persona-bottle" style={{ background: p.color?.gradient || 'var(--gold-color)' }} />
                            <h3>{p.personaName}</h3>
                            <p>{p.description?.substring(0, 60)}...</p>
                        </div>
                    ))
                )}
            </div>
        </ViewContainer>
    );
});
CommunityScreen.displayName = 'CommunityScreen';

const TitleScreen = React.memo(({ t, lang, setLang, changeView, goHome, animationDirection, user }: any) => (
    <ViewContainer id="title-view" animationDirection={animationDirection}>
        <Header t={t} lang={lang} setLang={setLang} goHome={goHome} changeView={changeView} />
        <Logo t={t} />
        <h1>{t.titleScreenTitle}</h1>
        {user?.displayName && <p className="welcome-text">{t.welcomeUser(user.displayName)}</p>}
        <p>{t.titleScreenDesc}</p>
        <div className="title-actions">
            <button className="btn" onClick={() => { changeView('personal-info'); }}>{t.discoverBtn}</button>
        </div>
    </ViewContainer>
));
TitleScreen.displayName = 'TitleScreen';

const LibraryScreen = React.memo(({ t, lang, setLang, changeView, handleBack, goHome, animationDirection }: { t: any, lang: Language, setLang: (l: Language) => void, changeView: (v: AppView, d?: 'forward' | 'backward') => void, handleBack: () => void, goHome: () => void, animationDirection: 'forward' | 'backward' }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');

    const categories = [
        { id: 'all', label: t.allCategories },
        { id: 'floral', label: t.categoryFloral },
        { id: 'woody', label: t.categoryWoody },
        { id: 'oriental', label: t.categoryOriental },
        { id: 'fresh', label: t.categoryFresh }
    ];

    const filteredPerfumes = useMemo(() => {
        return internationalPerfumes.filter(perfume => {
            const matchesSearch = 
                perfume.name[lang].toLowerCase().includes(searchQuery.toLowerCase()) ||
                perfume.brand[lang].toLowerCase().includes(searchQuery.toLowerCase());
            
            const matchesCategory = selectedCategory === 'all' || 
                perfume.type[lang].toLowerCase().includes(selectedCategory === 'floral' ? (lang === 'ar' ? 'أزهار' : 'floral') : 
                                     selectedCategory === 'woody' ? (lang === 'ar' ? 'خشبي' : 'woody') :
                                     selectedCategory === 'oriental' ? (lang === 'ar' ? 'شرقي' : 'amber') :
                                     selectedCategory === 'fresh' ? (lang === 'ar' ? 'برغموت' : 'citrus') : '');
            
            return matchesSearch && matchesCategory;
        });
    }, [searchQuery, selectedCategory, lang]);

    const handleWebSearch = (perfumeName?: string) => {
        const query = perfumeName || searchQuery;
        if (!query) return;
        const encodedQuery = encodeURIComponent(query);
        window.open(`https://www.fragrantica.com/search/?query=${encodedQuery}`, '_blank');
    };

    return (
        <ViewContainer id="library-view" animationDirection={animationDirection}>
            <Header t={t} lang={lang} setLang={setLang} goHome={goHome} changeView={changeView} />
            <div className="library-header">
                <h2>{t.libraryTitle}</h2>
                <p>{t.libraryDesc}</p>
            </div>

            <div className="library-controls">
                <div className="search-bar-wrapper">
                    <svg className="search-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                    <input 
                        type="text" 
                        placeholder={t.searchPlaceholder}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleWebSearch()}
                        className="search-input"
                    />
                    {searchQuery && (
                        <button className="web-search-btn" onClick={() => handleWebSearch()} title={t.searchOnWeb}>
                            <Compass size={18} />
                        </button>
                    )}
                </div>
                <div className="category-filters">
                    {categories.map(cat => (
                        <button 
                            key={cat.id}
                            className={`filter-chip ${selectedCategory === cat.id ? 'active' : ''}`}
                            onClick={() => setSelectedCategory(cat.id)}
                        >
                            {cat.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="library-grid-container">
                <div className="library-grid">
                    {filteredPerfumes.length > 0 ? (
                        filteredPerfumes.map(perfume => (
                            <div className="library-card" key={perfume.id} onClick={() => handleWebSearch(perfume.name.en)}>
                                <div className="library-card-image">
                                    <img src={perfume.image} alt={perfume.name[lang]} referrerPolicy="no-referrer" />
                                    <div className="perfume-type-badge">{perfume.type[lang]}</div>
                                    <div className="card-hover-overlay">
                                        <Compass size={24} />
                                        <span>{t.searchOnWeb}</span>
                                    </div>
                                </div>
                                <div className="library-card-info">
                                    <span className="perfume-brand">{perfume.brand[lang]}</span>
                                    <h3>{perfume.name[lang]}</h3>
                                    <p className="perfume-desc">{perfume.description[lang]}</p>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="no-results">
                            <p>{t.noResultsFound}</p>
                            {searchQuery && (
                                <div className="web-suggestion">
                                    <p>{t.exploreMore}</p>
                                    <button className="btn outline" onClick={() => handleWebSearch()}>
                                        {t.searchOnWeb}
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <div className="navigation-footer">
                <button className="btn-icon" onClick={handleBack} aria-label={t.backBtn}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5"></path><polyline points="12 19 5 12 12 5"></polyline></svg>
                </button>
            </div>
        </ViewContainer>
    );
});
LibraryScreen.displayName = 'LibraryScreen';

const WelcomeScreen = React.memo(({ t, lang, setLang, changeView, goHome, animationDirection }: { t: any, lang: Language, setLang: (l: Language) => void, changeView: (v: AppView, d?: 'forward' | 'backward') => void, goHome: () => void, animationDirection: 'forward' | 'backward' }) => (
    <ViewContainer id="welcome-view" animationDirection={animationDirection}>
        <Header t={t} lang={lang} setLang={setLang} showHome goHome={goHome} changeView={changeView} />
        <Logo t={t} />
        <h2>{t.welcomeTitle}</h2>
        <p>{t.welcomeDesc}</p>
        <button className="btn" onClick={() => { changeView('personal-info'); }}>{t.startBtn}</button>
    </ViewContainer>
));
WelcomeScreen.displayName = 'WelcomeScreen';

const PersonalInfoScreen = React.memo(({ t, lang, setLang, changeView, handleBack, goHome, userName, setUserName, fullName, setFullName, animationDirection, editingFromReview, setEditingFromReview }: { t: any, lang: Language, setLang: (l: Language) => void, changeView: (v: AppView, d?: 'forward' | 'backward') => void, handleBack: () => void, goHome: () => void, userName: string, setUserName: (n: string) => void, fullName: string, setFullName: (n: string) => void, animationDirection: 'forward' | 'backward', editingFromReview: AppView | null, setEditingFromReview: (v: AppView | null) => void }) => {
    
    const handleNextClick = () => {
      if (editingFromReview) {
        changeView('review', 'backward');
        setEditingFromReview(null);
      } else {
        changeView('gender');
      }
    };

    return (
        <ViewContainer id="personal-info-view" animationDirection={animationDirection}>
            <Header t={t} lang={lang} setLang={setLang} showHome goHome={goHome} changeView={changeView} />
            <div className="content-wrapper">
                <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="personal-info-header"
                >
                    <h2>{t.enterNameTitle}</h2>
                    <p>{t.enterNameDesc}</p>
                </motion.div>
                
                <div className="name-inputs-grid" style={{ maxWidth: '400px', display: 'flex', justifyContent: 'center' }}>
                    <div className="input-group" style={{ width: '100%' }}>
                        <label>{t.firstNameLabel}</label>
                        <div className="input-with-icon">
                            <input 
                                type="text" 
                                value={userName}
                                onChange={(e) => setUserName(e.target.value)}
                                placeholder={t.firstNamePlaceholder}
                                className="luxury-input"
                                autoFocus
                            />
                            <User size={18} className="input-icon" />
                        </div>
                    </div>
                </div>

        <div className="navigation-footer with-conditional-next">
            <button className="btn-icon" onClick={() => { changeView('welcome', 'backward'); }} aria-label={t.backBtn}>
                <ChevronLeft size={24} />
            </button>
            <button 
                className={`btn-icon ${userName.trim() ? 'visible' : ''}`} 
                disabled={!userName.trim()} 
                onClick={() => { handleNextClick(); }}
                aria-label={t.nextBtn}
            >
                <ChevronRight size={24} />
            </button>
        </div>
            </div>
        </ViewContainer>
    );
});
PersonalInfoScreen.displayName = 'PersonalInfoScreen';

const GenderScreen = React.memo(({ t, lang, setLang, changeView, handleBack, goHome, setGender, gender, animationDirection, editingFromReview, setEditingFromReview }: { t: any, lang: Language, setLang: (l: Language) => void, changeView: (v: AppView, d?: 'forward' | 'backward') => void, handleBack: () => void, goHome: () => void, setGender: (g: Gender) => void, gender: Gender | null, animationDirection: 'forward' | 'backward', editingFromReview: AppView | null, setEditingFromReview: (v: AppView | null) => void }) => {
    
    const handleNextClick = () => {
      if (editingFromReview) {
        changeView('review', 'backward');
        setEditingFromReview(null);
      } else {
        changeView('strength');
      }
    };

    return (
    <ViewContainer id="gender-view" animationDirection={animationDirection}>
        <Header t={t} lang={lang} setLang={setLang} goHome={goHome} changeView={changeView} />
        <div className="content-wrapper">
            <h2>{t.genderTitle}</h2>
            <div className="gender-options">
                <button
                    className={`gender-option ${gender === 'male' ? 'active' : ''}`}
                    onClick={() => {
                        setGender('male');
                    }}
                    aria-pressed={gender === 'male'}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="7" r="4" />
                        <path d="M6 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2" />
                    </svg>
                    <span>{t.genderMale}</span>
                </button>
                <button
                    className={`gender-option ${gender === 'female' ? 'active' : ''}`}
                    onClick={() => {
                        setGender('female');
                    }}
                    aria-pressed={gender === 'female'}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="7" r="4" />
                        <path d="M6 21l6-10 6 10" />
                    </svg>
                    <span>{t.genderFemale}</span>
                </button>
            </div>
        </div>
        <div className="navigation-footer with-conditional-next">
            <button className="btn-icon" onClick={() => { handleBack(); }} aria-label={t.backBtn}>
                <ChevronLeft size={24} />
            </button>
            <button className={`btn-icon ${gender ? 'visible' : ''}`} onClick={handleNextClick} disabled={!gender} aria-label={t.nextBtn}>
                 <ChevronRight size={24} />
            </button>
        </div>
    </ViewContainer>
    );
});
GenderScreen.displayName = 'GenderScreen';

const StrengthScreen = React.memo(({ t, lang, setLang, changeView, handleBack, goHome, setStrength, strength, animationDirection, editingFromReview, setEditingFromReview }: { t: any, lang: Language, setLang: (l: Language) => void, changeView: (v: AppView, d?: 'forward' | 'backward') => void, handleBack: () => void, goHome: () => void, setStrength: (s: ScentStrength) => void, strength: ScentStrength | null, animationDirection: 'forward' | 'backward', editingFromReview: AppView | null, setEditingFromReview: (v: AppView | null) => void }) => {

    const handleNextClick = () => {
      if (editingFromReview) {
        changeView('review', 'backward');
        setEditingFromReview(null);
      } else {
        changeView('season');
      }
    };
    
    return (
    <ViewContainer id="strength-view" animationDirection={animationDirection}>
        <Header t={t} lang={lang} setLang={setLang} goHome={goHome} changeView={changeView} />
        <div className="content-wrapper">
            <h2>{t.strengthTitle}</h2>
            <div className="strength-options">
                <button
                    className={`strength-option ${strength === 'subtle' ? 'active' : ''}`}
                    onClick={() => {
                        setStrength('subtle');
                    }}
                    aria-pressed={strength === 'subtle'}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 12.5c4 0 4-4 8-4" /></svg>
                    <span>{t.strengthSubtle}</span>
                </button>
                <button
                    className={`strength-option ${strength === 'moderate' ? 'active' : ''}`}
                    onClick={() => {
                        setStrength('moderate');
                    }}
                    aria-pressed={strength === 'moderate'}
                >
                     <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 10.5c4 0 4-4 8-4" /><path d="M8 14.5c4 0 4-4 8-4" /></svg>
                    <span>{t.strengthModerate}</span>
                </button>
                <button
                    className={`strength-option ${strength === 'bold' ? 'active' : ''}`}
                    onClick={() => {
                        setStrength('bold');
                    }}
                    aria-pressed={strength === 'bold'}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 8.5c4 0 4-4 8-4" /><path d="M8 12.5c4 0 4-4 8-4" /><path d="M8 16.5c4 0 4-4 8-4" /></svg>
                    <span>{t.strengthBold}</span>
                </button>
            </div>
        </div>
        <div className="navigation-footer with-conditional-next">
            <button className="btn-icon" onClick={() => { handleBack(); }} aria-label={t.backBtn}>
                <ChevronLeft size={24} />
            </button>
            <button className={`btn-icon ${strength ? 'visible' : ''}`} onClick={handleNextClick} disabled={!strength} aria-label={t.nextBtn}>
                <ChevronRight size={24} />
            </button>
        </div>
    </ViewContainer>
    );
});
StrengthScreen.displayName = 'StrengthScreen';

const IconMap: { [key: string]: React.ReactNode } = {
    // Seasons
    spring: <Sprout />,
    summer: <Sun />,
    autumn: <Leaf />,
    winter: <Snowflake />,
    // Fabrics
    linen: <svg viewBox="0 0 24 24"><path d="M0 12 L12 0 M6 18 L18 6 M12 24 L24 12 M0 12 L12 24 M6 6 L18 18 M12 0 L24 12"/></svg>,
    silk: <svg viewBox="0 0 24 24"><path d="M3 5c4 0 4 4 8 4s4-4 8-4 M3 12c4 0 4 4 8 4s4-4 8-4 M3 19c4 0 4 4 8 4s4-4 8-4"/></svg>,
    cashmere: <svg viewBox="0 0 24 24"><path d="m5 8 2 2-2 2m4-4 2 2-2 2m4-4 2 2-2 2m4-4 2 2-2 2m-10 2 2 2-2 2m4-4 2 2-2 2m4-4 2 2-2 2"/></svg>,
    lace: <svg viewBox="0 0 24 24"><path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2S13.1 2 12 2zm0 18c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2S13.1 20 12 20zM4 11c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2S5.1 11 4 11zm16 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2S21.1 11 20 11z"/></svg>,
    velvet: <svg viewBox="0 0 24 24"><path d="M2 15.54s2.5-1.04 5-1.04 5 2.08 5 2.08S14.5 15.54 17 15.54s5 1.04 5 1.04V5.46S19.5 6.5 17 6.5s-5-2.08-5-2.08S9.5 5.46 7 5.46s-5-1.04-5-1.04z"/><line x1="4" y1="9.5" x2="20" y2="7.5"/></svg>,
    leather: <svg viewBox="0 0 24 24"><path d="M20.8 10.4L12 3.5 3.2 10.4c-.4.3-.5.9-.2 1.3l7 7.7c.3.3.8.4 1.2.1l.1-.1 7-7.7c.3-.4.2-1-.2-1.3z M12 19L5 11l7-6 7 6-7 8z"/></svg>,
    // Colors
    amethyst: <svg viewBox="0 0 24 24"><path d="M12 2L2 8.5V15.5L12 22L22 15.5V8.5L12 2Z M12 4.5L19.5 9.5L12 14.5L4.5 9.5L12 4.5Z"/></svg>,
    emerald: <svg viewBox="0 0 24 24"><path d="M6 3h12l4 6-10 12L2 9z"/></svg>,
    champagne: <svg viewBox="0 0 24 24"><path d="M12 2l-3 7h6z M17 10h5l-2 11H4L2 10h5 M9 9L2 10 M15 9l7-1"/></svg>,
    saffron: <svg viewBox="0 0 24 24"><path d="M12 14c-2.8 0-5-2.2-5-5s2.2-5 5-5 5 2.2 5 5-2.2 5-5 5z M10 20h4 M12 14v6"/></svg>,
    midnight_blue: <svg viewBox="0 0 24 24"><path d="M21.6 13.5A9.3 9.3 0 0 1 11.5 3.4a9.3 9.3 0 0 0 0 17.2 9.3 9.3 0 0 1 10.1-7.1z"/></svg>,
    smoky_quartz: <svg viewBox="0 0 24 24"><path d="M14.6 4.6L12 2 9.4 4.6 4.6 9.4 2 12l2.6 2.6L9.4 19.4 12 22l2.6-2.6L19.4 14.6 22 12l-2.6-2.6z"/></svg>,
    // Memories
    rain_petrichor: <svg viewBox="0 0 24 24"><path d="M19.4 10C18.7 6.6 15.6 4 12 4 9.1 4 6.6 5.6 5.4 8C2.3 8.4 0 10.9 0 14c0 3.3 2.7 6 6 6h13c2.8 0 5-2.2 5-5 0-2.6-2.1-4.8-4.6-5zM8 18v-4M12 20v-4M16 18v-4"/></svg>,
    spice_bazaar: <svg viewBox="0 0 24 24"><path d="M18 5h-3V3c0-1.1-.9-2-2-2H9c-1.1 0-2 .9-2 2v2H4c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zM9 4h6v1H9V4zm9 13H4V7h2v3h3V7h4v3h3V7h2v10z"/></svg>,
    leather_library: <svg viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20v2H6.5A2.5 2.5 0 0 1 4 19.5zM20 4H6.5A2.5 2.5 0 0 0 4 6.5V15h16V4z"/></svg>,
    citrus_grove: <svg viewBox="0 0 24 24"><path d="M21.9 11.9c0-5.5-4.4-9.9-9.9-9.9S2.1 6.4 2.1 11.9s4.4 9.9 9.9 9.9 9.9-4.4 9.9-9.9zM12 19.5c-4.1 0-7.5-3.4-7.5-7.5s3.4-7.5 7.5-7.5 7.5 3.4 7.5 7.5-3.4 7.5-7.5 7.5z"/><path d="M12 7l-4 5h8z"/></svg>,
    night_garden: <svg viewBox="0 0 24 24"><path d="M12 2c-3.3 0-6 2.7-6 6 0 2.2 1.2 4.2 3 5.2V13c0 1.1.9 2 2 2h2c1.1 0 2-.9 2-2v-.8c1.8-1 3-2.9 3-5.2 0-3.3-2.7-6-6-6zm-4 6c0-2.2 1.8-4 4-4s4 1.8 4 4-1.8 4-4 4-4-1.8-4-4z"/><path d="M5.4 19.4L4 18l1.4-1.4L4 15.2l1.4-1.4L4 12.3l1.4-1.4L4 9.5l1.4-1.4L4 6.7l1.4-1.4L4 3.9 5.4 2.5l1.4 1.4L8.2 2.5l1.4 1.4L11.1 2.5l1.4 1.4L13.9 2.5l1.4 1.4L16.7 2.5l1.4 1.4L19.6 2.5l1.4 1.4-1.4 1.4 1.4 1.4-1.4 1.4 1.4 1.4-1.4 1.4 1.4 1.4-1.4 1.4-1.4-1.4-1.4 1.4-1.4-1.4-1.4 1.4-1.4-1.4-1.4 1.4-1.4-1.4-1.4 1.4z"/></svg>,
    incense_temple: <svg viewBox="0 0 24 24"><path d="M8 19h8v2H8z"/><path d="M10 3v10m4-10v5M8.5 15c-.8 0-1.5.7-1.5 1.5S7.7 18 8.5 18s1.5-.7 1.5-1.5S9.3 15 8.5 15zm7 0c-.8 0-1.5.7-1.5 1.5s.7 1.5 1.5 1.5 1.5-.7 1.5-1.5-.7-1.5-1.5-1.5z"/></svg>,
    // Scent Families
    floral: <svg viewBox="0 0 24 24"><path d="M12 17.3l6.2 3.7-1.6-7L22 9.2l-7.2-.6L12 2 9.2 8.6 2 9.2l5.4 4.7-1.6 7z"/></svg>,
    woody: <svg viewBox="0 0 24 24"><path d="M10 21.4V11.5c0-1.7 1.3-3 3-3s3 1.3 3 3v9.9c2.4-.4 4-2.5 4-4.9 0-2.8-2.2-5-5-5s-5 2.2-5 5c0 2.4 1.6 4.5 4 4.9zM12 2.5c-4.1 0-7.5 3.4-7.5 7.5S7.9 17.5 12 17.5s7.5-3.4 7.5-7.5S16.1 2.5 12 2.5z"/></svg>,
    oriental: <svg viewBox="0 0 24 24"><path d="M12 2l-3.5 7L2 12l7 3.5L12 22l3.5-7L22 12l-7-3.5z"/></svg>,
    citrus: <svg viewBox="0 0 24 24"><path d="M21.9 11.9c0-5.5-4.4-9.9-9.9-9.9S2.1 6.4 2.1 11.9s4.4 9.9 9.9 9.9 9.9-4.4 9.9-9.9zM12 19.5c-4.1 0-7.5-3.4-7.5-7.5s3.4-7.5 7.5-7.5 7.5 3.4 7.5 7.5-3.4 7.5-7.5 7.5z"/><path d="M12 7l-4 5h8z"/></svg>,
    spicy: <svg viewBox="0 0 24 24"><path d="M14.2 2.8c-1.2-1.2-3.1-1.2-4.2 0l-7.1 7.1c-1.2 1.2-1.2 3.1 0 4.2l7.1 7.1c1.2 1.2 3.1 1.2 4.2 0l7.1-7.1c1.2-1.2-1.2-3.1 0-4.2L14.2 2.8z"/></svg>,
    aromatic: <svg viewBox="0 0 24 24"><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm0 18c-4.4 0-8-3.6-8-8s3.6-8 8-8 8 3.6 8 8-3.6 8-8 8z"/><path d="M12 6c-3.3 0-6 2.7-6 6s2.7 6 6 6 6-2.7 6-6-2.7-6-6-6zm0 10c-2.2 0-4-1.8-4-4s1.8-4 4-4 4 1.8 4 4-1.8 4-4 4z"/></svg>,
};

const SeasonScreen = React.memo(({ t, lang, setLang, changeView, handleBack, goHome, setSeason, season, animationDirection, editingFromReview, setEditingFromReview }: any) => {

    const handleNextClick = () => {
      if (editingFromReview) {
        changeView('review', 'backward');
        setEditingFromReview(null);
      } else {
        changeView('quiz');
      }
    };
    
    const seasons: { key: Season, label: string }[] = [
        { key: 'spring', label: t.seasonSpring },
        { key: 'summer', label: t.seasonSummer },
        { key: 'autumn', label: t.seasonAutumn },
        { key: 'winter', label: t.seasonWinter },
    ];

    return (
    <ViewContainer id="season-view" animationDirection={animationDirection}>
        <Header t={t} lang={lang} setLang={setLang} goHome={goHome} changeView={changeView} />
        <div className="content-wrapper selections-step">
            <h2>{t.seasonTitle}</h2>
            <div className="season-options">
                {seasons.map((s) => (
                    <button
                        key={s.key}
                        className={`season-option ${season === s.key ? 'active' : ''}`}
                        onClick={() => {
                            setSeason(s.key);
                        }}
                        aria-pressed={season === s.key}
                    >
                        <div className="option-icon">
                            {IconMap[s.key]}
                        </div>
                        <span>{s.label}</span>
                    </button>
                ))}
            </div>
        </div>
        <div className="navigation-footer with-conditional-next">
            <button className="btn-icon" onClick={() => { handleBack(); }} aria-label={t.backBtn}>
                <ChevronLeft size={24} />
            </button>
            <button className={`btn-icon ${season ? 'visible' : ''}`} onClick={handleNextClick} disabled={!season} aria-label={t.nextBtn}>
                 <ChevronRight size={24} />
            </button>
        </div>
    </ViewContainer>
    );
});
SeasonScreen.displayName = 'SeasonScreen';

const QuizScreen = React.memo(({ t, lang, setLang, goHome, changeView, quizIndex, questions, answers, handleAnswer, handleNextQuestion, handlePrevQuestion, animationDirection, handleToggleMultiChoice, handleSetMultiChoice }: { t: any, lang: Language, setLang: (l: Language) => void, goHome: () => void, changeView: (v: AppView, d?: 'forward' | 'backward') => void, quizIndex: number, questions: QuizQuestion[], answers: { [key: string]: number | string }, handleAnswer: (key: string, value: number | string) => void, handleNextQuestion: () => void, handlePrevQuestion: () => void, animationDirection: 'forward' | 'backward', handleToggleMultiChoice: (questionId: string, optionKey: string) => void, handleSetMultiChoice: (questionId: string, optionKey: string) => void }) => {
    const currentQuestion = questions[quizIndex];
    const progress = ((quizIndex + 1) / questions.length) * 100;

    const currentAnswerKey = currentQuestion?.type === 'scale' ? currentQuestion.trait : currentQuestion?.id;
    const isAnswered = answers[currentAnswerKey] !== undefined;

    const isLastQuestion = quizIndex === questions.length - 1;

    const renderQuestion = () => {
        if (!currentQuestion) return null;

        if (currentQuestion.type === 'scale') {
            const value = (answers[currentQuestion.trait] as number);
            return (
                <div className="number-quiz-container">
                    <span className="number-quiz-label">{currentQuestion.lowLabel}</span>
                    <div className="number-selector">
                        {[1, 2, 3, 4, 5].map(num => (
                            <button
                                key={num}
                                className={`number-step ${value === num ? 'active' : ''}`}
                                onClick={() => handleAnswer(currentQuestion.trait, num)}
                            >
                                {num}
                            </button>
                        ))}
                    </div>
                    <span className="number-quiz-label">{currentQuestion.highLabel}</span>
                </div>
            );
        }

        if (currentQuestion.type === 'multi-choice') {
            const value = (answers[currentQuestion.id] as string);

            return (
                <div className="choice-quiz-container">
                    {currentQuestion.options.map(option => (
                        <button
                            key={option.key}
                            className={`choice-option ${value === option.key ? 'active' : ''}`}
                            onClick={() => handleSetMultiChoice(currentQuestion.id, option.key)}
                        >
                            <div className="choice-option-icon">
                                {IconMap[option.key] || <div className="icon-placeholder" />}
                            </div>
                            <span className="choice-option-label">{option.label}</span>
                        </button>
                    ))}
                </div>
            );
        }
        return null;
    };

    return (
        <ViewContainer id="quiz-view" animationDirection={animationDirection}>
            <Header t={t} lang={lang} setLang={setLang} goHome={goHome} changeView={changeView} />
            <div className="quiz-content">
                <div className="progress-bar">
                    <div id="progress-indicator" style={{ width: `${progress}%` }}></div>
                </div>
                <h2 id="question-text">{currentQuestion?.type === 'scale' ? currentQuestion.statement : currentQuestion?.question}</h2>
                {renderQuestion()}
            </div>
            <div className="navigation-footer with-conditional-next">
                 <button className="btn-icon" onClick={() => {
                     if (quizIndex === 0) {
                         changeView('season', 'backward');
                     } else {
                         handlePrevQuestion();
                     }
                 }} aria-label={t.backBtn}>
                    <ChevronLeft size={24} />
                </button>
                <button
                    className={`${isLastQuestion ? "btn" : "btn-icon"} ${isAnswered ? 'visible' : ''}`}
                    onClick={handleNextQuestion}
                    disabled={!isAnswered}
                    aria-label={isLastQuestion ? undefined : t.nextBtn}
                >
                    {isLastQuestion ? t.reviewBtn : <ChevronRight size={24} />}
                </button>
            </div>
        </ViewContainer>
    );
});
QuizScreen.displayName = 'QuizScreen';

const ReviewScreen = React.memo(({ t, lang, setLang, changeView, handleBack, goHome, userName, fullName, gender, strength, season, answers, questions, setQuizIndex, generateScentProfile, animationDirection, setEditingFromReview }: { t: any, lang: Language, setLang: (l: Language) => void, changeView: (v: AppView, d?: 'forward' | 'backward') => void, handleBack: () => void, goHome: () => void, userName: string, fullName: string, gender: Gender | null, strength: ScentStrength | null, season: Season | null, answers: { [key: string]: number | string }, questions: QuizQuestion[], setQuizIndex: (i: number) => void, generateScentProfile: () => Promise<void>, animationDirection: 'forward' | 'backward', setEditingFromReview: (v: AppView | null) => void }) => {

    const handleEdit = (targetView: AppView, quizIdx?: number) => {
        setEditingFromReview('review');
        if (quizIdx !== undefined) {
            setQuizIndex(quizIdx);
        }
        changeView(targetView);
    };

    const getStrengthLabel = (s: ScentStrength | null) => {
        if (s === 'subtle') return t.strengthSubtle;
        if (s === 'moderate') return t.strengthModerate;
        if (s === 'bold') return t.strengthBold;
        return '';
    };

    const getSeasonLabel = (s: Season | null) => {
        if (!s) return '';
        return t[`season${s.charAt(0).toUpperCase() + s.slice(1)}` as keyof typeof t];
    };

    const scaleQuestions = questions.filter(q => q.type === 'scale');
    const choiceQuestions = questions.filter(q => q.type === 'multi-choice');

    return (
        <ViewContainer id="review-view" animationDirection={animationDirection}>
            <Header t={t} lang={lang} setLang={setLang} goHome={goHome} changeView={changeView} />
            <h2>{t.reviewTitle}</h2>
            <div className="review-summary-container">
                <div className="review-section">
                    <h3>{t.reviewSectionPreferences}</h3>
                    <div className="review-item">
                        <span className="review-question">{t.genderTitle}</span>
                        <span className="review-answer">{gender === 'male' ? t.genderMale : t.genderFemale}</span>
                        <button className="btn-edit" onClick={() => handleEdit('gender')}>{t.editBtn}</button>
                    </div>
                    <div className="review-item">
                        <span className="review-question">{t.customizeStrength}</span>
                        <span className="review-answer">{getStrengthLabel(strength)}</span>
                        <button className="btn-edit" onClick={() => handleEdit('strength')}>{t.editBtn}</button>
                    </div>
                    <div className="review-item">
                        <span className="review-question">{t.seasonTitle}</span>
                        <span className="review-answer">{getSeasonLabel(season)}</span>
                        <button className="btn-edit" onClick={() => handleEdit('season')}>{t.editBtn}</button>
                    </div>
                </div>

                <div className="review-section">
                    <h3>{t.reviewSectionPersonality}</h3>
                    {scaleQuestions.map(q => {
                        const question = q as ScaleQuestion;
                        const answer = answers[question.trait];
                        const originalIndex = questions.findIndex(origQ => origQ.type === 'scale' && origQ.trait === question.trait);
                        return (
                            <div className="review-item" key={question.trait}>
                                <span className="review-question">{t.traitMap[question.trait]}</span>
                                <span className="review-answer">{answer}/5</span>
                                <button className="btn-edit" onClick={() => handleEdit('quiz', originalIndex)}>{t.editBtn}</button>
                            </div>
                        );
                    })}
                </div>

                <div className="review-section">
                    <h3>{t.reviewSectionChoices}</h3>
                    {choiceQuestions.map(q => {
                        const question = q as MultiChoiceQuestion;
                        const answerKey = (answers[question.id] as string) || '';
                        const answer = answerKey ? question.options.find(opt => opt.key === answerKey)?.label : '';
                        const originalIndex = questions.findIndex(origQ => origQ.type === 'multi-choice' && origQ.id === question.id);
                        return (
                            <div className="review-item" key={question.id}>
                                <span className="review-question">{question.question}</span>
                                <span className="review-answer">{answer}</span>
                                <button className="btn-edit" onClick={() => handleEdit('quiz', originalIndex)}>{t.editBtn}</button>
                            </div>
                        );
                    })}
                </div>
            </div>
                 <div className="navigation-footer review-footer">
                    <button className="btn-icon" onClick={() => { handleBack(); }} aria-label={t.backBtn}>
                        <ChevronLeft size={24} />
                    </button>
                    <button className="btn" onClick={() => { generateScentProfile(); }}>{t.confirmBtn}</button>
                </div>
        </ViewContainer>
    );
});
ReviewScreen.displayName = 'ReviewScreen';


const LoadingScreen = React.memo(({ t, animationDirection }: { t: any, animationDirection: 'forward' | 'backward' }) => {
    const [stepIndex, setStepIndex] = useState(0);
    const [progress, setProgress] = useState(0);
    const steps = t.loadingLabSteps || [];

    useEffect(() => {
        const stepInterval = setInterval(() => {
            setStepIndex((prev) => (prev + 1) % steps.length);
        }, 800);

        const progressInterval = setInterval(() => {
            setProgress((prev) => {
                if (prev >= 98) return prev;
                return prev + Math.random() * 8;
            });
        }, 60);

        return () => {
            clearInterval(stepInterval);
            clearInterval(progressInterval);
        };
    }, [steps.length]);

    return (
        <ViewContainer id="loading-view" animationDirection={animationDirection}>
            <div className="lab-container">
                <div className="beaker-animation">
                    <div className="liquid"></div>
                    <div className="bubbles">
                        <span></span><span></span><span></span><span></span><span></span>
                    </div>
                </div>
            </div>
            
            <div className="loading-status">
                <h2>{t.loadingTitle}</h2>
                <div className="loading-progress-container">
                    <div className="loading-progress-bar" style={{ width: `${progress}%` }}></div>
                </div>
                <div className="progress-percentage">{Math.round(progress)}%</div>
                <motion.p 
                    key={stepIndex}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="loading-step-text"
                >
                    {steps[stepIndex]}
                </motion.p>
            </div>
        </ViewContainer>
    );
});
LoadingScreen.displayName = 'LoadingScreen';

const BarcodeDisplay = React.memo(({ code }: { code: string }) => {
    if (!code) return null;
    
    // Simple pseudo-barcode generator
    // We create an array of widths for bars based on the character codes
    const bars = useMemo(() => {
        const seed = code.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        const barArray = [];
        let currentSeed = seed;
        
        for (let i = 0; i < 40; i++) {
            // Pseudo-random but deterministic widths based on the code
            currentSeed = (currentSeed * 9301 + 49297) % 233280;
            const width = (currentSeed % 3) + 1; // 1 to 3px
            const visible = (currentSeed % 5) > 1; // 60% probability of being a bar
            barArray.push({ width, visible });
        }
        return barArray;
    }, [code]);

    return (
        <div className="barcode-container">
            <div className="barcode-bars">
                {bars.map((bar, i) => (
                    <div 
                        key={i} 
                        className="barcode-bar" 
                        style={{ 
                            width: `${bar.width}px`, 
                            backgroundColor: bar.visible ? 'currentColor' : 'transparent' 
                        }} 
                    />
                ))}
            </div>
            <div className="barcode-text">{code}</div>
        </div>
    );
});

const ResultsScreen = React.memo(({ t, lang, setLang, changeView, goHome, perfumeResult, setPerfumeResult, bottleSize, setBottleSize, perfumeColor, setPerfumeColor, editablePerfumeName, setEditablePerfumeName, isTranslating, setTranslationsCache, animationDirection, user, userName }: any) => {

    const [isEditingName, setIsEditingName] = useState(false);
    const [nameInputValue, setNameInputValue] = useState(editablePerfumeName);
    const nameInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isEditingName && nameInputRef.current) {
            nameInputRef.current.focus();
        }
    }, [isEditingName]);
    
    // When the underlying editablePerfumeName changes (e.g., from translation),
    // update the input field's value as well if not currently editing.
    useEffect(() => {
        if (!isEditingName) {
            setNameInputValue(editablePerfumeName);
        }
    }, [editablePerfumeName, isEditingName]);

    const [isSaving, setIsSaving] = useState(false);
    const [hasSaved, setHasSaved] = useState(false);
    const [isExporting, setIsExporting] = useState(false);
    const resultsRef = useRef<HTMLDivElement>(null);

    const handleDownloadPDF = async () => {
        if (!resultsRef.current || isExporting) return;
        setIsExporting(true);
        
        try {
            const element = resultsRef.current;
            const canvas = await html2canvas(element, {
                useCORS: true,
                scale: 2, // Higher scale for better quality
                backgroundColor: '#0a0a0b', // Match the app background
                logging: false,
                windowWidth: element.scrollWidth,
                windowHeight: element.scrollHeight
            });
            
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'px',
                format: [canvas.width / 2, canvas.height / 2]
            });
            
            pdf.addImage(imgData, 'PNG', 0, 0, canvas.width / 2, canvas.height / 2);
            pdf.save(`${editablePerfumeName.replace(/\s+/g, '_')}_Recipe.pdf`);
        } catch (error) {
            console.error("Error generating PDF:", error);
        } finally {
            setIsExporting(false);
        }
    };

    const handleSavePersona = async () => {
        if (!user || !perfumeResult || isSaving || hasSaved) return;
        setIsSaving(true);
        try {
            await addDoc(collection(db, "personas"), {
                userId: user.uid,
                userName: user.displayName,
                userPhoto: user.photoURL,
                personaName: editablePerfumeName,
                description: perfumeResult.story,
                olfactoryFamily: perfumeResult.olfactoryFamily,
                keyAccords: perfumeResult.keyAccords,
                procedure: perfumeResult.procedure,
                formulation: perfumeResult.formulation,
                concentrationType: perfumeResult.concentrationType,
                totalVolume: perfumeResult.totalVolume,
                oilConcentration: perfumeResult.oilConcentration,
                baseSolvent: perfumeResult.baseSolvent,
                maturationPeriod: perfumeResult.maturationPeriod,
                technicalNotes: perfumeResult.technicalNotes,
                safetyWarnings: perfumeResult.safetyWarnings || [],
                stabilityReport: perfumeResult.stabilityReport || "",
                safeAlternative: perfumeResult.safeAlternative || null,
                color: perfumeColor,
                bottleSize: bottleSize,
                createdAt: serverTimestamp()
            });
            setHasSaved(true);
        } catch (error) {
            console.error("Error saving persona:", error);
        } finally {
            setIsSaving(false);
        }
    };

    const handleSaveName = () => {
        if (!perfumeResult) return; // Guard clause
    
        setEditablePerfumeName(nameInputValue);
        const updatedResult = { ...perfumeResult, perfumeName: nameInputValue };
        setPerfumeResult(updatedResult);
        
        // Update the cache for the current language to persist the name change
        setTranslationsCache(prevCache => ({
            ...prevCache,
            [lang]: updatedResult
        }));
    
        setIsEditingName(false);
    };

    const handleNameInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setNameInputValue(e.target.value);
    };

    const handleNameInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleSaveName();
        } else if (e.key === 'Escape') {
            setNameInputValue(editablePerfumeName); // Reset
            setIsEditingName(false);
        }
    };

    if (!perfumeResult) {
        return <LoadingScreen t={t} animationDirection={animationDirection} />;
    }

    const price = prices[bottleSize];

    const IngredientTable = ({ title, items, icon, colorClass }: { title: string, items: any[], icon: React.ReactNode, colorClass: string }) => (
        <div className={`lab-section ${colorClass}`}>
            <div className="lab-section-header">
                <span className="section-icon">{icon}</span>
                <h4>{title}</h4>
            </div>
            <div className="lab-table">
                <div className="lab-header">
                    <span>{t.ingredient}</span>
                    <span>{t.quantity}</span>
                    <span>{t.percentage}</span>
                </div>
                {items?.map((item, idx) => (
                    <div key={idx} className="lab-row" title={item.description}>
                        <span className="ing-name">{item.ingredient}</span>
                        <span className="ing-qty">{item.ml} ml</span>
                        <span className="ing-pct">{item.percentage}</span>
                    </div>
                ))}
            </div>
        </div>
    );

    return (
        <ViewContainer id="results-view" animationDirection={animationDirection}>
            <Header t={t} lang={lang} setLang={setLang} showHome goHome={goHome} changeView={changeView} />
            {isTranslating && <div className="translation-loader"><div className="loader small"></div></div>}
            <div className="results-content" ref={resultsRef}>
                <div className="perfume-details">
                    <DiffusionSimulation t={t} lang={lang} color={perfumeColor.value} />
                    
                    <div className="bottle-size-selector-results" data-html2canvas-ignore>
                        <div className="selector-label">{t.customizeSize}</div>
                        <div className="size-options">
                            {Object.keys(prices).map(size => (
                                <button 
                                    key={size}
                                    className={`size-chip ${bottleSize === size ? 'active' : ''}`}
                                    onClick={() => setBottleSize(size as keyof typeof prices)}
                                >
                                    <span className="size-value">{size}</span>
                                    <span className="size-unit">{lang === 'ar' ? 'مل' : 'ml'}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="perfume-name-editor">
                        {isEditingName ? (
                            <div className="name-input-wrapper">
                                <input
                                    ref={nameInputRef}
                                    type="text"
                                    value={nameInputValue}
                                    onChange={handleNameInputChange}
                                    onKeyDown={handleNameInputKeyDown}
                                    onBlur={() => setIsEditingName(false)}
                                    className="perfume-name-input"
                                />
                                <button className="save-name-btn" onClick={handleSaveName} aria-label={t.saveNameBtn}>
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>
                                </button>
                            </div>
                        ) : (
                            <div className="name-display-wrapper">
                                <h1 className="perfume-title animate-fade-in">{editablePerfumeName}</h1>
                                <button className="edit-name-btn" onClick={() => setIsEditingName(true)} aria-label={t.editNameTooltip} title={t.editNameTooltip} data-html2canvas-ignore>
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>
                                </button>
                            </div>
                        )}
                        <div className="crafted-for-mention">
                            {t.craftedForLabel} <strong>{userName}</strong>
                        </div>
                    </div>

                    <div className="scent-identity-badges">
                        <div className="identity-badge">
                            <strong>{t.olfactoryFamily}</strong>
                            <span>{perfumeResult.olfactoryFamily}</span>
                        </div>
                        <div className="accords-list">
                            <strong>{t.keyAccords}</strong>
                            <div className="accords-chips">
                                {perfumeResult.keyAccords?.map(accord => (
                                    <span key={accord} className="accord-chip">{accord}</span>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="story-container">
                        <h3>{t.resultsStoryTitle}</h3>
                        <p className="story">{perfumeResult.story}</p>
                    </div>

                    <div className="laboratory-card">
                        <div className="lab-header-main">
                            <div className="lab-badge">{t.resultsCompositionTitle}</div>
                            <BarcodeDisplay code={perfumeResult.barcode} />
                        </div>

                        {perfumeResult.formulation ? (
                            <>
                                <div className="lab-meta-grid">
                                    <div className="meta-item">
                                        <strong>{t.concentration}</strong>
                                        <span>{perfumeResult.concentrationType}</span>
                                    </div>
                                    <div className="meta-item">
                                        <strong>{t.oilConcentration}</strong>
                                        <span>{perfumeResult.oilConcentration}</span>
                                    </div>
                                    <div className="meta-item">
                                        <strong>{t.volume}</strong>
                                        <span>{perfumeResult.totalVolume}</span>
                                    </div>
                                    <div className="meta-item">
                                        <strong>{t.maturationPeriod}</strong>
                                        <span>{perfumeResult.maturationPeriod}</span>
                                    </div>
                                </div>

                                <div className="lab-formulation note-pyramid-layout">
                                    <IngredientTable 
                                        title={t.notesTop} 
                                        items={perfumeResult.formulation.topNotes} 
                                        colorClass="top-notes"
                                        icon={<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>} 
                                    />
                                    <IngredientTable 
                                        title={t.notesMiddle} 
                                        items={perfumeResult.formulation.middleNotes} 
                                        colorClass="heart-notes"
                                        icon={<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>} 
                                    />
                                    <IngredientTable 
                                        title={t.notesBase} 
                                        items={perfumeResult.formulation.baseNotes} 
                                        colorClass="base-notes"
                                        icon={<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>} 
                                    />
                                    
                                    {perfumeResult.baseSolvent && (
                                        <div className="lab-section solvent">
                                            <h4>{t.solvent}</h4>
                                            <div className="lab-table">
                                                <div className="lab-row">
                                                    <span className="ing-name">{perfumeResult.baseSolvent.type}</span>
                                                    <span className="ing-qty">{perfumeResult.baseSolvent.ml} ml</span>
                                                    <span className="ing-pct">~{Math.round((perfumeResult.baseSolvent.ml / parseInt(perfumeResult.totalVolume || "100")) * 100)}%</span>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="lab-procedure-section">
                                    <h4>{t.productionProcedure}</h4>
                                    <div className="procedure-timeline">
                                        {perfumeResult.procedure?.map((step, idx) => (
                                            <div key={idx} className="procedure-step">
                                                <div className="step-number">{idx + 1}</div>
                                                <div className="step-content">
                                                    <h5>{step.step}</h5>
                                                    <p>{step.description}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {perfumeResult.technicalNotes && (
                                    <div className="lab-tech-notes">
                                        <h4>{t.technicalNotes}</h4>
                                        <p>{perfumeResult.technicalNotes}</p>
                                    </div>
                                )}

                                {/* Safety & Stability Section */}
                                <div className="safety-audit-section">
                                    <h4>{t.safetyTitle}</h4>
                                    
                                    {perfumeResult.safetyWarnings && perfumeResult.safetyWarnings.length > 0 ? (
                                        <div className="safety-warnings-list">
                                            {perfumeResult.safetyWarnings.map((warning, idx) => (
                                                <div key={idx} className={`safety-item severity-${warning.severity}`}>
                                                    <div className="safety-item-header">
                                                        <span className="hazard-label">
                                                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>
                                                            {warning.hazard}
                                                        </span>
                                                        <span className="severity-badge">
                                                            {warning.severity === 'high' ? t.severityHigh : warning.severity === 'medium' ? t.severityMedium : t.severityLow}
                                                        </span>
                                                    </div>
                                                    <p className="hazard-desc">{warning.description}</p>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="no-hazards-text">{t.noHazards}</p>
                                    )}

                                    {perfumeResult.stabilityReport && (
                                        <div className="stability-report">
                                            <h5>{t.stabilityTitle}</h5>
                                            <p>{perfumeResult.stabilityReport}</p>
                                        </div>
                                    )}

                                    {perfumeResult.environmentalProjections && (
                                        <div className="environmental-projections">
                                            <h5>{t.environmentalTitle}</h5>
                                            <div className="env-grid">
                                                <div className="env-item">
                                                    <span className="env-label">{t.envHeat}</span>
                                                    <p>{perfumeResult.environmentalProjections.heat}</p>
                                                </div>
                                                <div className="env-item">
                                                    <span className="env-label">{t.envCold}</span>
                                                    <p>{perfumeResult.environmentalProjections.cold}</p>
                                                </div>
                                                <div className="env-item">
                                                    <span className="env-label">{t.envHumidity}</span>
                                                    <p>{perfumeResult.environmentalProjections.humidity}</p>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                    
                                    {perfumeResult.safeAlternative && (perfumeResult.safeAlternative.modifications.length > 0 || perfumeResult.safeAlternative.summary) && (
                                        <div className="safe-alternative-section">
                                            <h5>{t.safetyAlternativeTitle}</h5>
                                            <p className="alternative-summary">{perfumeResult.safeAlternative.summary}</p>
                                            
                                            {perfumeResult.safeAlternative.modifications.length > 0 && (
                                                <div className="modifications-list">
                                                    {perfumeResult.safeAlternative.modifications.map((mod, idx) => (
                                                        <div key={idx} className="mod-item">
                                                            <div className="mod-grid">
                                                                <div className="mod-cell">
                                                                    <span className="mod-label">{t.safetyModificationOriginal}</span>
                                                                    <span className="mod-value original">{mod.original}</span>
                                                                </div>
                                                                <div className="mod-cell">
                                                                    <span className="mod-label">{t.safetyModificationReplacement}</span>
                                                                    <span className="mod-value replacement">{mod.replacement}</span>
                                                                </div>
                                                                <div className="mod-cell">
                                                                    <span className="mod-label">{t.safetyModificationPercentage}</span>
                                                                    <span className="mod-value">{mod.newPercentage}</span>
                                                                </div>
                                                            </div>
                                                            <p className="mod-reason"><strong>{t.safetyDescription}</strong> {mod.reason}</p>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </>
                        ) : (
                            <div className="notes-grid">
                                <div className="notes-category">
                                    <h4>{t.notesTop}</h4>
                                    <ul>{(perfumeResult as any).topNotes?.map((note: string) => <li key={note}>{note}</li>)}</ul>
                                </div>
                                <div className="notes-category">
                                    <h4>{t.notesMiddle}</h4>
                                    <ul>{(perfumeResult as any).middleNotes?.map((note: string) => <li key={note}>{note}</li>)}</ul>
                                </div>
                                <div className="notes-category">
                                    <h4>{t.notesBase}</h4>
                                    <ul>{(perfumeResult as any).baseNotes?.map((note: string) => <li key={note}>{note}</li>)}</ul>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="results-actions" data-html2canvas-ignore style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <button 
                        className="btn outline" 
                        onClick={handleDownloadPDF} 
                        disabled={isExporting}
                        style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                    >
                        {isExporting ? <div className="loader tiny"></div> : <FileText size={20} />}
                        <span>{isExporting ? t.exportingPdf : t.exportPdfBtn}</span>
                    </button>
                    <button className="btn ghost" onClick={goHome}>{t.backBtn}</button>
                </div>
            </div>
        </ViewContainer>
    );
});
ResultsScreen.displayName = 'ResultsScreen';

// Fix: Added missing screen components
const ErrorScreen = React.memo(({ t, lang, setLang, changeView, errorMessage, generateScentProfile, goHome, animationDirection }: { t: any, lang: Language, setLang: (l: Language) => void, changeView: (v: AppView, d?: 'forward' | 'backward') => void, errorMessage: string, generateScentProfile: () => void, goHome: () => void, animationDirection: 'forward' | 'backward' }) => (
    <ViewContainer id="error-view" animationDirection={animationDirection}>
        <Header t={t} lang={lang} setLang={setLang} goHome={goHome} changeView={changeView} />
        <div className="error-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
        </div>
        <h2>{t.errorTitle}</h2>
        <p>{errorMessage || t.errorDesc}</p>
        <div className="error-actions">
            <button className="btn" onClick={generateScentProfile}>{t.retryBtn}</button>
            <button className="btn-secondary" onClick={goHome}>{t.backToHomeBtn}</button>
        </div>
    </ViewContainer>
));
ErrorScreen.displayName = 'ErrorScreen';

const ConfirmationScreen = React.memo(({ t, lang, setLang, changeView, goHome, animationDirection }: { t: any, lang: Language, setLang: (l: Language) => void, changeView: (v: AppView, d?: 'forward' | 'backward') => void, goHome: () => void, animationDirection: 'forward' | 'backward' }) => (
    <ViewContainer id="confirmation-view" animationDirection={animationDirection}>
         <Header t={t} lang={lang} setLang={setLang} goHome={goHome} changeView={changeView} />
        <div className="confirmation-content">
            <div className="confirmation-icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                    <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
            </div>
            <h2>{t.confirmationTitle}</h2>
            <p>{t.confirmationDesc}</p>
            <div className="confirmation-actions">
                <button className="btn-secondary" onClick={goHome}>{t.backToHomeBtn}</button>
                <button className="btn" onClick={goHome}>{t.confirmationContinueBtn}</button>
            </div>
        </div>
    </ViewContainer>
));
ConfirmationScreen.displayName = 'ConfirmationScreen';

const CheckoutScreen = React.memo(({ t, lang, setLang, changeView, handleBack, goHome, perfumeResult, bottleSize, strength, perfumeColor, animationDirection }: { t: any, lang: Language, setLang: (l: Language) => void, changeView: (v: AppView, d?: 'forward' | 'backward') => void, handleBack: () => void, goHome: () => void, perfumeResult: PerfumeResult | null, bottleSize: keyof typeof prices, strength: ScentStrength | null, perfumeColor: { name: string, value: string, gradient: string }, animationDirection: 'forward' | 'backward' }) => {
    if (!perfumeResult) {
        // Handle case where there's no perfume to check out
        return <LoadingScreen t={t} animationDirection={animationDirection} />;
    }

    const getStrengthLabel = (s: ScentStrength | null) => {
        if (s === 'subtle') return t.strengthSubtle;
        if (s === 'moderate') return t.strengthModerate;
        if (s === 'bold') return t.strengthBold;
        return '';
    };

    const price = prices[bottleSize];

    return (
        <ViewContainer id="checkout-view" animationDirection={animationDirection}>
            <Header t={t} lang={lang} setLang={setLang} goHome={goHome} changeView={changeView} />
            <h2>{t.checkoutTitle}</h2>
            <div className="checkout-content">
                <div className="checkout-grid">
                    <div className="order-summary">
                        <h3>{t.orderSummaryTitle}</h3>
                        <dl className="summary-list">
                            <div className="summary-item">
                                <dt>{t.perfumeNameLabel}</dt>
                                <dd>{perfumeResult.perfumeName}</dd>
                            </div>
                            <div className="summary-item">
                                <dt>{t.bottleSizeLabel}</dt>
                                <dd>{bottleSize}ml</dd>
                            </div>
                            <div className="summary-item">
                                <dt>{t.scentStrengthLabel}</dt>
                                <dd>{getStrengthLabel(strength)}</dd>
                            </div>
                            <div className="summary-item">
                                <dt>{t.perfumeColorLabel}</dt>
                                <dd>{perfumeColor.name}</dd>
                            </div>
                        </dl>
                        <div className="summary-divider"></div>
                    </div>
                    <div className="payment-details">
                        <h3>{t.paymentDetailsTitle}</h3>
                        <form onSubmit={(e) => { e.preventDefault(); changeView('thankyou'); }}>
                            <div className="form-group">
                                <label htmlFor="cardNumber">{t.cardNumberLabel}</label>
                                <input type="text" id="cardNumber" placeholder="•••• •••• •••• ••••" required />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label htmlFor="expiryDate">{t.expiryDateLabel}</label>
                                    <input type="text" id="expiryDate" placeholder="MM/YY" required />
                                </div>
                                <div className="form-group">
                                    <label htmlFor="cvc">{t.cvcLabel}</label>
                                    <input type="text" id="cvc" placeholder="•••" required />
                                </div>
                            </div>
                            <button type="submit" className="btn pay-btn">{t.payBtn}</button>
                        </form>
                    </div>
                </div>
            </div>
            <div className="navigation-footer">
                <button className="btn-icon" onClick={handleBack} aria-label={t.backBtn}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5"></path><polyline points="12 19 5 12 12 5"></polyline></svg>
                </button>
            </div>
        </ViewContainer>
    );
});
CheckoutScreen.displayName = 'CheckoutScreen';

const ThankYouScreen = React.memo(({ t, lang, setLang, changeView, goHome, animationDirection }: { t: any, lang: Language, setLang: (l: Language) => void, changeView: (v: AppView, d?: 'forward' | 'backward') => void, goHome: () => void, animationDirection: 'forward' | 'backward' }) => (
    <ViewContainer id="thankyou-view" animationDirection={animationDirection}>
        <Header t={t} lang={lang} setLang={setLang} goHome={goHome} changeView={changeView} />
        <div className="thankyou-content">
            <div className="confirmation-icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                    <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
            </div>
            <h2>{t.thankYouTitle}</h2>
            <p>{t.thankYouDesc}</p>
            <button className="btn" onClick={goHome}>{t.startOverBtn}</button>
        </div>
    </ViewContainer>
));
ThankYouScreen.displayName = 'ThankYouScreen';


const root = ReactDOM.createRoot(document.getElementById('root')!);
root.render(<App />);