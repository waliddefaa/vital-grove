'use strict';

const langs=['en','fr','ar'], nativeNames=['English','Français','العربية'];
const words=Object.fromEntries(`
brand|Vital Grove|Vital Grove|Vital Grove
simple|Simple Mode|Mode simplifié|الوضع المبسّط
simpleHint|Three big buttons, a number pad and a one-tap report.|Trois grands boutons, un pavé numérique et un rapport en un geste.|ثلاثة أزرار كبيرة ولوحة أرقام وتقرير بلمسة واحدة.
recordBP|Record blood pressure|Noter ma tension|تسجيل ضغط الدم
recordGL|Record blood sugar|Noter ma glycémie|تسجيل سكر الدم
quickTitle|Prepare doctor’s report|Préparer mon rapport|إعداد تقرير للطبيب
quickDefaults|Doctor’s report settings|Réglages du rapport|إعدادات تقرير الطبيب
quickHelp|These choices apply to the report on the home screen.|Ces choix s’appliquent au rapport de l’écran d’accueil.|تُستخدم هذه الخيارات لإعداد التقرير من الشاشة الرئيسية.
appDefault|Same as the app|Comme l’application|نفس لغة التطبيق
viewRecords|View past readings|Voir mes mesures|عرض القراءات السابقة
home|Home|Accueil|الرئيسية
last|Last reading|Dernière mesure|آخر قراءة
fix|Correct reading|Corriger la mesure|تصحيح القراءة
finish|Done|Terminé|تم
corrected|Reading updated|Mesure modifiée|تم تصحيح القراءة
erase|Erase one digit|Effacer un chiffre|مسح رقم واحد
clearEntry|Clear|Effacer|مسح
decimal|Decimal point|Virgule|فاصلة عشرية
match|Copy the numbers from your monitor.|Recopiez les chiffres du tensiomètre.|تُنسخ الأرقام كما تظهر على جهاز الضغط.
goNext|Next|Suivant|التالي
editTime|Change date or time|Modifier la date ou l’heure|تغيير التاريخ أو الوقت
changeReport|Change report options|Modifier le rapport|تغيير خيارات التقرير
useOptions|Save as my report settings|Mémoriser ces choix|حفظ خيارات التقرير
optionsSaved|Report settings saved|Choix enregistrés|تم حفظ خيارات التقرير
firstReport|Save a reading first. Then you can prepare a PDF here.|Enregistrez une mesure pour préparer votre premier PDF.|يمكن إعداد التقرير هنا بعد حفظ أول قراءة.
withNotes|Includes written details|Avec les détails saisis|يشمل التفاصيل المكتوبة
noNotes|Written details omitted|Sans les détails saisis|بدون التفاصيل المكتوبة
allDates|All dates|Toutes les dates|كل التواريخ
discard|Discard the changes to this reading?|Abandonner les modifications de cette mesure ?|تجاهل التغييرات على هذه القراءة؟
checkNumber|Check the number in the highlighted field.|Vérifiez le nombre dans le champ en surbrillance.|يرجى التحقّق من الرقم في الخانة المحددة.
seePages|View full report|Voir le rapport complet|عرض التقرير كاملاً
stay|Keep editing|Continuer la saisie|متابعة التعديل
today|Today|Aujourd’hui|اليوم
history|History|Historique|السجل
reports|Reports|Rapports|التقارير
settings|Settings|Réglages|الإعدادات
alerts|Reminders|Rappels|التذكيرات
language|App language|Langue de l’application|لغة التطبيق
hello|Hello|Bonjour|مرحباً
nickname|Greeting name|Prénom d’accueil|اسم الترحيب
morning|Good morning|Bonjour|صباح الخير
afternoon|Good afternoon|Bonjour|طاب يومك
evening|Good evening|Bonsoir|مساء الخير
bp|Blood pressure|Tension artérielle|ضغط الدم
gl|Blood sugar|Glycémie|سكر الدم
add|Add reading|Ajouter une mesure|إضافة قراءة
empty|No readings yet|Aucune mesure|لا توجد قراءات بعد
recent|Recent readings|Mesures récentes|أحدث القراءات
seeAll|View all|Tout voir|عرض الكل
start|Your journal starts here|Votre carnet commence ici|هنا تبدأ رحلتك
startHint|Use either button above to save your first reading.|Utilisez l’un des deux boutons ci-dessus pour enregistrer votre première mesure.|لحفظ أول قراءة، اضغط على أحد الزرين أعلاه.
device|Saved in this browser on this device|Enregistré dans ce navigateur sur cet appareil|يتم الحفظ في هذا المتصفح على هذا الجهاز
storageError|Storage unavailable. Open this file in a regular browser window and allow local storage before saving.|Stockage indisponible. Ouvrez ce fichier dans une fenêtre normale et autorisez le stockage local avant de continuer.|التخزين غير متاح. يرجى فتح الملف في نافذة عادية والسماح بالتخزين المحلي قبل الحفظ.
failed|Couldn’t save. Check your device storage and try again.|Échec de l’enregistrement. Vérifiez l’espace disponible et réessayez.|تعذّر الحفظ. يرجى التأكد من وجود مساحة كافية والمحاولة مجدداً.
close|Close|Fermer|إغلاق
cancel|Cancel|Annuler|إلغاء
edit|Edit reading|Modifier la mesure|تعديل القراءة
save|Save reading|Enregistrer la mesure|حفظ القراءة
saved|Reading saved|Mesure enregistrée|تم حفظ القراءة
saveChanges|Save changes|Enregistrer|حفظ التغييرات
done|Saved|Enregistré|تم الحفظ
remove|Delete|Supprimer|حذف
deleteReading|Delete this reading?|Supprimer cette mesure ?|حذف هذه القراءة؟
deleted|Reading deleted|Mesure supprimée|تم حذف القراءة
undo|Undo|Annuler|تراجع
date|Date|Date|التاريخ
time|Time|Heure|الوقت
sys|Systolic|Systolique|الانقباضي
dia|Diastolic|Diastolique|الانبساطي
upper|Top number|Chiffre du haut|الرقم العلوي
lower|Bottom number|Chiffre du bas|الرقم السفلي
pulse|Pulse|Pouls|النبض
unit|Unit|Unité|الوحدة
value|Value|Valeur|القيمة
optional|Optional|Facultatif|اختياري
more|More details|Plus de détails|تفاصيل إضافية
context|Meal timing|Moment du repas|وقت القياس بالنسبة للوجبة
fasting|Fasting|À jeun|على الريق
before|Before meal|Avant le repas|قبل الأكل
after|After meal|Après le repas|بعد الأكل
bed|Bedtime|Au coucher|قبل النوم
other|Other|Autre|أخرى
meal|Meal|Repas|الوجبة
breakfast|Breakfast|Petit-déjeuner|الفطور
lunch|Lunch|Déjeuner|الغداء
dinner|Dinner|Dîner|العشاء
snack|Snack|Collation|وجبة خفيفة
minutes|Minutes after eating|Minutes après le repas|الدقائق بعد الوجبة
food|Food and drink|Aliments et boissons|الطعام والشراب
arm|Arm|Bras|الذراع
left|Left|Gauche|اليسرى
right|Right|Droit|اليمنى
posture|Position|Position|الوضعية
sit|Seated|Assise|جلوس
stand|Standing|Debout|وقوف
lie|Lying down|Allongée|استلقاء
repeatNum|Reading number|N° de mesure|رقم القياس
rest|Rest beforehand (min)|Repos avant la mesure (min)|مدة الراحة قبل القياس (دقيقة)
med|Medication, dose and time|Médicament, dose et heure|الدواء والجرعة والوقت
symptoms|Symptoms|Symptômes|الأعراض
activity|Physical activity|Activité physique|النشاط البدني
notes|Notes|Notes|ملاحظات
required|Enter a positive number.|Saisissez un nombre positif.|المطلوب رقم أكبر من الصفر.
order|Check the top and bottom numbers. The top number must be higher.|Vérifiez les chiffres. Celui du haut doit être supérieur à celui du bas.|يرجى التحقق من الرقمين. يجب أن يكون الرقم العلوي أكبر من السفلي.
whenError|Choose a valid date and time up to now.|Choisissez une date et une heure valides, sans dépasser l’heure actuelle.|يرجى اختيار تاريخ ووقت صحيحين لا يتجاوزان الوقت الحالي.
duplicate|This looks like a repeated reading at the same time. Save another copy?|Une mesure identique existe à cette heure. Enregistrer une autre copie ?|هناك قراءة مطابقة في نفس التوقيت. هل تُحفظ نسخة أخرى؟
all|All|Tout|الكل
both|Both|Les deux|كلاهما
period|Date range|Période|الفترة
week|7 days|7 jours|٧ أيام
month|30 days|30 jours|٣٠ يوماً
quarter|90 days|90 jours|٩٠ يوماً
custom|Custom|Au choix|تحديد
from|From|Du|من
to|To|Au|إلى
readings|Readings|Mesures|القراءات
trend|Trends|Évolution|تطور القراءات
mean|Average|Moyenne|المتوسط
range|Range|Min – max|النطاق
nada|No matching readings|Aucune mesure correspondante|لا توجد قراءات مطابقة
try|Change the dates or reading type.|Modifiez les dates ou le type de mesure.|يمكن تغيير الفترة أو نوع القراءة.
dateError|The start date must be on or before the end date.|La date de début doit précéder ou égaler la date de fin.|يجب ألا يكون تاريخ البدء بعد تاريخ الانتهاء.
load|Show more|Afficher plus|عرض المزيد
file|Doctor’s report|Rapport médical|تقرير الطبيب
preview|PDF preview|Aperçu PDF|معاينة التقرير
pdfLang|Report language|Langue du rapport|لغة التقرير
pdfButton|Save PDF|Enregistrer le PDF|حفظ PDF
share|Share|Partager|مشاركة
print|Print|Imprimer|طباعة
name|Patient name|Nom complet|الاسم الكامل
privateNotes|Include medication, symptoms, activity, food and notes|Inclure médicaments, symptômes, activité, aliments et notes|تضمين الأدوية والأعراض والنشاط والطعام والملاحظات
original|Written notes stay in their original language.|Les textes saisis restent dans leur langue d’origine.|تبقى النصوص المدخلة بلغتها الأصلية.
recorded|Measurements recorded at home|Mesures à domicile|القياسات المنزلية
created|Generated|Établi le|تاريخ الإصدار
page|Page|Page|صفحة
details|Details|Détails|التفاصيل
chron|Reading log|Relevé des mesures|سجلّ القياسات
summary|Summary|Synthèse|الملخص
next|Next|Suivant|التالي
prev|Previous|Précédent|السابق
expand|Enlarge preview|Agrandir l’aperçu|تكبير المعاينة
preparing|Preparing PDF…|Préparation du PDF…|جارٍ إعداد التقرير…
pdfFailed|Couldn’t create this PDF. Try a shorter date range.|Création du PDF impossible. Essayez une période plus courte.|تعذّر إنشاء التقرير. يرجى اختيار فترة أقصر.
ready|PDF ready|PDF prêt|التقرير جاهز
saveFile|Download|Télécharger|تنزيل
sharedHint|You can share the saved PDF from your files.|Partagez le PDF enregistré depuis vos fichiers.|يمكنك مشاركة التقرير المحفوظ من ملفاتك.
appearance|Appearance|Apparence|المظهر
auto|System|Système|النظام
light|Light|Clair|فاتح
dark|Dark|Sombre|داكن
big|Larger text|Texte agrandi|نص أكبر
calm|Reduce motion|Réduire les animations|تقليل الحركة
defaultUnit|Blood sugar unit|Unité de glycémie|وحدة سكر الدم
unitHint|Choose the unit shown on your meter. Saved values keep their original units.|Choisissez l’unité du lecteur. Les mesures enregistrées conservent leur unité.|يرجى اختيار الوحدة الظاهرة على جهاز القياس. تبقى القراءات المحفوظة بوحداتها الأصلية.
backup|Backup & restore|Sauvegarde et restauration|النسخ الاحتياطي والاستعادة
export|Save backup file|Exporter une copie|حفظ نسخة احتياطية
import|Import backup|Importer une copie|استيراد نسخة احتياطية
storageHint|Keep using this same browser and file location. Clearing browser data can erase the journal and local backups. Save a backup file somewhere private before changing devices or moving the app.|Gardez ce navigateur et le même emplacement du fichier. Effacer les données du navigateur peut supprimer le carnet et ses copies locales. Exportez une copie dans un endroit privé avant de changer d’appareil ou de déplacer le fichier.|يجب استخدام نفس المتصفح ونفس موقع الملف. مسح بيانات المتصفح قد يزيل السجل ونسخه المحلية. يُرجى حفظ نسخة في مكان خاص قبل تغيير الجهاز أو نقل الملف.
copies|Automatic local backups|Copies locales automatiques|نسخ محلية تلقائية
copyHint|A local copy is kept for each of the last 7 days with changes. Restoring adds missing readings and keeps current edits.|Une copie est conservée pour chacun des 7 derniers jours avec modifications. La restauration ajoute les mesures manquantes et conserve les modifications actuelles.|تُحفظ نسخة محلية لكل يوم من آخر ٧ أيام حدثت فيها تغييرات. تضيف الاستعادة القراءات الناقصة وتحافظ على التعديلات الحالية.
restore|Restore|Restaurer|استعادة
sureRestore|Add missing readings from this backup? Current readings will be kept.|Ajouter les mesures manquantes de cette copie en gardant les mesures actuelles ?|إضافة القراءات الناقصة من هذه النسخة مع الاحتفاظ بالقراءات الحالية؟
added|Readings added|Mesures ajoutées|القراءات المضافة
invalid|This backup is invalid or incomplete.|Cette copie est invalide ou incomplète.|هذه النسخة تالفة أو غير مكتملة.
conflict|There are newer changes. Reopen this entry before editing.|Cette mesure a changé. Rouvrez-la avant de la modifier.|تم تعديل هذه القراءة. يرجى إعادة فتحها قبل التعديل.
remHint|Reminders appear while the journal is open. For alerts when it’s closed, import the calendar file once. Update or remove imported alerts in your calendar.|Les rappels s’affichent quand le carnet est ouvert. Pour les recevoir une fois fermé, importez le fichier une seule fois dans votre calendrier. Modifiez ou supprimez les rappels importés dans ce calendrier.|تظهر التذكيرات أثناء فتح السجل. لتلقيها بعد إغلاقه، يُرجى استيراد ملف التقويم مرة واحدة. يمكن تعديل التذكيرات المستوردة أو حذفها من التقويم نفسه.
newAlert|Add reminder|Ajouter un rappel|إضافة تذكير
repeat|Repeat|Répéter|تكرار
daily|Every day|Tous les jours|كل يوم
weekdays|Monday to Friday|Du lundi au vendredi|من الاثنين إلى الجمعة
weekends|Weekends|Le week-end|نهاية الأسبوع
calendar|Save calendar file|Exporter le calendrier|حفظ ملف التقويم
hide|Hide measurement type in calendar|Masquer le type de mesure dans le calendrier|إخفاء نوع القياس في التقويم
due|Time for a reading|Heure de la mesure|حان وقت القياس
snooze|In 15 min|Dans 15 min|بعد ١٥ دقيقة
skip|Skip today|Passer aujourd’hui|تخطّي اليوم
nextAlert|Next reminder|Prochain rappel|التذكير التالي
removeAlert|Remove this reminder?|Supprimer ce rappel ?|حذف التذكير؟
backupWarning|Local backups unavailable. Save a backup file.|Copies locales indisponibles. Exportez une copie.|النسخ المحلية غير متاحة. يرجى حفظ نسخة احتياطية.
`.trim().split('\n').map(row=>{let [k,...v]=row.split('|');return [k,v]}));
const t=(key,l=prefs.lang)=>words[key]?.[langs.indexOf(l)]??key;
const dmy=s=>s.split('-').reverse().join('/');
const pad=n=>String(n).padStart(2,'0');
const dateKey=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-');
const nowDay=()=>dateKey(new Date()), hm=d=>pad(d.getHours())+':'+pad(d.getMinutes());
function offset(s,n){const d=new Date(s+'T12:00');d.setDate(d.getDate()+n);return dateKey(d)}
function longDay(s,l=prefs.lang,short=false){return new Intl.DateTimeFormat(l,{weekday:short?undefined:'long',day:'numeric',month:short?'short':'long',year:short?undefined:'numeric',numberingSystem:'latn'}).format(new Date(s+'T12:00'))}
function fmt(x,l=prefs.lang){return String(x).replace('.',l==='fr'?',':'.')}
const units=['mg/dL','g/L','mmol/L'];
const types=['bp','gl'], contexts=['fasting','before','after','bed','other'];
const detailChoices={context:contexts,meal:['breakfast','lunch','dinner','snack'],arm:['left','right'],posture:['sit','stand','lie']};
const freeKeys=['food','med','symptoms','activity','notes'];
function parts(r,l=prefs.lang,full=true){
 let out=[];
 for(const k of r.type==='bp'?['arm','posture','repeatNum','rest']:['context','meal','minutes']){
 if(r[k]===undefined||r[k]==='')continue;
 out.push(k==='context'||k==='meal'||k==='posture'?t(r[k],l):t(k,l)+' · '+(detailChoices[k]?t(r[k],l):r[k]));
 }
 if(full)for(const k of freeKeys)if(r[k])out.push(t(k,l)+' · '+r[k]);
 return out;
}
