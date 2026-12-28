// What a ticket from the idea machine says once the visitor names their kind of work. Anything a kind leaves out
// stays as the general ticket has it. The kinds are the ones «جرّبها باسمك» plays.

export const businessKinds = ["clinic", "lab", "centre", "company"] as const;
export type BusinessKind = (typeof businessKinds)[number];

export type TicketText = { title: string; problem: string; features: string[]; nextStep: string };
type Fitted = Partial<TicketText> & Pick<TicketText, "problem" | "nextStep">;

export const kindCopy = {
  en: {
    prompt: "What kind of work do you do?",
    line: "Kind of work",
    names: { clinic: "Clinic", lab: "Lab", centre: "Medical centre", company: "Company", other: "Something else" },
  },
  ar: {
    prompt: "شغلك في إيه؟",
    line: "نوع النشاط",
    names: { clinic: "عيادة", lab: "معمل", centre: "مركز طبي", company: "شركة", other: "حاجة تانية" },
  },
};

export const fittedIdeas: Record<string, Record<BusinessKind, { en: Fitted; ar: Fitted }>> = {
  "good-work": {
    clinic: {
      en: { features: ["Doctor and service pages", "Facts patients can check", "One clear path to booking"], problem: "Your clinic does careful work, but a new patient has to piece it together from old posts and comments.", nextStep: "Pick the three things patients ask before booking and put their answers one tap from the booking button." },
      ar: { features: ["صفحات للطبيب والخدمات", "معلومات يمكن للمريض التحقّق منها", "مسار واضح للحجز"], problem: "تقدّم عيادتك عملًا دقيقًا، لكن المريض الجديد يجمع صورتها من منشورات قديمة وتعليقات متفرقة.", nextStep: "اختر ثلاثة أسئلة يطرحها المرضى قبل الحجز، واجعل إجاباتها على بُعد لمسة من زر الحجز." },
    },
    lab: {
      en: { features: ["Test pages with preparation steps", "Accreditations with their sources", "One clear path to booking"], problem: "Your lab’s tests and standards are spread across leaflets and posts, so doctors and patients cannot judge them quickly.", nextStep: "List your most requested tests and give each one a page with preparation and turnaround time." },
      ar: { features: ["صفحة لكل تحليل مع خطوات التحضير", "الاعتمادات مع ذكر مصادرها", "مسار واضح للحجز"], problem: "تحاليل معملك ومعايير جودته موزّعة على أوراق ومنشورات، فيصعب على الأطباء والمرضى تقييمه بسرعة.", nextStep: "اكتب أكثر التحاليل طلبًا، وخصّص لكل تحليل صفحة تذكر التحضير وموعد النتيجة." },
    },
    centre: {
      en: { features: ["A page for every department", "Figures with source notes", "One clear path to booking"], problem: "Your centre runs several departments, but visitors only hear about the one that brought them.", nextStep: "Choose three departments and show for each what it treats, who works there, and how to book." },
      ar: { features: ["صفحة لكل قسم", "أرقام مع ذكر المصادر", "مسار واضح للحجز"], problem: "في مركزك أقسام عديدة، لكن الزائر لا يعرف منها غالبًا إلا القسم الذي جاء من أجله.", nextStep: "اختر ثلاثة أقسام، واذكر لكل منها ما يعالجه ومن يعمل فيه وكيف يُحجز." },
    },
    company: {
      en: { features: ["Project pages", "Results with source notes", "One clear path to contact"], problem: "Your company has finished good projects, but a prospective client cannot find proof of them in one place.", nextStep: "Collect three results you can show and map the shortest path from the home page to an inquiry." },
      ar: { features: ["صفحات للمشاريع المنفّذة", "نتائج مع ذكر المصادر", "مسار واضح للتواصل"], problem: "نفّذت شركتك أعمالًا جيدة، لكن العميل المحتمل لا يجد دليلًا عليها في مكان واحد.", nextStep: "اجمع ثلاث نتائج يمكنك عرضها، وحدّد أقصر مسار من الصفحة الرئيسية إلى طلب التواصل." },
    },
  },
  "first-visit": {
    clinic: {
      en: { problem: "New patients do not know what to bring, how long they will wait, or what the visit includes.", nextStep: "Write down the five questions your reception answers most, then test the page with a first-time patient." },
      ar: { problem: "لا يعرف المريض الجديد ما عليه إحضاره، ولا مدة انتظاره، ولا ما يشمله الكشف.", nextStep: "دوّن أكثر خمسة أسئلة يجيب عنها الاستقبال، ثم اختبر الصفحة مع مريض يزور العيادة لأول مرة." },
    },
    lab: {
      en: { problem: "People arrive without fasting or without the doctor’s request, and have to come back another day.", nextStep: "Start with the five tests that need preparation and send the instructions when the booking is made." },
      ar: { problem: "يصل بعض الناس دون صيام أو دون طلب الطبيب، فيضطرون إلى العودة في يوم آخر.", nextStep: "ابدأ بخمسة تحاليل تحتاج إلى تحضير، وأرسل تعليماتها فور تأكيد الحجز." },
    },
    centre: {
      en: { problem: "Visitors do not know which department or floor to go to, or which papers to bring.", nextStep: "Follow one first visit from the door to the doctor and write down every question asked on the way." },
      ar: { problem: "لا يعرف الزائر أيّ قسم أو طابق يقصد، ولا الأوراق التي يحتاج إليها.", nextStep: "تتبّع زيارة أولى من الباب حتى الطبيب، ودوّن كل سؤال يُطرح في الطريق." },
    },
    company: {
      en: { problem: "A new client or visitor does not know whom to ask for, what to prepare, or what happens in the first meeting.", nextStep: "Write down what you repeat before every first meeting and turn it into one page." },
      ar: { problem: "لا يعرف العميل الجديد بمن يتصل، ولا ما عليه تجهيزه، ولا ما يحدث في أول اجتماع.", nextStep: "دوّن ما تكرّره قبل كل اجتماع أول، واجمعه في صفحة واحدة." },
    },
  },
  "slot-studio": {
    clinic: {
      en: { problem: "Appointments live in a notebook and in chats, so a cancellation leaves an empty slot nobody sees.", nextStep: "Write down every way one appointment can change and prototype the three most common." },
      ar: { problem: "المواعيد موزّعة بين دفتر ومحادثات، فيترك الإلغاء موعدًا فارغًا لا ينتبه إليه أحد.", nextStep: "دوّن كل التغييرات الممكنة لموعد واحد، ثم صمّم نموذجًا للثلاثة الأكثر تكرارًا." },
    },
    lab: {
      en: { problem: "Walk-ins and home visits are booked by phone, so the morning is crowded and collectors’ rounds overlap.", nextStep: "Draw one day of bookings, branch and home visits together, and mark where they collide." },
      ar: { problem: "تُحجز زيارات الفرع والمنزل بالهاتف، فيزدحم الصباح وتتداخل جولات سحب العينات.", nextStep: "ارسم حجوزات يوم واحد في الفرع والمنزل، وحدّد مواضع التعارض." },
    },
    centre: {
      en: { problem: "Each department keeps its own schedule, so reception cannot tell a caller what is free.", nextStep: "Put the schedules of two departments on one screen and try booking from it for a week." },
      ar: { problem: "لكل قسم جدوله الخاص، فلا يستطيع الاستقبال إخبار المتصل بالمواعيد المتاحة.", nextStep: "اجمع جدولَي قسمين في شاشة واحدة، وجرّب الحجز منها أسبوعًا." },
    },
    company: {
      en: { problem: "Meetings and site visits are arranged across chats, and two people end up promised the same hour.", nextStep: "Write down every way one appointment can change and prototype the three most common." },
      ar: { problem: "تُرتّب الاجتماعات والزيارات عبر المحادثات، فيُحجز الوقت نفسه لشخصين.", nextStep: "دوّن كل التغييرات الممكنة لموعد واحد، ثم صمّم نموذجًا للثلاثة الأكثر تكرارًا." },
    },
  },
  "field-desk": {
    clinic: {
      en: { problem: "Notes from reception, the nurse, and home follow-ups arrive in different forms and have to be copied again.", nextStep: "Gather the papers used in one day and build the first form around what the doctor actually reads." },
      ar: { problem: "تصل ملاحظات الاستقبال والتمريض ومتابعة المرضى بصيغ مختلفة، فتُنقل من جديد.", nextStep: "اجمع أوراق يوم واحد، وصمّم النموذج الأول حول ما يقرؤه الطبيب فعلًا." },
    },
    lab: {
      en: { problem: "Collectors report samples by message and paper, so it is hard to know what has arrived and what is still on the way.", nextStep: "Follow one sample from collection to the bench and note each time it is written down." },
      ar: { problem: "يبلّغ مندوبو السحب عن العينات بالرسائل والورق، فيصعب معرفة ما وصل وما لا يزال في الطريق.", nextStep: "تتبّع عينة من السحب حتى التحليل، ودوّن كل مرة تُسجَّل فيها." },
    },
    centre: {
      en: { problem: "Every department sends its daily report in its own shape, and someone spends the evening merging them.", nextStep: "Collect today’s reports and keep only the fields management actually acts on." },
      ar: { problem: "يرسل كل قسم تقريره اليومي بشكل مختلف، فيقضي أحدهم مساءه في تجميعها.", nextStep: "اجمع تقارير اليوم، وأبقِ الحقول التي تبني الإدارة عليها قرارًا فقط." },
    },
    company: {
      en: { problem: "Teams outside the office report in different forms, and more time goes into merging them than acting on them.", nextStep: "Gather a handful of reports and build the first form around what reviewers actually use." },
      ar: { problem: "ترسل الفرق الميدانية تقاريرها بصيغ مختلفة، فيضيع في توحيدها وقت أطول من العمل بها.", nextStep: "اجمع عددًا من التقارير الحالية، وصمّم النموذج الأول حول ما يحتاجه المراجعون فعلًا." },
    },
  },
  "small-batch": {
    clinic: {
      en: { title: "Session Packages", problem: "Session packages are sold over messages, and nobody is sure how many sessions each patient has left.", nextStep: "Take one package and write down how it is paid for, used, and expires." },
      ar: { title: "متجر باقات الجلسات", features: ["عرض صغير للباقات", "عدد الجلسات المتبقية لكل مريض", "دفع عبر منصة مستضافة مع تأكيد"], problem: "تُباع باقات الجلسات عبر الرسائل، ولا أحد يعرف بدقة كم جلسة بقيت لكل مريض.", nextStep: "اختر باقة واحدة، ووثّق كيف تُدفع وتُستخدم وتنتهي صلاحيتها." },
    },
    lab: {
      en: { title: "Check-up Packages", problem: "Check-up offers are announced as pictures and booked in private messages, so prices and places get confused.", nextStep: "Pick one package and document how it is booked, paid for, and released if payment does not arrive." },
      ar: { title: "متجر باقات الفحص", features: ["عرض صغير للباقات", "الأماكن المتاحة لحظيًا", "دفع عبر منصة مستضافة مع تأكيد"], problem: "تُعلن عروض الفحص في صور وتُحجز برسائل خاصة، فتختلط الأسعار والأماكن.", nextStep: "اختر باقة واحدة، ووثّق كيف تُحجز وتُدفع وتُلغى إذا لم يصل المبلغ." },
    },
    centre: {
      en: { title: "Programme Desk", problem: "Limited programmes and open days fill up over phone calls, and extra people are accepted by mistake.", nextStep: "Choose one programme with limited places and document how a place is held and released." },
      ar: { title: "حجز البرامج المحدودة", features: ["عرض صغير للبرامج", "الأماكن المتاحة لحظيًا", "دفع عبر منصة مستضافة مع تأكيد"], problem: "تمتلئ البرامج والأيام المفتوحة عبر المكالمات، فيُقبل عدد أكبر من الأماكن بالخطأ.", nextStep: "اختر برنامجًا محدود الأماكن، ووثّق كيف يُحجز المكان ومتى يعود متاحًا." },
    },
    company: {
      en: { problem: "You sell limited quantities through messages and lose track of what is left halfway through.", nextStep: "Pick one product line and document how stock is reserved, sold, and released." },
      ar: { problem: "تبيع شركتك كميات محدودة عبر الرسائل، ويصعب معرفة المتبقّي أثناء البيع.", nextStep: "اختر مجموعة منتجات واحدة، ووثّق كيف تُحجز القطع وتُباع وتعود إلى المخزون." },
    },
  },
  "bundle-counter": {
    clinic: {
      en: { title: "Service Builder", features: ["Step-by-step choice", "Rules for what goes together", "Price shown while choosing"], problem: "Patients cannot tell which services go together, and call to ask before booking.", nextStep: "List the three most common combinations and sketch how a patient picks one." },
      ar: { title: "منسّق باقات الخدمات", features: ["اختيار الخدمات خطوة بخطوة", "قواعد لما يُحجز معًا", "السعر ظاهر أثناء الاختيار"], problem: "لا يعرف المريض أيّ الخدمات تُحجز معًا، فيتصل ليسأل قبل الحجز.", nextStep: "اكتب أكثر ثلاث تركيبات طلبًا، وارسم كيف يختار المريض إحداها." },
    },
    lab: {
      en: { title: "Test Builder", features: ["Step-by-step test choice", "Preparation rules combined", "Price shown while choosing"], problem: "People ordering several tests do not know the total price or whether the preparation conflicts.", nextStep: "List the most common test groups and write one set of preparation steps for each." },
      ar: { title: "منسّق التحاليل", features: ["اختيار التحاليل خطوة بخطوة", "دمج تعليمات التحضير", "السعر ظاهر أثناء الاختيار"], problem: "من يطلب عدة تحاليل لا يعرف إجمالي السعر، ولا إن كانت تعليمات تحضيرها متعارضة.", nextStep: "اكتب أكثر مجموعات التحاليل طلبًا، ووحّد تعليمات التحضير لكل مجموعة." },
    },
    centre: {
      en: { title: "Visit Planner", features: ["Step-by-step choice", "Rules for what fits one visit", "Price shown while choosing"], problem: "A visitor who needs several departments books each one by a separate call.", nextStep: "List the services most often needed together and sketch booking them in one visit." },
      ar: { title: "منظّم الزيارة المجمّعة", features: ["اختيار الخدمات خطوة بخطوة", "قواعد لما يناسب زيارة واحدة", "السعر ظاهر أثناء الاختيار"], problem: "من يحتاج إلى أكثر من قسم يحجز كلًّا منها بمكالمة منفصلة.", nextStep: "اكتب الخدمات التي تُطلب معًا غالبًا، وارسم حجزها في زيارة واحدة." },
    },
    company: {
      en: { problem: "Clients struggle to put together what they need and ask your sales team before ordering.", nextStep: "List the most common orders and sketch how a client builds one alone." },
      ar: { problem: "يجد العملاء صعوبة في تكوين طلبهم، فيسألون فريق المبيعات قبل كل طلب.", nextStep: "حدّد الطلبات الأكثر تكرارًا، وارسم كيف يكوّن العميل أحدها بنفسه." },
    },
  },
  "handoff-rail": {
    clinic: {
      en: { problem: "A patient’s follow-up request passes from reception to the doctor and quietly stops.", nextStep: "Trace one recent request from message to answer and find exactly where it waited." },
      ar: { problem: "ينتقل طلب متابعة المريض من الاستقبال إلى الطبيب، ثم يتوقف دون أن ينتبه أحد.", nextStep: "تتبّع طلبًا حديثًا من الرسالة حتى الرد، وحدّد بالضبط أين انتظر." },
    },
    lab: {
      en: { problem: "A ready result waits for review or delivery, and the patient calls again and again to ask.", nextStep: "Time one result from sample to delivery and mark every place it waited." },
      ar: { problem: "تنتظر النتيجة الجاهزة المراجعة أو التسليم، فيتصل المريض مرارًا ليسأل عنها.", nextStep: "احسب رحلة نتيجة واحدة من العينة حتى التسليم، وحدّد كل موضع انتظرت فيه." },
    },
    centre: {
      en: { problem: "A patient moving between departments is followed by nobody, and each asks the same questions again.", nextStep: "Follow one referral between two departments and name who owns it at each step." },
      ar: { problem: "ينتقل المريض بين الأقسام دون متابعة واضحة، فيُسأل الأسئلة نفسها من جديد.", nextStep: "تتبّع تحويلًا واحدًا بين قسمين، وحدّد المسؤول عنه في كل خطوة." },
    },
    company: {
      en: { problem: "A client’s request goes quiet between sales and delivery, and people chase it across chats.", nextStep: "Trace one recent order through every handoff and identify where it stalled." },
      ar: { problem: "يضيع طلب العميل بين المبيعات والتنفيذ، فيبحث الفريق عن حالته في المحادثات.", nextStep: "تتبّع طلبًا حديثًا عبر كل مراحل التسليم، وحدّد أين توقّف." },
    },
  },
  "intake-sorter": {
    clinic: {
      en: { problem: "Messages mix bookings, questions, and urgent cases, and reception reads them all to sort them.", nextStep: "Write the rule for what must reach a person at once, then sort the rest." },
      ar: { problem: "تختلط رسائل الحجز بالأسئلة والحالات العاجلة، فيقرأها الاستقبال كلها ليفرزها.", nextStep: "اكتب قاعدة لما يجب أن يصل إلى موظف فورًا، ثم افرز الباقي." },
    },
    lab: {
      en: { problem: "Doctors’ requests arrive as photos and are typed in by hand, with details missing.", nextStep: "Choose the fields a request cannot be accepted without and check them on arrival." },
      ar: { problem: "تصل طلبات الأطباء صورًا وتُكتب يدويًا، وكثيرًا ما تنقصها بيانات.", nextStep: "حدّد البيانات التي لا يُقبل الطلب دونها، وتحقّق منها عند وصوله." },
    },
    centre: {
      en: { problem: "All inquiries reach one number, and staff forward each to a department by hand.", nextStep: "Choose one common routing decision and write when it must go to a person." },
      ar: { problem: "تصل كل الاستفسارات إلى رقم واحد، ويحوّلها الموظفون إلى الأقسام يدويًا.", nextStep: "اختر قرار توجيه متكرّرًا، وحدّد متى يحتاج إلى مراجعة بشرية." },
    },
    company: {
      en: { problem: "Staff read every incoming request to find the ones that need a price or a reply.", nextStep: "Choose one repetitive routing decision and write when it must go to a person." },
      ar: { problem: "يقرأ الموظفون كل طلب وارد ليعرفوا أيّها يحتاج إلى عرض سعر أو رد.", nextStep: "اختر قرارًا متكرّرًا في توجيه الطلبات، وحدّد الحالات التي تستدعي مراجعة بشرية." },
    },
  },
  "source-desk": {
    clinic: {
      en: { problem: "Reception asks the doctor about prices, preparation, and policies many times a day.", nextStep: "Collect twenty real questions with the doctor’s approved answers before connecting a model." },
      ar: { problem: "يسأل الاستقبال الطبيبَ عن الأسعار والتحضير والتعليمات مرات عديدة كل يوم.", nextStep: "اجمع عشرين سؤالًا حقيقيًا بإجابات يعتمدها الطبيب قبل ربط الأداة بالنموذج." },
    },
    lab: {
      en: { problem: "Staff search papers for preparation rules and sample conditions while a patient waits.", nextStep: "Build a 20-question benchmark from your approved procedures before connecting a model." },
      ar: { problem: "يبحث الموظف في الأوراق عن شروط التحضير وحفظ العينات بينما المريض منتظر.", nextStep: "أعِدّ عشرين سؤالًا بإجابات من إجراءاتك المعتمدة قبل ربط الأداة بالنموذج." },
    },
    centre: {
      en: { problem: "Policies differ between departments and live in scattered files, so answers differ too.", nextStep: "Take one department’s approved policies and test twenty questions against them." },
      ar: { problem: "تختلف التعليمات بين الأقسام وتتفرّق في ملفات، فتختلف الإجابات أيضًا.", nextStep: "خذ تعليمات قسم واحد المعتمدة، واختبر عليها عشرين سؤالًا." },
    },
    company: {
      en: { problem: "Company knowledge sits in scattered files, and people look up the same procedures repeatedly.", nextStep: "Build a 20-question benchmark with trusted answers before connecting a model." },
      ar: { problem: "معرفة الشركة موزّعة على ملفات متفرقة، فيبحث الموظفون عن الإجراءات نفسها مرارًا.", nextStep: "أعِدّ مجموعة من عشرين سؤالًا بإجابات موثوقة قبل ربط الأداة بالنموذج." },
    },
  },
  "brief-editor": {
    clinic: {
      en: { title: "Request Brief", problem: "You ask for a new page, offer, or system in a short message, and it comes back not as you meant.", nextStep: "Agree on what a clear request includes and try it on your next one." },
      ar: { title: "محرّر موجز الطلب", problem: "تطلب صفحة أو عرضًا أو نظامًا جديدًا في رسالة قصيرة، فيعود إليك على غير ما قصدت.", nextStep: "حدّد ما يجب أن يتضمّنه الطلب الواضح، وجرّبه في طلبك القادم." },
    },
    lab: {
      en: { title: "Contract Brief", problem: "Requests from companies and clinics to contract your lab arrive incomplete, and offers take days.", nextStep: "Compare three finished offers and list what each needed before it could be written." },
      ar: { title: "محرّر موجز التعاقد", problem: "تصل طلبات التعاقد من الشركات والعيادات ناقصة، فيستغرق إعداد العرض أيامًا.", nextStep: "قارن ثلاثة عروض مكتملة، واكتب ما احتاج إليه كل عرض قبل كتابته." },
    },
    centre: {
      en: { title: "Department Brief", problem: "Departments ask for changes in rough notes with no shared sense of what done looks like.", nextStep: "Agree on the sections of a good request and compare drafts with three finished ones." },
      ar: { title: "محرّر طلبات الأقسام", problem: "ترسل الأقسام طلبات التطوير في ملاحظات أولية دون اتفاق على معيار النجاح.", nextStep: "اتّفق على أقسام الطلب الجيد، وقارن المسوّدات بثلاثة طلبات مكتملة." },
    },
    company: {
      en: { problem: "Your team starts client work from rough requests with missing limits and no shared sense of success.", nextStep: "Agree on the sections a good brief needs and compare drafts against three finished briefs." },
      ar: { problem: "يبدأ فريقك العمل على طلبات العملاء وهي تنقصها القيود ومعايير النجاح.", nextStep: "اتّفق على أقسام موجز المشروع، ثم قارن المسوّدات بثلاثة أمثلة مكتملة." },
    },
  },
  "friction-audit": {
    clinic: {
      en: { problem: "Patients open the booking page on their phones and leave before finishing it.", nextStep: "Watch someone book on a phone and fix the first place they hesitate." },
      ar: { problem: "يفتح المرضى صفحة الحجز على هواتفهم، ثم يغادرون قبل إكماله.", nextStep: "راقب شخصًا يحجز من هاتفه، وعالج أول موضع يتردّد عنده." },
    },
    lab: {
      en: { problem: "Getting a result online takes so many steps that patients call instead.", nextStep: "Watch someone fetch a result on a phone and remove the first step that stops them." },
      ar: { problem: "الحصول على النتيجة عبر الإنترنت يتطلّب خطوات كثيرة، فيفضّل المرضى الاتصال.", nextStep: "راقب شخصًا يستخرج نتيجته من هاتفه، وأزل أول خطوة توقفه." },
    },
    centre: {
      en: { problem: "The site looks fine, but on a phone visitors give up before choosing a department and a time.", nextStep: "Count the taps from the home page to a booking and cut the first unnecessary one." },
      ar: { problem: "يبدو الموقع جيدًا، لكن الزائر يتوقف على هاتفه قبل اختيار القسم والموعد.", nextStep: "عُدّ اللمسات من الصفحة الرئيسية حتى الحجز، واحذف أول خطوة زائدة." },
    },
    company: {
      en: { problem: "Your site looks polished, but visitors abandon the inquiry form on small screens.", nextStep: "Watch someone fill the form on a phone and fix the first place they hesitate." },
      ar: { problem: "يبدو موقع شركتك متقنًا، لكن الزوّار يتركون نموذج الطلب على الشاشات الصغيرة.", nextStep: "راقب شخصًا يملأ النموذج على هاتفه، وعالج أول نقطة يتردّد عندها." },
    },
  },
  "find-it-faster": {
    clinic: {
      en: { problem: "Hours, address, and prices are somewhere on your pages, and people still send a message to ask.", nextStep: "Ask five people to find today’s hours and watch where they tap first." },
      ar: { problem: "المواعيد والعنوان والأسعار موجودة في صفحاتك، ومع ذلك يرسل الناس رسائل ليسألوا عنها.", nextStep: "اطلب من خمسة أشخاص معرفة مواعيد اليوم، وراقب أين يضغطون أولًا." },
    },
    lab: {
      en: { problem: "People cannot find a test because they know it by another name.", nextStep: "Collect the names people use on the phone and match them to your test list." },
      ar: { problem: "لا يعثر الناس على التحليل لأنهم يعرفونه باسم آخر.", nextStep: "اجمع الأسماء التي يستخدمها المتصلون، واربطها بقائمة التحاليل." },
    },
    centre: {
      en: { problem: "With many departments and doctors, visitors cannot tell which page answers their complaint.", nextStep: "Give five visitors the same complaint and compare their first tap with the right department." },
      ar: { problem: "مع كثرة الأقسام والأطباء لا يعرف الزائر أيّ صفحة تخصّ شكواه.", nextStep: "أعطِ خمسة زوّار الشكوى نفسها، وقارن أول ضغطة لكل منهم بالقسم الصحيح." },
    },
    company: {
      en: { problem: "Important pages exist on your site, but unclear labels and old links hide them.", nextStep: "Give five visitors the same task and compare their first click with where the content lives." },
      ar: { problem: "في موقع شركتك صفحات مهمّة، لكن التسميات الغامضة والروابط القديمة تخفيها.", nextStep: "أعطِ خمسة زوّار المهمة نفسها، وقارن أول نقرة لكل منهم بمكان المحتوى المطلوب." },
    },
  },
  "project-passport": {
    clinic: {
      en: { title: "Care Passport", features: ["Short guides for common complaints", "A record of the steps already done", "Summary to take home"], problem: "Patients come for one complaint and leave without knowing what else your clinic can do for them.", nextStep: "Make one three-step guide around a real patient question." },
      ar: { title: "جواز المتابعة", features: ["أدلّة قصيرة للشكاوى الشائعة", "سجل بالخطوات التي تمّت", "ملخّص يأخذه المريض معه"], problem: "يأتي المريض لشكوى واحدة ويغادر دون أن يعرف ما يمكن لعيادتك أن تقدّمه له أيضًا.", nextStep: "صمّم دليلًا من ثلاث خطوات يجيب عن سؤال حقيقي لمريض." },
    },
    lab: {
      en: { title: "Check-up Passport", features: ["Check-up plans by age", "A record of past tests", "Reminder for the next one"], problem: "People test once and do not come back when the next check-up is due.", nextStep: "Choose one test that is repeated and design its reminder." },
      ar: { title: "جواز الفحوصات", features: ["خطط فحص بحسب العمر", "سجل بالتحاليل السابقة", "تذكير بالموعد القادم"], problem: "يُجري الناس التحليل مرة، ولا يعودون حين يحين موعد الفحص التالي.", nextStep: "اختر تحليلًا يتكرّر دوريًا، وصمّم رسالة التذكير به." },
    },
    centre: {
      en: { title: "Department Passport", features: ["Short tours by need", "Stamps for visited departments", "Shareable summary with links"], problem: "Visitors know your centre through one department and never discover the others.", nextStep: "Make one three-stop tour around a real visitor question." },
      ar: { title: "جواز الأقسام", features: ["جولات قصيرة بحسب الحاجة", "أختام للأقسام التي زاروها", "ملخّص قابل للمشاركة مع الروابط"], problem: "يعرف الزائر مركزك من قسم واحد، ولا يكتشف بقية الأقسام.", nextStep: "صمّم جولة من ثلاث محطات تجيب عن سؤال حقيقي لأحد الزوّار." },
    },
    company: {
      en: { problem: "Visitors discover your company through one project and leave before seeing other work that fits them.", nextStep: "Make one three-stop tour around a real client question." },
      ar: { problem: "يتعرّف الزوّار على شركتك عبر مشروع واحد، ويغادرون قبل رؤية ما يناسبهم من غيره.", nextStep: "صمّم جولة من ثلاث محطات تجيب عن سؤال حقيقي لأحد العملاء." },
    },
  },
};
