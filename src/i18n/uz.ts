export const uz = {
  telegram: { title: 'Telegram orqali kirish', description: 'Nutria hisobingizga Telegram orqali kiring.', button: 'Telegram bilan kirish', opening: 'Telegram ochilmoqda…', waiting: 'Telegram botida kirishni tasdiqlashingiz kutilmoqda.', openBot: 'Botni ochish', cancel: 'Bekor qilish', retry: 'Qayta urinish', connecting: 'Telegram hisobingiz tekshirilmoqda…', invalid: 'Telegram orqali kirish tasdiqlanmadi. Botdan Nutria’ni qayta oching.', unavailable: 'Telegram hozir ulanmayapti. Birozdan so‘ng qayta urinib ko‘ring.', expired: 'Kirish vaqti tugadi. Qaytadan boshlang.', external: 'Telegram orqali davom eting yoki email bilan kiring.', email: 'Email bilan kirish', launch: 'Nutria’ni ochish', welcome: 'Nutria — ovqatlanish kundaligingiz. Quyidagi tugma orqali ilovani oching.', confirm: 'Kirishni tasdiqlash', confirmText: 'Nutria saytida Telegram hisobingiz bilan kirish so‘raldi. Faqat o‘zingiz boshlagan bo‘lsangiz tasdiqlang. Tasdiqlash ushbu brauzerga hisobingizni ochadi.', confirmed: 'Kirish tasdiqlandi. Nutria ochilgan brauzerga qayting.', invalidRequest: 'So‘rov eskirgan yoki allaqachon ishlatilgan. Nutria saytida qayta boshlang.', divider: 'yoki email orqali', help: 'Nutria yordamchisi: ovqatingizni suratga oling yoki yozing, kaloriyani hisoblaymiz, kunlik maqsad va mashqlarni kuzatasiz. Boshlash uchun quyidagi tugmani bosing.', reply: 'Xabaringiz uchun rahmat! Ovqatni tahlil qilish, kaloriya va mashqlarni kuzatish Nutria ilovasida — quyidagi tugma orqali oching. Yordam: /help' },
  install: { button: 'Ilova yuklash', installed: 'Ilova o‘rnatilgan', title: 'Nutria telefoningizda', ios: 'Safari’da Ulashish tugmasini bosing, so‘ng “Bosh ekranga qo‘shish”ni tanlang.', android: 'Brauzer menyusidan “Ilovani o‘rnatish” yoki “Bosh ekranga qo‘shish”ni tanlang.', internet: 'AI, saqlash va admin tasdiqlash uchun internet kerak.', close: 'Yopish' },
  portions: { title: 'Aynan qancha yedingiz?', name: 'Taom nomi', quantity: 'Miqdori', unit: 'Birligi', units: {g:'Gramm',piece:'Dona',portion:'Porsiya'}, add: 'Yana taom', remove: 'Taomni olib tashlash', question: 'Taom nomi va yegan miqdoringizni kiriting. Masalan: tuxum — 2 dona, osh — 1 porsiya.', warning: 'Bir kishi uchun miqdor katta ko‘rinmoqda. Qayta tekshiring.', confirm: 'Ha, shu miqdorni yedim', context: 'Qo‘shimcha tavsif (ixtiyoriy)' },
  payment: { title: 'Premium to‘lovi', description: 'Premium uchun to‘lov chekini yuboring va tasdiqlanishini kuzating.', destination: 'Karta yoki hisob raqami', recipient: 'Qabul qiluvchi', setup: 'To‘lov rekvizitlari hali sozlanmagan. Hozircha to‘lov qilmang.', contact: 'Telefon yoki Telegram', message: 'Xabar (ixtiyoriy)', receipt: 'To‘lov cheki', formats: 'JPG, PNG, WebP yoki PDF · 5 MB gacha', submit: 'Chekni yuborish', sending: 'Yuborilmoqda…', sent: 'Chek yuborildi. Administrator tekshirishi kutilmoqda.', note: 'Premium faqat administrator to‘lovni tekshirib tasdiqlagandan keyin yoqiladi.', pending: 'Tekshirilmoqda', approved: 'Tasdiqlangan', history: 'So‘rovlaringiz', view: 'Chekni ko‘rish', settings: 'To‘lov rekvizitlari', save: 'Rekvizitlarni saqlash', saved: 'Rekvizitlar saqlandi.', invalid: '5 MB gacha JPG, PNG, WebP yoki PDF tanlang.', request: 'To‘lov va chek yuborish' },
  coach: { title: 'Premium AI maslahatchi', remaining: (name:string,kcal:number)=>`${name}, bugun maqsadingizgacha yana ${kcal} kkal qoldi.`, zero:'Bugungi kaloriya maqsadingizga yetdingiz. Ovqatni jazolash uchun mashq qilmang; ochlik va holatingizni ham hisobga oling.', label:'Nima yemoqchisiz?', placeholder:'Masalan: osh, tuxum yoki yogurt', ask:'Mos miqdorni so‘rash', loading:'Maslahat tayyorlanmoqda…', alternatives:'Quyidagilar muqobil variantlar — barchasini birga emas.', limit:'Bugungi AI limitingiz tugadi.', premium:'Shaxsiy AI maslahatlar va mashq taymeri Premiumda.', estimate:'Taxminiy maslahat; bu qat’iy ovqatlanish cheklovi yoki tibbiy tavsiya emas.' },
  timer: { title:'Premium mashq vazifasi', start:'Boshlash', pause:'Tanaffus', resume:'Davom ettirish', stop:'To‘xtatish', done:'Mashqni bajardim', skipped:'Bajarmadim', skippedLabel:'Bajarilmadi', paused:'Tanaffusda', stopped:'To‘xtatilgan', running:'Mashq bajarilmoqda', complete:'Mashq bajarildi', credit:(kcal:number)=>`Taxminan ${kcal} kkal sarflandi`, remaining:(kcal:number)=>`Qoplanmagan ortiqcha: ${kcal} kkal`, cleared:'Taxminiy hisob bo‘yicha ortiqcha kaloriya qoplandi.', caution:'Taymer mashqning o‘zini o‘lchamaydi; vaqt va tempga asoslangan taxmin. Charchoq yoki og‘riq bo‘lsa to‘xtang. Uzoq mashqni qismlarga bo‘ling.', premium:'Mashq taymeri va bajarilganini belgilash Premiumda.' },
  brand: 'Nutria', tagline: 'Har bir ovqatingizni nazorat qiling. Maqsadingizga erishing.',
  name: 'Ismingiz', namePlaceholder: 'Masalan: Davlatbek',
  exercise: {
    eyebrow: 'BUGUNGI QOʻSHIMCHA VAZIFA',
    title: (name: string, kcal: number) => `${name}, maqsaddan ${kcal} kkal oshdingiz.`,
    subtitle: 'Quyidagi mashqlardan BIRINI tanlab, ortiqcha kaloriyani qoplang:',
    options: {
      walk: { name: 'Yurish', note: 'Yengil temp' },
      run: { name: 'Yugurish', note: 'Taxminan 8 km/soat' },
      cycle: { name: 'Velosiped', note: 'Oʻrtacha temp' },
    },
    duration: (hours: number, minutes: number) => hours > 0
      ? `${hours} soat${minutes > 0 ? ` ${minutes} daqiqa` : ''}`
      : `${minutes} daqiqa`,
    split: 'Uzoq vazifani bir necha kunga boʻling; charchoq yoki ogʻriq boʻlsa, toʻxtang.',
    estimate: 'Vazn va tempga koʻra taxminiy hisob. Bu tibbiy tavsiya emas.',
  },
  tabs: { today: 'Bugun', add: 'Qoʻshish', history: 'Tarix', profile: 'Profil' },
  estimate: 'Natija taxminiy.', empty: 'Bugun hali ovqat qoʻshilmagan',
  retry: 'Tahlil amalga oshmadi. Qayta urinib koʻring — bu urinish kunlik limitingizdan olinmadi.',
  saved: 'Ovqat saqlandi', error: 'Xatolik yuz berdi. Qayta urinib koʻring.',
} as const;
// A single dictionary boundary keeps future Russian translations separate from views.
export const t = uz;
