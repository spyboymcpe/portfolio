আপডেট নির্দেশিকা (Update Guide):

১. styles_gaming.css -> আপনার প্রজেক্টের পুরনো styles_gaming.css ফাইলটি রিপ্লেস করুন।
   - এতে প্রোফাইল কার্ড সব পেজে বড় হয়ে দেখাবে না।
   - শুধুমাত্র ছোট গোল আইকনে (.pui-avatar-trigger) ক্লিক করলে প্রোফাইল পপ-আপ ওপেন হবে।

২. profile_ui.js -> আপনার index.html-এর </body> ট্যাগের আগে <script src="profile_ui.js"></script> যুক্ত করুন।
   - এটি প্রোফাইল পপ-আপ খোলা/বন্ধ করা নিয়ন্ত্রণ করবে এবং স্ক্রিনে একসাথে গাদা গাদা এরর পপ-আপ আসা বন্ধ করবে।

৩. firestore.rules -> Firebase Console -> Firestore Database -> Rules ট্যাবে গিয়ে পুরো কোডটি পেস্ট করে Publish করুন।
   - এতে permission-denied এরর পুরোপুরি বন্ধ হয়ে যাবে।
