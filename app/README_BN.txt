OM AI – Complete Starter Project (not a finished APK)

যা তৈরি:
- Siri-inspired mobile UI এবং animated orb
- বাংলা/ইংরেজি chat interface
- Browser speech-to-text এবং text-to-speech (সমর্থন থাকলে)
- পাঁচটি Agent persona
- Node.js backend: /api/chat
- OpenAI Responses API integration scaffold
- Research Agent-এ optional web_search flag
- PWA manifest/service worker
- Capacitor Android wrapper configuration

চালাতে:
1) Node.js 18+ ইনস্টল থাকা কম্পিউটার বা cloud server প্রয়োজন।
2) server ফোল্ডারে .env.example কপি করে .env বানান।
3) API key সার্ভারের .env-এ দিন; HTML/JS/APK-তে কখনো নয়।
4) server ফোল্ডারে npm install এবং npm start চালান।
5) browser-এ http://localhost:3000 খুলুন।
6) OpenAI API key না থাকলে AI endpoint স্পষ্টভাবে AI_NOT_CONFIGURED দেখাবে। API ব্যবহার করলে খরচ হতে পারে; API billing/permission account-এর মালিকের তত্ত্বাবধানে সেট করুন।

Android APK:
- এই repository-র root-এ একটি prebuilt APK আছে: OM-AI.apk।
- Capacitor wrapper config এবং cloud build workflow-ও আছে; workflow-এর Artifacts থেকে debug APK ডাউনলোড করা যাবে।
- Android SDK/Gradle build environment দরকার। root-এ npm install, তারপর npx cap add android, npx cap sync android; এরপর Android Studio-তে build করুন।
- শুধু Android ফোনে local HTML খোলাই APK compile করার সমান নয়। প্রয়োজনে কম্পিউটার বা অনুমোদিত cloud build environment লাগবে।

এখনো আলাদা করে সংযোগ করতে হবে:
- Video generation provider এবং তার API/account
- YouTube/TikTok official OAuth/API access
- ফোনের native actions-এর জন্য Android permissions ও native plugin
- Background hotword / always-on listening (এখানে নেই)
- পূর্ণ offline LLM: আলাদা compatible model, device memory/storage ও runtime integration দরকার

সামাজিক পোস্ট:
Content Agent শুধু draft তৈরি করে। পোস্ট প্রকাশের আগে user review/approval আবশ্যক; স্বয়ংক্রিয়ভাবে publish করে না।
কোনো secret key chat-এ পাঠাবেন না। API key শুধু private server environment-এ রাখুন।


Cloud APK Build (নতুন):
1) এই ZIP GitHub-এর একটি repository-তে upload করুন।
2) Repository-এর Actions tab খুলুন।
3) "Build OM AI Android APK" workflow নির্বাচন করে Run workflow চাপুন; main branch-এ push করলেও build শুরু হবে।
4) Build সফল হলে workflow run-এর Artifacts অংশ থেকে OM-AI-debug-APK ডাউনলোড করুন।
5) এটি debug APK; release signing করা নয়।

গুরুত্বপূর্ণ:
- এই workflow কেবল Android APK build করে। এটি নিজে থেকে AI API key, backend hosting, video-generation service, YouTube/TikTok OAuth, অথবা native phone-action permissions তৈরি/সংযোগ করে না।
- AI chat চালাতে server আলাদাভাবে host করতে হবে এবং API key server-এর private environment-এ রাখতে হবে।
- APK-তে বর্তমানে web UI প্যাকেজ হবে; backend API endpoint `/api/chat` একইভাবে APK-তে স্বয়ংক্রিয়ভাবে পাওয়া যাবে না। backend host ও app-এ তার HTTPS base URL configure না করা পর্যন্ত live AI chat কাজ করবে না।


অতিরিক্ত Backend URL সেটিং:
- APK install করে অ্যাপের "⚙️ সার্ভার" বোতামে চাপুন।
- HTTPS backend URL দিন, যেমন https://your-api-host.example (শুধু উদাহরণ)।
- Backend-এর /health endpoint খুললে {"ok":true} দেখাবে।
- Backend URL খালি রাখলে অ্যাপ একই origin-এ /api/chat খুঁজবে।

নিরাপত্তা:
- OPENAI_API_KEY কখনো public HTML, APK, GitHub repository বা chat-এ রাখবেন না।
- ALLOWED_ORIGIN=* কেবল প্রাথমিক পরীক্ষার সুবিধার জন্য। প্রকাশের আগে নির্দিষ্ট app/web origin-এ সীমাবদ্ধ করুন এবং user authentication/abuse protection যোগ করুন।
- এই starter-এর IP rate limit একটি সাধারণ সীমা; production security/authentication-এর বিকল্প নয়।
