# PharmaMind V7 — خطوات التشغيل

## ما الذي أصبح مدعومًا؟
- رفع PDF واستخراج النص القابل للتحديد باستخدام PDF.js.
- رفع PPTX واستخراج نص الشرائح باستخدام JSZip.
- رفع TXT.
- إنشاء MCQ وFlashcards باستخدام نموذج AI عبر خدمة خلفية.
- تحليل تعليمي مبدئي للتفاعلات الدوائية باستخدام AI.
- تبويب التقييم وملاحظات المستخدم يظلان محفوظين محليًا في المتصفح.

## مهم قبل النشر
موقع GitHub Pages لا يشغّل Backend أو أسرار API. لذلك أضفنا Backend مستقلًا باستخدام Cloudflare Workers. لا تضع مفتاح OpenAI في `app.js` أو `config.js` أو أي ملف منشور للعامة.

## إعداد خدمة الذكاء الاصطناعي
1. أنشئ حسابًا في Cloudflare وافتح Workers & Pages.
2. أنشئ Worker جديدًا باسم `pharmamind-api`.
3. ارفع محتوى `backend/worker.js`، أو انشره باستخدام Wrangler من مجلد backend.
4. أضف Secret باسم `OPENAI_API_KEY` من إعدادات Worker. ضع المفتاح هناك فقط.
5. (اختياري) أضف متغيرًا `OPENAI_MODEL` مثل `gpt-4o-mini`.
6. انسخ رابط Worker المنشور، مثل `https://pharmamind-api.<subdomain>.workers.dev`.
7. افتح `config.js` وضع الرابط في `window.PHARMAMIND_API_BASE` بدون `/` في النهاية.
8. ارفع ملفات المشروع إلى جذر مستودع GitHub Pages، ثم انتظر اكتمال النشر.

## اختبار بعد النشر
- ارفع ملف PDF نصّيًا أو PPTX يحتوي على نصوص.
- اضغط Generate؛ يجب أن تصل الطلبات إلى Worker ويظهر محتوى مولد من AI.
- إذا ظهرت رسالة AI service is not configured، فتأكد من إضافة Secret.
- لا تختبر معلومات التفاعلات الدوائية على أنها نصيحة علاجية. يجب الرجوع إلى مرجع دوائي مهني محدث.

## حدود النسخة الحالية
- PDF المصوّر (مسح ضوئي) يحتاج OCR؛ استخراج النص وحده لن يقرأ الصور.
- الرسوم البيانية والجداول المعقدة في PowerPoint قد لا تُستخرج بالكامل.
- لا توجد قاعدة بيانات سحابية أو حسابات مستخدمين في هذه النسخة؛ تبويب التقييم يحفظ بياناته محليًا في المتصفح.
- تحليل التفاعلات بالذكاء الاصطناعي ليس بديلًا عن قواعد بيانات تداخلات دوائية معتمدة أو مراجعة الصيدلي.

## هيكل الملفات
- `index.html`, `style.css`, `app.js`: الواجهة الحالية.
- `config.js`: عنوان خدمة Worker العام فقط.
- `backend/worker.js`: API proxy؛ مفتاح OpenAI يبقى Secret في Cloudflare.

## حماية الاستخدام والتكلفة
- من لوحة Cloudflare، أنشئ Rate Limiting Rule لمسار `/api/*` وحدد حدًا مناسبًا للطلبات لكل IP.
- راقب استهلاك API لدى مزود النموذج وحدد ميزانية وتنبيهات.
- لا تشارك رابط Worker باعتباره خاصًا؛ هو endpoint عام، لذلك قواعد تحديد المعدل مهمة.
- CORS مضبوط افتراضيًا على نطاق GitHub Pages الخاص بالمشروع.

## نشر Worker باستخدام Wrangler (اختياري)
من جهاز عليه Node.js:
```bash
cd backend
npm install -g wrangler
wrangler login
wrangler secret put OPENAI_API_KEY
wrangler deploy
```
بعد النشر ضع عنوان `workers.dev` في `config.js`.
