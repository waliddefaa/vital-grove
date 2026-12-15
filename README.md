# Vital Grove

[Open Vital Grove](https://waliddefaa.github.io/vital-grove/) · [Ouvrir le carnet](https://waliddefaa.github.io/vital-grove/) · [فتح السجل](https://waliddefaa.github.io/vital-grove/)

A simple journal for home blood pressure and blood sugar readings. It runs in a modern browser without an account or installation. The journal starts empty.

## How to use it

1. Choose **English**, **Français** or **العربية** with the language button. In Settings you can enter a greeting name, increase text size, reduce motion, or choose light or dark mode.
2. Choose **Blood pressure** or **Blood sugar**. Check the units on your meter. The current date and time are filled in and can be changed. Open **More details** for extra context.
3. Open **History** to find a reading. Tap the reading to correct or delete it. The graphs and averages group readings by unit.
4. In **Reports**, select the period, readings and PDF language. A report can include a name, optional notes, summary statistics, graphs and a chronological log. Check the preview before you save or share it. Free text stays in its original language. PDFs contain high-resolution images of the pages.
5. Use the bell to set reminders. For alerts when the journal is closed, import the calendar file into a calendar with alerts enabled. Calendar copies are independent. Edit or remove them in the calendar.

## Français

Choisissez la langue en haut de l’écran. Touchez **Tension artérielle** ou **Glycémie**, vérifiez l’unité et enregistrez la mesure. Appuyez sur une mesure pour la corriger. Dans **Rapports**, choisissez les dates et la langue du document, puis vérifiez l’aperçu avant d’enregistrer le PDF.

Les mesures restent dans le navigateur utilisé. Chaque personne doit utiliser son propre appareil ou profil de navigateur. Dans **Réglages**, exportez régulièrement une copie de sauvegarde et conservez-la dans un endroit privé.

## العربية

اختاري اللغة من أعلى الشاشة، ثم اضغطي على **ضغط الدم** أو **سكر الدم**. تأكدي من وحدة القياس واحفظي القراءة. اضغطي على أي قراءة لتعديلها. من **التقارير** حددي الفترة ولغة التقرير، ثم راجعي المعاينة قبل حفظ الملف أو مشاركته.

تُحفظ القراءات في المتصفح المستخدم على هذا الجهاز. يجب أن يستخدم كل شخص جهازه الخاص أو ملف متصفح منفصلاً. من **الإعدادات** احفظي نسخة احتياطية بانتظام في مكان خاص.

## Data and privacy

- **One journal per browser profile and site.** Use separate devices or browser profiles for different people. Sharing the link opens an independent journal on another device. There is no cloud sync or sign-in.
- The app stores readings and preferences in IndexedDB. The app sends no readings to GitHub or an analytics service. Hosting still involves normal web requests for the app. Other people with access to the same browser profile can see the journal. Use a device you trust.
- Avoid private browsing. Clearing site data, browser cleanup or changing devices can remove access to records. **Settings → Backup & restore** exports a JSON file of the readings. Keep it private. Import adds missing readings and preserves current entries with the same ID. The app also keeps local recovery copies for up to seven days with edits. These copies live in the same browser storage.
- Backups and PDFs are unencrypted. Only share them with intended recipients. Never post real readings, backups or report screenshots in public issues.
- The app caches the interface after a successful online load where service workers are supported. Browser storage and offline availability depend on the browser.
- Vital Grove records measurements as entered. It does not diagnose conditions, classify readings, or provide treatment recommendations.

## Project

The interface, illustrations, translations, charts and PDF generator are all in `index.html`. The service worker in `sw.js` caches the app shell. The static site can run on an HTTPS host without a build step, external libraries or a backend.
