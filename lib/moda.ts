export type Collection = { id: string; title: string; accent: string; note: string; tone: string }

export const COLLECTIONS: Collection[] = [
  { id: 'sokak', title: 'Sokak', accent: 'stili', note: 'Beton uzerinde katmanlar, kalin taban, doygun renk.', tone: 'from-amber-200/80 to-rose-200/40' },
  { id: 'ic-giyim', title: 'Ic', accent: 'giyim', note: 'Dantel, saten, tül. Yakin plan ve yumusak isik.', tone: 'from-rose-200/80 to-neutral-200/40' },
  { id: 'cosplay', title: 'Cosplay', accent: 'modasi', note: 'Karakter dogrulugu ile dikis kalitesi arasinda.', tone: 'from-violet-200/80 to-sky-200/40' },
  { id: 'minimal', title: 'Minimal', accent: 'kombin', note: 'Tek renk, tek kesim, fazlalik yok.', tone: 'from-neutral-200/90 to-stone-300/40' },
  { id: 'gece', title: 'Gece', accent: 'kombini', note: 'Koyu parlakliklar, ince zincir, topuk.', tone: 'from-slate-300/80 to-indigo-200/40' },
  { id: 'spor', title: 'Spor', accent: 'stili', note: 'Fonksiyonel kumas, hareketli kesim.', tone: 'from-lime-200/80 to-emerald-200/40' },
]

export type Brand = { id: string; name: string; note: string }

export const BRANDS: Brand[] = [
  { id: 'atelier', name: 'Atelier Seri', note: 'El dikisi, sinirli uretim' },
  { id: 'kumas', name: 'Kumas Hane', note: 'Dokuma ve kumas tedariki' },
  { id: 'gece', name: 'Gece Atolyesi', note: 'Aksam ve gece giyim' },
  { id: 'sokak', name: 'Sokak Baski', note: 'Sokak stili, serigrafi' },
  { id: 'dantel', name: 'Dantel Odasi', note: 'Ic giyim, dantel' },
  { id: 'form', name: 'Form Studio', note: 'Spor ve aktif giyim' },
  { id: 'kose', name: 'Kose Tasarim', note: 'Minimal, zamansiz' },
  { id: 'sahne', name: 'Sahne Kostum', note: 'Cosplay ve sahne' },
]

export function byId(id: string) {
  return COLLECTIONS.find((c) => c.id === id) ?? null
}