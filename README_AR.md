# GEM EMPIRE: RISE OF WORLDS

نسخة مشروع كاملة جديدة للعبة MVP تعمل على الهاتف والكمبيوتر من المتصفح، وتدعم التثبيت كتطبيق ويب PWA، مع مسار GitHub Actions لبناء APK تجريبي.

## رفع المشروع إلى GitHub
1. افتح مستودعك (مثلاً `bynBuild-pc6`).
2. ارفع **كل محتويات هذا المجلد** إلى جذر المستودع على الفرع `main`، وليس ملف ZIP نفسه ولا المجلد كطبقة إضافية.
3. وافق على استبدال الملفات القديمة، واحذف ملفات Workflow القديمة من `.github/workflows` حتى لا تتكرر عمليات البناء.
4. من Settings > Pages اجعل Build and deployment > Source = GitHub Actions.
5. افتح Actions وشغّل `GEM EMPIRE - Web and Android APK` أو ادفع commit جديداً إلى `main`.

## تنزيل APK
1. انتظر حتى تنجح مهمة `Build installable Android debug APK` بالكامل.
2. افتح صفحة تشغيل Workflow.
3. من Artifacts نزّل `GEM-EMPIRE-APK`.
4. فك ضغط الملف ثم ثبّت `GEM-EMPIRE-debug.apk` على هاتف Android.

## إصلاح خطأ Java السابق
كان الخطأ `invalid source release: 21` بسبب تشغيل مترجم Java بإصدار أقدم من 21. هذا المشروع يثبت Temurin JDK 21 صراحةً، ويتحقق من `java` و`javac` قبل بناء Android، ويعرض إصدار JVM الذي يستخدمه Gradle قبل الترجمة.

## إذا فشل GitHub Pages
تأكد من أن المستودع يسمح بـ GitHub Pages وأن Source مضبوط على GitHub Actions. صلاحيات النشر موجودة في مهمة `web` (`pages: write` و`id-token: write`). إذا كان المستودع خاصاً أو الخطة لا تسمح بميزة Pages، قد يفشل النشر بينما مهمة Android يمكن أن تنجح بصورة مستقلة.

## طبيعة النسخة
- اللعبة الحالية MVP وليست إصداراً تجارياً نهائياً.
- APK الناتج Debug للتجربة والتثبيت اليدوي، وليس APK موقّعاً للنشر في Google Play.
- لا يمكن ضمان نجاح البناء على GitHub قبل تشغيل Workflow فعلياً في مستودعك.
