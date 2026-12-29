# SpyBoy Gaming Hub — v12 Ready Patch Bundle

এই জিপ ফাইলটিতে আপনার `spyboy-hub-fixed.zip` (`?v=11`)-এর ওপর ভিত্তি করে তৈরি `v12` আপডেট ফাইলগুলো রয়েছে:

1. `firestore.rules` — হার্ডেনড সিকিউরিটি রুলস (ইউজার যেন নিজের ব্যালেন্স/পয়েন্ট না বদলাতে পারে এবং `idMarket` লিস্টিং সুরক্ষিত থাকে)।
2. `extras-v12-patch.js` — মড কার্ডে ক্যাটাগরি ব্যাজ, ভার্সন, ডাইরেক্ট ডাউনলোড বাটন এবং শপ পারচেজে `arrayUnion()` হেল্পার।
3. `v12-sync-checklist.txt` — `tournament.html`, `admin.html`, `extras.js`, `admin-extras.js`-এ `?v=12` ইম্পোর্ট সিঙ্ক ও CSS ক্লিনআপ গাইড।

## ব্যবহারের নিয়ম
- আগের `spyboy-hub-fixed` ফোল্ডারের ভেতরে `firestore.rules` রিপ্লেস করুন।
- `extras-v12-patch.js`-এর কোড `extras.js`-এ যুক্ত করুন এবং সব মডিউল ইম্পোর্ট `?v=12`-এ আপডেট করুন।
- Firebase Console-এ Rules Publish করুন এবং Admin Panel থেকে Default Mods seed করুন।
