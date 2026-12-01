export const uz = {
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
