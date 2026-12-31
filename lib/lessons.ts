export type Lesson = {
  id: string;
  title: string;
  title_ar: string;
  thumbnail?: string;
  video?: string;
  video_en?: string;
  /** Path in the private "lesson-videos" Supabase bucket, shown only to booked students. */
  stored_video?: string;
  /** Path in the private "lesson-pdfs" Supabase bucket (lecture notes), shown only to booked students. */
  stored_pdf?: string;
  /** Free preview downloads. `notes` is the lecture handout PDF. */
  free?: { slides?: string; worksheet?: string; notes?: string };
};

export type LessonModule = { title: string; title_ar: string; lessons: Lesson[] };

const ai = "/lessons/ai-essentials";
const pd = "/lessons/prompt-design";
const py = "/lessons/python-foundations";
const ts = "/lessons/typescript-workshop";
const aa = "/lessons/ai-apps";
const vc = "/lessons/vibe-coding";

export const lessonsByCourse: Record<string, LessonModule[]> = {
  "ai-essentials": [
    {
      title: "Module 1: Getting started",
      title_ar: "الوحدة 1: البداية",
      lessons: [
        {
          id: "1.1",
          title: "What AI can and can't do for your work",
          title_ar: "ما الذي يستطيع الذكاء الاصطناعي فعله لعملك وما لا يستطيع",
          thumbnail: `${ai}/1-1.jpg`,
          video: `${ai}/1-1.mp4`,
          video_en: `${ai}/1-1-en.mp4`,
          free: {
            slides: "/free/ai-essentials/lesson-1-1-slides.pdf",
            worksheet: "/free/ai-essentials/lesson-1-1-worksheet.pdf",
          },
        },
        { id: "1.2", title: "ChatGPT vs Claude vs Gemini", title_ar: "ChatGPT أم Claude أم Gemini؟", thumbnail: `${ai}/1-2.jpg`, stored_video: "ai-essentials/1-2.mp4" },
        { id: "1.3", title: "Your first useful conversation", title_ar: "أول محادثة مفيدة لك", thumbnail: `${ai}/1-3.jpg`, stored_video: "ai-essentials/1-3.mp4" },
        { id: "1.4", title: "What never to paste into AI", title_ar: "ما لا يجب لصقه أبدًا في أدوات الذكاء الاصطناعي", thumbnail: `${ai}/1-4.jpg`, stored_video: "ai-essentials/1-4.mp4" },
      ],
    },
    {
      title: "Module 2: Writing and communication",
      title_ar: "الوحدة 2: الكتابة والتواصل",
      lessons: [
        { id: "2.1", title: "Emails in the right tone", title_ar: "كتابة الإيميلات بالنبرة المناسبة", thumbnail: `${ai}/2-1.jpg`, stored_video: "ai-essentials/2-1.mp4" },
        { id: "2.2", title: "Rewrite and edit your own text", title_ar: "أعد صياغة نصك وحرّره", thumbnail: `${ai}/2-2.jpg`, stored_video: "ai-essentials/2-2.mp4" },
        { id: "2.3", title: "Summarize long documents and meetings", title_ar: "لخّص المستندات الطويلة والاجتماعات", thumbnail: `${ai}/2-3.jpg`, stored_video: "ai-essentials/2-3.mp4" },
        { id: "2.4", title: "Translate between Arabic and English", title_ar: "الترجمة بين العربية والإنجليزية", thumbnail: `${ai}/2-4.jpg`, stored_video: "ai-essentials/2-4.mp4" },
      ],
    },
    {
      title: "Module 3: Research and thinking",
      title_ar: "الوحدة 3: البحث والتفكير",
      lessons: [
        { id: "3.1", title: "Research with sources and fact-check", title_ar: "ابحث بالمصادر وتحقّق من المعلومات", thumbnail: `${ai}/3-1.jpg`, stored_video: "ai-essentials/3-1.mp4" },
        { id: "3.2", title: "Brainstorm better ideas", title_ar: "اعصف ذهنيًا بأفكار أفضل", thumbnail: `${ai}/3-2.jpg`, stored_video: "ai-essentials/3-2.mp4" },
        { id: "3.3", title: "Decide with pros and cons", title_ar: "اتخذ قرارك بالمزايا والعيوب", thumbnail: `${ai}/3-3.jpg`, stored_video: "ai-essentials/3-3.mp4" },
        { id: "3.4", title: "Learn any new topic fast", title_ar: "تعلّم أي موضوع جديد بسرعة", thumbnail: `${ai}/3-4.jpg`, stored_video: "ai-essentials/3-4.mp4" },
      ],
    },
    {
      title: "Module 4: Documents, spreadsheets and data",
      title_ar: "الوحدة 4: المستندات والجداول والبيانات",
      lessons: [
        { id: "4.1", title: "AI inside Google Docs and Word", title_ar: "الذكاء الاصطناعي داخل Google Docs أو Word", thumbnail: `${ai}/4-1.jpg`, stored_video: "ai-essentials/4-1.mp4" },
        { id: "4.2", title: "Spreadsheet formulas with AI", title_ar: "معادلات الجداول بمساعدة الذكاء الاصطناعي", thumbnail: `${ai}/4-2.jpg`, stored_video: "ai-essentials/4-2.mp4" },
        { id: "4.3", title: "Analyze a CSV file", title_ar: "حلّل ملف CSV", thumbnail: `${ai}/4-3.jpg`, stored_video: "ai-essentials/4-3.mp4" },
        { id: "4.4", title: "From outline to presentation", title_ar: "من المخطط إلى العرض التقديمي", thumbnail: `${ai}/4-4.jpg`, stored_video: "ai-essentials/4-4.mp4" },
      ],
    },
    {
      title: "Module 5: Visuals and media",
      title_ar: "الوحدة 5: الصور والوسائط",
      lessons: [
        { id: "5.1", title: "Create images from a text prompt", title_ar: "أنشئ صورًا من وصف نصي", thumbnail: `${ai}/5-1.jpg`, stored_video: "ai-essentials/5-1.mp4" },
        { id: "5.2", title: "Edit and improve photos with AI", title_ar: "عدّل صورك وحسّنها بالذكاء الاصطناعي", thumbnail: `${ai}/5-2.jpg`, stored_video: "ai-essentials/5-2.mp4" },
        { id: "5.3", title: "Turn audio and video into text", title_ar: "حوّل الصوت والفيديو إلى نص", thumbnail: `${ai}/5-3.jpg`, stored_video: "ai-essentials/5-3.mp4" },
        { id: "5.4", title: "Use AI media safely and fairly", title_ar: "استخدم وسائط الذكاء الاصطناعي بأمان وإنصاف", thumbnail: `${ai}/5-4.jpg`, stored_video: "ai-essentials/5-4.mp4" },
      ],
    },
    {
      title: "Module 6: Automation and daily habits",
      title_ar: "الوحدة 6: الأتمتة والعادات اليومية",
      lessons: [
        { id: "6.1", title: "Build your personal prompt library", title_ar: "ابنِ مكتبة أوامرك الشخصية", thumbnail: `${ai}/6-1.jpg`, stored_video: "ai-essentials/6-1.mp4" },
        { id: "6.2", title: "Automate repetitive tasks", title_ar: "أتمتة المهام المتكررة", thumbnail: `${ai}/6-2.jpg`, stored_video: "ai-essentials/6-2.mp4" },
        { id: "6.3", title: "Set up a custom AI assistant", title_ar: "جهّز مساعد ذكاء اصطناعي مخصص", thumbnail: `${ai}/6-3.jpg`, stored_video: "ai-essentials/6-3.mp4" },
        { id: "6.4", title: "Your 30-day AI habit plan", title_ar: "خطتك لعادة الذكاء الاصطناعي في 30 يومًا", thumbnail: `${ai}/6-4.jpg`, stored_video: "ai-essentials/6-4.mp4" },
      ],
    },
  ],
  "prompt-design": [
    {
      title: "Module 1: Task framing",
      title_ar: "الوحدة 1: صياغة المهمة",
      lessons: [
        {
          id: "1.1",
          title: "What makes a prompt work",
          title_ar: "ما الذي يجعل الأمر فعّالًا",
          thumbnail: `${pd}/1-1.jpg`,
          video: `${pd}/1-1.mp4`,
          free: {
            slides: "/free/prompt-design/lesson-1-1-slides.pdf",
            worksheet: "/free/prompt-design/lesson-1-1-worksheet.pdf",
          },
        },
        { id: "1.2", title: "Define the goal and the audience", title_ar: "حدّد الهدف والجمهور", thumbnail: `${pd}/1-2.jpg`, stored_video: "prompt-design/1-2.mp4" },
        { id: "1.3", title: "Give the AI a role and constraints", title_ar: "أعطِ الذكاء الاصطناعي دورًا وقيودًا", thumbnail: `${pd}/1-3.jpg`, stored_video: "prompt-design/1-3.mp4" },
        { id: "1.4", title: "Break big tasks into steps", title_ar: "قسّم المهام الكبيرة إلى خطوات", thumbnail: `${pd}/1-4.jpg`, stored_video: "prompt-design/1-4.mp4" },
      ],
    },
    {
      title: "Module 2: Examples and context",
      title_ar: "الوحدة 2: الأمثلة والسياق",
      lessons: [
        { id: "2.1", title: "Show, don't tell: few-shot examples", title_ar: "اعرض ولا تشرح: الأمثلة القليلة", thumbnail: `${pd}/2-1.jpg`, stored_video: "prompt-design/2-1.mp4" },
        { id: "2.2", title: "Add the right context", title_ar: "أضف السياق المناسب", thumbnail: `${pd}/2-2.jpg`, stored_video: "prompt-design/2-2.mp4" },
        { id: "2.3", title: "Work with reference text safely", title_ar: "استخدم النصوص المرجعية بأمان", thumbnail: `${pd}/2-3.jpg`, stored_video: "prompt-design/2-3.mp4" },
        { id: "2.4", title: "Set tone and style with samples", title_ar: "حدّد النبرة والأسلوب بالنماذج", thumbnail: `${pd}/2-4.jpg`, stored_video: "prompt-design/2-4.mp4" },
      ],
    },
    {
      title: "Module 3: Structured outputs",
      title_ar: "الوحدة 3: المخرجات المنظّمة",
      lessons: [
        { id: "3.1", title: "Ask for tables and lists", title_ar: "اطلب جداول وقوائم", thumbnail: `${pd}/3-1.jpg`, stored_video: "prompt-design/3-1.mp4" },
        { id: "3.2", title: "Get clean JSON and CSV", title_ar: "احصل على JSON وCSV نظيفة", thumbnail: `${pd}/3-2.jpg`, stored_video: "prompt-design/3-2.mp4" },
        { id: "3.3", title: "Templates with placeholders", title_ar: "قوالب بخانات قابلة للتغيير", thumbnail: `${pd}/3-3.jpg`, stored_video: "prompt-design/3-3.mp4" },
        { id: "3.4", title: "Checklists and step-by-step formats", title_ar: "قوائم المراجعة والخطوات المتسلسلة", thumbnail: `${pd}/3-4.jpg`, stored_video: "prompt-design/3-4.mp4" },
      ],
    },
    {
      title: "Module 4: Evaluation and iteration",
      title_ar: "الوحدة 4: التقييم والتحسين",
      lessons: [
        { id: "4.1", title: "Define what a good answer looks like", title_ar: "حدّد شكل الإجابة الجيدة", thumbnail: `${pd}/4-1.jpg`, stored_video: "prompt-design/4-1.mp4" },
        { id: "4.2", title: "Test a prompt on several inputs", title_ar: "اختبر الأمر على مدخلات مختلفة", thumbnail: `${pd}/4-2.jpg`, stored_video: "prompt-design/4-2.mp4" },
        { id: "4.3", title: "Fix common prompt failures", title_ar: "أصلح الأخطاء الشائعة في الأوامر", thumbnail: `${pd}/4-3.jpg`, stored_video: "prompt-design/4-3.mp4" },
        { id: "4.4", title: "Compare versions side by side", title_ar: "قارن النسخ جنبًا إلى جنب", thumbnail: `${pd}/4-4.jpg`, stored_video: "prompt-design/4-4.mp4" },
      ],
    },
    {
      title: "Module 5: Final project",
      title_ar: "الوحدة 5: المشروع النهائي",
      lessons: [
        { id: "5.1", title: "Plan your 15-prompt library", title_ar: "خطّط لمكتبة من 15 أمرًا", thumbnail: `${pd}/5-1.jpg`, stored_video: "prompt-design/5-1.mp4" },
        { id: "5.2", title: "Write and test your prompts", title_ar: "اكتب أوامرك واختبرها", thumbnail: `${pd}/5-2.jpg`, stored_video: "prompt-design/5-2.mp4" },
        { id: "5.3", title: "Document each prompt", title_ar: "وثّق كل أمر", thumbnail: `${pd}/5-3.jpg`, stored_video: "prompt-design/5-3.mp4" },
        { id: "5.4", title: "Share and maintain your library", title_ar: "شارك مكتبتك وحافظ عليها", thumbnail: `${pd}/5-4.jpg`, stored_video: "prompt-design/5-4.mp4" },
      ],
    },
  ],
  "python-foundations": [
    {
      title: "Module 1: Variables and types",
      title_ar: "الوحدة 1: المتغيرات والأنواع",
      lessons: [
        {
          id: "1.1",
          title: "Install Python and run your first script",
          title_ar: "ثبّت بايثون وشغّل أول سكربت",
          thumbnail: `${py}/1-1.jpg`,
          video: `${py}/1-1.mp4`,
          free: {
            slides: "/free/python-foundations/lesson-1-1-slides.pdf",
            worksheet: "/free/python-foundations/lesson-1-1-worksheet.pdf",
          },
        },
        { id: "1.2", title: "Variables and naming", title_ar: "المتغيرات وتسميتها", thumbnail: `${py}/1-2.jpg`, stored_video: "python-foundations/1-2.mp4" },
        { id: "1.3", title: "Numbers, strings and booleans", title_ar: "الأرقام والنصوص والقيم المنطقية", thumbnail: `${py}/1-3.jpg`, stored_video: "python-foundations/1-3.mp4" },
        { id: "1.4", title: "Input, output and f-strings", title_ar: "الإدخال والإخراج وf-strings", thumbnail: `${py}/1-4.jpg`, stored_video: "python-foundations/1-4.mp4" },
      ],
    },
    {
      title: "Module 2: Loops and conditions",
      title_ar: "الوحدة 2: الحلقات والشروط",
      lessons: [
        { id: "2.1", title: "if, elif and else", title_ar: "الشروط if وelif وelse", thumbnail: `${py}/2-1.jpg`, stored_video: "python-foundations/2-1.mp4" },
        { id: "2.2", title: "Lists and for loops", title_ar: "القوائم وحلقة for", thumbnail: `${py}/2-2.jpg`, stored_video: "python-foundations/2-2.mp4" },
        { id: "2.3", title: "while loops and break", title_ar: "حلقة while والأمر break", thumbnail: `${py}/2-3.jpg`, stored_video: "python-foundations/2-3.mp4" },
        { id: "2.4", title: "Mini-project: a number guessing game", title_ar: "مشروع صغير: لعبة تخمين الرقم", thumbnail: `${py}/2-4.jpg`, stored_video: "python-foundations/2-4.mp4" },
      ],
    },
    {
      title: "Module 3: Functions",
      title_ar: "الوحدة 3: الدوال",
      lessons: [
        { id: "3.1", title: "Define and call functions", title_ar: "عرّف الدوال واستدعها", thumbnail: `${py}/3-1.jpg`, stored_video: "python-foundations/3-1.mp4" },
        { id: "3.2", title: "Parameters and return values", title_ar: "المعاملات والقيم المرجعة", thumbnail: `${py}/3-2.jpg`, stored_video: "python-foundations/3-2.mp4" },
        { id: "3.3", title: "Dictionaries for structured data", title_ar: "القواميس للبيانات المنظّمة", thumbnail: `${py}/3-3.jpg`, stored_video: "python-foundations/3-3.mp4" },
        { id: "3.4", title: "Organize code into modules", title_ar: "نظّم الكود في وحدات", thumbnail: `${py}/3-4.jpg`, stored_video: "python-foundations/3-4.mp4" },
      ],
    },
    {
      title: "Module 4: Working with files",
      title_ar: "الوحدة 4: التعامل مع الملفات",
      lessons: [
        { id: "4.1", title: "Read and write text files", title_ar: "اقرأ الملفات النصية واكتبها", thumbnail: `${py}/4-1.jpg`, stored_video: "python-foundations/4-1.mp4" },
        { id: "4.2", title: "Work with CSV files", title_ar: "تعامل مع ملفات CSV", thumbnail: `${py}/4-2.jpg`, stored_video: "python-foundations/4-2.mp4" },
        { id: "4.3", title: "Paths and folders with pathlib", title_ar: "المسارات والمجلدات باستخدام pathlib", thumbnail: `${py}/4-3.jpg`, stored_video: "python-foundations/4-3.mp4" },
        { id: "4.4", title: "Handle errors with try and except", title_ar: "تعامل مع الأخطاء بـ try وexcept", thumbnail: `${py}/4-4.jpg`, stored_video: "python-foundations/4-4.mp4" },
      ],
    },
    {
      title: "Module 5: Calling a public API",
      title_ar: "الوحدة 5: استخدام واجهة API عامة",
      lessons: [
        { id: "5.1", title: "What an API is", title_ar: "ما هي واجهة API", thumbnail: `${py}/5-1.jpg`, stored_video: "python-foundations/5-1.mp4" },
        { id: "5.2", title: "Make requests with the requests library", title_ar: "أرسل الطلبات بمكتبة requests", thumbnail: `${py}/5-2.jpg`, stored_video: "python-foundations/5-2.mp4" },
        { id: "5.3", title: "Read JSON responses", title_ar: "اقرأ ردود JSON", thumbnail: `${py}/5-3.jpg`, stored_video: "python-foundations/5-3.mp4" },
        { id: "5.4", title: "Mini-project: a weather report script", title_ar: "مشروع صغير: سكربت لتقرير الطقس", thumbnail: `${py}/5-4.jpg`, stored_video: "python-foundations/5-4.mp4" },
      ],
    },
    {
      title: "Module 6: Final project",
      title_ar: "الوحدة 6: المشروع النهائي",
      lessons: [
        { id: "6.1", title: "Plan the file organizer", title_ar: "خطّط لمنظّم الملفات", thumbnail: `${py}/6-1.jpg`, stored_video: "python-foundations/6-1.mp4" },
        { id: "6.2", title: "Sort files by type into folders", title_ar: "رتّب الملفات حسب نوعها في مجلدات", thumbnail: `${py}/6-2.jpg`, stored_video: "python-foundations/6-2.mp4" },
        { id: "6.3", title: "Add logging and a dry-run mode", title_ar: "أضف السجلات ووضع التجربة", thumbnail: `${py}/6-3.jpg`, stored_video: "python-foundations/6-3.mp4" },
        { id: "6.4", title: "Test and run your script", title_ar: "اختبر السكربت وشغّله", thumbnail: `${py}/6-4.jpg`, stored_video: "python-foundations/6-4.mp4" },
      ],
    },
  ],
  "typescript-workshop": [
    {
      title: "Module 1: Type narrowing",
      title_ar: "الوحدة 1: تضييق الأنواع",
      lessons: [
        {
          id: "1.1",
          title: "Set up a TypeScript project",
          title_ar: "جهّز مشروع تايب سكريبت",
          video: `${ts}/1-1.mp4`,
          free: {
            slides: "/free/typescript-workshop/lesson-1-1-slides.pdf",
            worksheet: "/free/typescript-workshop/lesson-1-1-worksheet.pdf",
          },
        },
        { id: "1.2", title: "Basic types and inference", title_ar: "الأنواع الأساسية والاستنتاج", stored_video: "typescript-workshop/1-2.mp4" },
        { id: "1.3", title: "Union types and narrowing", title_ar: "أنواع الاتحاد وتضييقها", stored_video: "typescript-workshop/1-3.mp4" },
        { id: "1.4", title: "Type guards and unknown", title_ar: "حراس الأنواع والنوع unknown", stored_video: "typescript-workshop/1-4.mp4" },
      ],
    },
    {
      title: "Module 2: Interfaces",
      title_ar: "الوحدة 2: الواجهات",
      lessons: [
        { id: "2.1", title: "Describe objects with interfaces", title_ar: "صف الكائنات بالواجهات", stored_video: "typescript-workshop/2-1.mp4" },
        { id: "2.2", title: "Optional and readonly properties", title_ar: "الخصائص الاختيارية وللقراءة فقط", stored_video: "typescript-workshop/2-2.mp4" },
        { id: "2.3", title: "Extend and combine types", title_ar: "وسّع الأنواع وادمجها", stored_video: "typescript-workshop/2-3.mp4" },
        { id: "2.4", title: "Type aliases vs interfaces", title_ar: "الأسماء المستعارة للأنواع أم الواجهات", stored_video: "typescript-workshop/2-4.mp4" },
      ],
    },
    {
      title: "Module 3: Generics",
      title_ar: "الوحدة 3: الأنواع العامة",
      lessons: [
        { id: "3.1", title: "Why generics", title_ar: "لماذا الأنواع العامة", stored_video: "typescript-workshop/3-1.mp4" },
        { id: "3.2", title: "Generic functions", title_ar: "الدوال العامة", stored_video: "typescript-workshop/3-2.mp4" },
        { id: "3.3", title: "Generic types and constraints", title_ar: "الأنواع العامة وقيودها", stored_video: "typescript-workshop/3-3.mp4" },
        { id: "3.4", title: "Built-in utility types", title_ar: "أنواع المساعدة المدمجة", stored_video: "typescript-workshop/3-4.mp4" },
      ],
    },
    {
      title: "Module 4: Typing an API client",
      title_ar: "الوحدة 4: كتابة عميل API بأنواع",
      lessons: [
        { id: "4.1", title: "Type API responses", title_ar: "حدّد أنواع ردود الـAPI", stored_video: "typescript-workshop/4-1.mp4" },
        { id: "4.2", title: "A typed fetch wrapper", title_ar: "غلاف fetch بأنواع محددة", stored_video: "typescript-workshop/4-2.mp4" },
        { id: "4.3", title: "Validate data at runtime", title_ar: "تحقّق من البيانات أثناء التشغيل", stored_video: "typescript-workshop/4-3.mp4" },
        { id: "4.4", title: "Handle errors with typed results", title_ar: "تعامل مع الأخطاء بنتائج محددة الأنواع", stored_video: "typescript-workshop/4-4.mp4" },
      ],
    },
    {
      title: "Module 5: Final project",
      title_ar: "الوحدة 5: المشروع النهائي",
      lessons: [
        { id: "5.1", title: "Plan the to-do app", title_ar: "خطّط لتطبيق المهام", stored_video: "typescript-workshop/5-1.mp4" },
        { id: "5.2", title: "Build the typed data model", title_ar: "ابنِ نموذج البيانات بأنواع", stored_video: "typescript-workshop/5-2.mp4" },
        { id: "5.3", title: "Connect the UI with DOM types", title_ar: "اربط الواجهة بأنواع DOM", stored_video: "typescript-workshop/5-3.mp4" },
        { id: "5.4", title: "Save data and ship the app", title_ar: "احفظ البيانات وانشر التطبيق", stored_video: "typescript-workshop/5-4.mp4" },
      ],
    },
  ],
  "ai-apps": [
    {
      title: "Module 1: Getting started with AI APIs",
      title_ar: "الوحدة 1: البداية مع واجهات الذكاء الاصطناعي",
      lessons: [
        { id: "1.1", title: "What an AI API is (vs the chat app)", title_ar: "ما هو AI API وما الفرق بينه وبين تطبيق المحادثة", thumbnail: `${aa}/1-1.jpg`,
          video: `${aa}/1-1.mp4`,
          free: {
            slides: "/free/ai-apps/lesson-1-1-slides.pdf",
            worksheet: "/free/ai-apps/lesson-1-1-worksheet.pdf",
          },
        },
        { id: "1.2", title: "API keys and keeping secrets safe", title_ar: "مفاتيح الـAPI وحماية الأسرار", thumbnail: `${aa}/1-2.jpg`, stored_video: "ai-apps/1-2.mp4" },
        { id: "1.3", title: "Your first API call in Python and TypeScript", title_ar: "أول طلب API ببايثون وتايب سكريبت", thumbnail: `${aa}/1-3.jpg`, stored_video: "ai-apps/1-3.mp4" },
        { id: "1.4", title: "Tokens, models and what each call costs", title_ar: "التوكنز والموديلات وتكلفة كل طلب", thumbnail: `${aa}/1-4.jpg`, stored_video: "ai-apps/1-4.mp4" },
      ],
    },
    {
      title: "Module 2: Conversations in code",
      title_ar: "الوحدة 2: المحادثة في الكود",
      lessons: [
        { id: "2.1", title: "System prompts and message roles", title_ar: "الـSystem prompt وأدوار الرسائل", thumbnail: `${aa}/2-1.jpg`, stored_video: "ai-apps/2-1.mp4" },
        { id: "2.2", title: "Multi-turn chat and conversation history", title_ar: "محادثة متعددة الأدوار وحفظ السجل", thumbnail: `${aa}/2-2.jpg`, stored_video: "ai-apps/2-2.mp4" },
        { id: "2.3", title: "Stream responses as they're written", title_ar: "اعرض الرد أثناء كتابته (Streaming)", thumbnail: `${aa}/2-3.jpg`, stored_video: "ai-apps/2-3.mp4" },
        { id: "2.4", title: "Handle errors, rate limits and retries", title_ar: "التعامل مع الأخطاء وحدود الاستخدام وإعادة المحاولة", thumbnail: `${aa}/2-4.jpg`, stored_video: "ai-apps/2-4.mp4" },
      ],
    },
    {
      title: "Module 3: Structured outputs and tools",
      title_ar: "الوحدة 3: بيانات منظمة وأدوات",
      lessons: [
        { id: "3.1", title: "Get reliable JSON with structured outputs", title_ar: "مخرجات JSON مضمونة", thumbnail: `${aa}/3-1.jpg`, stored_video: "ai-apps/3-1.mp4" },
        { id: "3.2", title: "Tool use: let the model call your functions", title_ar: "دع النموذج يستدعي دوالك (Tool use)", thumbnail: `${aa}/3-2.jpg`, stored_video: "ai-apps/3-2.mp4" },
        { id: "3.3", title: "Build a multi-tool assistant", title_ar: "ابنِ مساعدًا بأكثر من أداة", thumbnail: `${aa}/3-3.jpg`, stored_video: "ai-apps/3-3.mp4" },
        { id: "3.4", title: "Work with images and PDFs", title_ar: "التعامل مع الصور وملفات PDF", thumbnail: `${aa}/3-4.jpg`, stored_video: "ai-apps/3-4.mp4" },
      ],
    },
    {
      title: "Module 4: Apps on your own data",
      title_ar: "الوحدة 4: تطبيقات على بياناتك",
      lessons: [
        { id: "4.1", title: "Embeddings and semantic search", title_ar: "الـEmbeddings والبحث بالمعنى", thumbnail: `${aa}/4-1.jpg`, stored_video: "ai-apps/4-1.mp4" },
        { id: "4.2", title: "Build a chat-with-your-documents app (RAG)", title_ar: "ابنِ تطبيق \"اسأل مستنداتك\" (RAG)", thumbnail: `${aa}/4-2.jpg`, stored_video: "ai-apps/4-2.mp4" },
        { id: "4.3", title: "Ground answers with citations", title_ar: "إجابات موثقة بالمصادر", thumbnail: `${aa}/4-3.jpg`, stored_video: "ai-apps/4-3.mp4" },
        { id: "4.4", title: "Test and evaluate answer quality", title_ar: "اختبر جودة الإجابات وقيّمها", thumbnail: `${aa}/4-4.jpg`, stored_video: "ai-apps/4-4.mp4" },
      ],
    },
    {
      title: "Module 5: Agents and production",
      title_ar: "الوحدة 5: الوكلاء والإنتاج",
      lessons: [
        { id: "5.1", title: "From workflow to agent: the agent loop", title_ar: "من سير العمل للوكيل: حلقة الوكيل", thumbnail: `${aa}/5-1.jpg`, stored_video: "ai-apps/5-1.mp4" },
        { id: "5.2", title: "Connect tools with MCP", title_ar: "اربط الأدوات عبر MCP", thumbnail: `${aa}/5-2.jpg`, stored_video: "ai-apps/5-2.mp4" },
        { id: "5.3", title: "Guardrails: safety, approvals and prompt injection", title_ar: "الحماية: الأمان والموافقات وحقن الأوامر", thumbnail: `${aa}/5-3.jpg`, stored_video: "ai-apps/5-3.mp4" },
        { id: "5.4", title: "Cost and speed: caching, batching, model choice", title_ar: "التكلفة والسرعة: الكاش والدفعات واختيار الموديل", thumbnail: `${aa}/5-4.jpg`, stored_video: "ai-apps/5-4.mp4" },
      ],
    },
    {
      title: "Module 6: Final project: ship an AI app",
      title_ar: "الوحدة 6: المشروع النهائي: انشر تطبيق ذكاء اصطناعي",
      lessons: [
        { id: "6.1", title: "Plan the app and its prompts", title_ar: "خطّط للتطبيق وأوامره", thumbnail: `${aa}/6-1.jpg`, stored_video: "ai-apps/6-1.mp4" },
        { id: "6.2", title: "A secure API route in Next.js", title_ar: "مسار API آمن في Next.js", thumbnail: `${aa}/6-2.jpg`, stored_video: "ai-apps/6-2.mp4" },
        { id: "6.3", title: "A chat UI with streaming", title_ar: "واجهة محادثة بالـStreaming", thumbnail: `${aa}/6-3.jpg`, stored_video: "ai-apps/6-3.mp4" },
        { id: "6.4", title: "Deploy, monitor and keep it current", title_ar: "انشر التطبيق وراقبه وحدّثه", thumbnail: `${aa}/6-4.jpg`, stored_video: "ai-apps/6-4.mp4" },
      ],
    },
  ],
  "vibe-coding": [
    {
      title: "Module 1: Getting started",
      title_ar: "الوحدة 1: البداية",
      lessons: [
        {
          id: "1.1",
          title: "What vibe coding is (and what it isn't)",
          title_ar: "ما هو الفايب كودينج وما ليس هو",
          video: `${vc}/1-1.mp4`,
          free: { notes: "/free/vibe-coding/lecture-1-1.pdf" },
        },
        { id: "1.2", title: "The tools: app builders, AI editors and coding agents", title_ar: "الأدوات: منشئو التطبيقات والمحررات والوكلاء", stored_video: "vibe-coding/1-2.mp4", stored_pdf: "vibe-coding/1-2.pdf" },
        { id: "1.3", title: "Set up your workspace", title_ar: "جهّز مساحة عملك", stored_video: "vibe-coding/1-3.mp4", stored_pdf: "vibe-coding/1-3.pdf" },
        { id: "1.4", title: "Your first app in 15 minutes", title_ar: "أول تطبيق لك في 15 دقيقة", stored_video: "vibe-coding/1-4.mp4", stored_pdf: "vibe-coding/1-4.pdf" },
      ],
    },
    {
      title: "Module 2: Talking to the AI like a product owner",
      title_ar: "الوحدة 2: تحدّث مع الذكاء الاصطناعي كصاحب منتج",
      lessons: [
        { id: "2.1", title: "Write a one-page app brief", title_ar: "اكتب وصف تطبيق في صفحة واحدة", stored_video: "vibe-coding/2-1.mp4", stored_pdf: "vibe-coding/2-1.pdf" },
        { id: "2.2", title: "Prompts that build: screens, features and data", title_ar: "أوامر تبني: الشاشات والمزايا والبيانات", stored_video: "vibe-coding/2-2.mp4", stored_pdf: "vibe-coding/2-2.pdf" },
        { id: "2.3", title: "Iterate in small steps", title_ar: "طوّر بخطوات صغيرة", stored_video: "vibe-coding/2-3.mp4", stored_pdf: "vibe-coding/2-3.pdf" },
        { id: "2.4", title: "Read what the AI changed", title_ar: "اقرأ ما غيّره الذكاء الاصطناعي", stored_video: "vibe-coding/2-4.mp4", stored_pdf: "vibe-coding/2-4.pdf" },
      ],
    },
    {
      title: "Module 3: Building a real app",
      title_ar: "الوحدة 3: بناء تطبيق حقيقي",
      lessons: [
        { id: "3.1", title: "Plan screens and the user flow", title_ar: "خطّط للشاشات ورحلة المستخدم", stored_video: "vibe-coding/3-1.mp4", stored_pdf: "vibe-coding/3-1.pdf" },
        { id: "3.2", title: "Design by prompt: colors, fonts and layout", title_ar: "التصميم بالأوامر: الألوان والخطوط والتخطيط", stored_video: "vibe-coding/3-2.mp4", stored_pdf: "vibe-coding/3-2.pdf" },
        { id: "3.3", title: "Add a database with Supabase", title_ar: "أضف قاعدة بيانات بـ Supabase", stored_video: "vibe-coding/3-3.mp4", stored_pdf: "vibe-coding/3-3.pdf" },
        { id: "3.4", title: "Logins and user accounts", title_ar: "تسجيل الدخول وحسابات المستخدمين", stored_video: "vibe-coding/3-4.mp4", stored_pdf: "vibe-coding/3-4.pdf" },
      ],
    },
    {
      title: "Module 4: When things break",
      title_ar: "الوحدة 4: عندما يتعطل التطبيق",
      lessons: [
        { id: "4.1", title: "Read errors and give the AI the right context", title_ar: "اقرأ الأخطاء وأعطِ الذكاء الاصطناعي السياق الصحيح", stored_video: "vibe-coding/4-1.mp4", stored_pdf: "vibe-coding/4-1.pdf" },
        { id: "4.2", title: "Escape debugging loops", title_ar: "اخرج من دوامة الإصلاح", stored_video: "vibe-coding/4-2.mp4", stored_pdf: "vibe-coding/4-2.pdf" },
        { id: "4.3", title: "Git as your undo button", title_ar: "Git زر التراجع الخاص بك", stored_video: "vibe-coding/4-3.mp4", stored_pdf: "vibe-coding/4-3.pdf" },
        { id: "4.4", title: "Test your app like a real user", title_ar: "اختبر تطبيقك كمستخدم حقيقي", stored_video: "vibe-coding/4-4.mp4", stored_pdf: "vibe-coding/4-4.pdf" },
      ],
    },
    {
      title: "Module 5: Safe and ready for real users",
      title_ar: "الوحدة 5: آمن وجاهز للمستخدمين",
      lessons: [
        { id: "5.1", title: "Secrets, API keys and environment variables", title_ar: "الأسرار ومفاتيح API ومتغيرات البيئة", stored_video: "vibe-coding/5-1.mp4", stored_pdf: "vibe-coding/5-1.pdf" },
        { id: "5.2", title: "Security basics the AI forgets", title_ar: "أساسيات الأمان التي ينساها الذكاء الاصطناعي", stored_video: "vibe-coding/5-2.mp4", stored_pdf: "vibe-coding/5-2.pdf" },
        { id: "5.3", title: "Speed, mobile and SEO", title_ar: "السرعة والموبايل والـ SEO", stored_video: "vibe-coding/5-3.mp4", stored_pdf: "vibe-coding/5-3.pdf" },
        { id: "5.4", title: "Costs and limits of AI tools", title_ar: "تكلفة أدوات الذكاء الاصطناعي وحدودها", stored_video: "vibe-coding/5-4.mp4", stored_pdf: "vibe-coding/5-4.pdf" },
      ],
    },
    {
      title: "Module 6: Final project: ship it",
      title_ar: "الوحدة 6: المشروع النهائي: انشره",
      lessons: [
        { id: "6.1", title: "Plan your final project", title_ar: "خطّط لمشروعك النهائي", stored_video: "vibe-coding/6-1.mp4", stored_pdf: "vibe-coding/6-1.pdf" },
        { id: "6.2", title: "Build the core features", title_ar: "ابنِ المزايا الأساسية", stored_video: "vibe-coding/6-2.mp4", stored_pdf: "vibe-coding/6-2.pdf" },
        { id: "6.3", title: "Deploy to a live domain", title_ar: "انشره على دومين حقيقي", stored_video: "vibe-coding/6-3.mp4", stored_pdf: "vibe-coding/6-3.pdf" },
        { id: "6.4", title: "Launch checklist and what to learn next", title_ar: "قائمة الإطلاق وماذا تتعلم بعد ذلك", stored_video: "vibe-coding/6-4.mp4", stored_pdf: "vibe-coding/6-4.pdf" },
      ],
    },
  ],
};
