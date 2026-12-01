// სამუშაოების ფასები და თანამშრომლის ანაზღაურება (2026 წლის 24 ნოემბრის ფასების სია).
// თანამშრომელი ხელზე იღებს ფასის 60%-ს; ინდივიდუალური მეწარმის 1% გადასახადს კომპანია იხდის,
// ამიტომ თანამშრომელს ერიცხება 60% / (1 − 0.01) და გადასახადის შემდეგ ზუსტად 60% რჩება.

export const EMPLOYEE_SHARE = 0.6;
export const ENTREPRENEUR_TAX = 0.01;
export const RATES_VALID_FROM = '2026-11-24';

// price: null — ფასი ითვლება ინდივიდუალურად (კალკულატორში ხელით იწერება)
export const LABOR_RATES = [
  {
    id: 'electro', label: 'ელექტროობა', icon: '⚡',
    items: [
      { id: 'el_point', name: 'სამონტაჟო წერტილი: კოლოფის ჩასმა და კაბელის მიყვანა (შტრობის გარეშე)', unit: 'წერტილი', price: 25 },
      { id: 'el_chase_soft', name: 'შტრობა თაბაშირში, ბათქაშში (გაჯში) და სხვა რბილ მასალაში', unit: 'მეტრი', price: 8 },
      { id: 'el_chase_concrete', name: 'შტრობა ბეტონში ან ცემენტში', unit: 'მეტრი', price: 12 },
      { id: 'el_device', name: 'როზეტის ან ჩამრთველის მექანიზმის დაყენება (საბოლოო მონტაჟი)', unit: 'ცალი', price: 15 },
      { id: 'el_light_point', name: 'სანათის წერტილი ჭერზე (კაბელის დაყვანა)', unit: 'წერტილი', price: 30 },
      { id: 'el_spot', name: 'ჩაშენებული სანათის (სპოტის) დაყენება', unit: 'ცალი', price: 30 },
      { id: 'el_chandelier', name: 'ჭაღის ან დეკორატიული სანათის დაყენება', unit: 'ცალი', price: 60 },
      { id: 'el_panel_box', name: 'ფარის კორპუსის მონტაჟი (კედელში ჩაშენებით)', unit: 'ცალი', price: 100 },
      { id: 'el_panel_module', name: 'ფარის აწყობა: ავტომატი, დიფერენციალური ავტომატი, მარკირება', unit: 'მოდული', price: 25 },
      { id: 'el_appliance', name: 'საყოფაცხოვრებო ტექნიკის მიერთება (ქურა, ღუმელი, წყლის გამაცხელებელი)', unit: 'ცალი', price: 50 },
      { id: 'el_protection', name: 'ძაბვის რელე, სტაბილიზატორი ან ძაბვის ტალღისგან დამცავი', unit: 'ცალი', price: 80 },
      { id: 'el_grounding', name: 'დამიწების კონტურის მოწყობა', unit: 'ცალი', price: 500 },
      { id: 'el_callout', name: 'ელექტრიკოსის გამოძახება და დიაგნოსტიკა (კომპანიებისთვის)', unit: 'გამოძახება', price: 100 },
    ],
  },
  {
    id: 'network', label: 'ქსელი და სუსტი დენი', icon: '🌐',
    items: [
      { id: 'net_socket', name: 'ქსელის როზეტის დაყენება და დაკრიმპვა', unit: 'ცალი', price: 35 },
      { id: 'net_patch_port', name: 'პეჩ-პანელის პორტის დაკრიმპვა და მარკირება', unit: 'პორტი', price: 20 },
      { id: 'net_rack', name: 'სერვერის კარადის (რეკის) აწყობა', unit: 'ცალი', price: 350 },
      { id: 'net_ap_mount', name: 'Wi-Fi წვდომის წერტილის მონტაჟი', unit: 'ცალი', price: 100 },
      { id: 'net_wifi_config', name: 'Wi-Fi ქსელის კონფიგურაცია', unit: 'ცალი', price: 100 },
      { id: 'net_router_config', name: 'როუტერის ან სვიჩის კონფიგურაცია', unit: 'ცალი', price: 200 },
      { id: 'net_tv_mount', name: 'ტელევიზორის კედელზე დაკიდება', unit: 'ცალი', price: 100 },
    ],
  },
  {
    id: 'cctv', label: 'ვიდეოთვალთვალი', icon: '🎥',
    items: [
      { id: 'cctv_camera', name: 'კამერის მონტაჟი, მიერთება და გამართვა (კაბელი გაყვანიანად)', unit: 'ცალი', price: 150 },
      { id: 'cctv_recorder', name: 'ჩამწერის (NVR / DVR) მონტაჟი, კონფიგურაცია და ტელეფონზე მიერთება', unit: 'ცალი', price: 250 },
      { id: 'cctv_height', name: 'გარე კამერა სამ მეტრზე მაღლა — დანამატი', unit: 'ცალი', price: 50 },
    ],
  },
  {
    id: 'alarm', label: 'უსაფრთხოების სიგნალიზაცია', icon: '🚨',
    items: [
      { id: 'al_panel', name: 'სიგნალიზაციის პანელის მონტაჟი და პროგრამირება', unit: 'ცალი', price: 250 },
      { id: 'al_sensor', name: 'სენსორის (მოძრაობის, კარის, ფანჯრის) მონტაჟი', unit: 'ცალი', price: 50 },
      { id: 'al_siren', name: 'სირენის ან კლავიატურის მონტაჟი', unit: 'ცალი', price: 100 },
    ],
  },
  {
    id: 'fire', label: 'ხანძარსაწინააღმდეგო სისტემა', icon: '🔥',
    items: [
      { id: 'fire_cable', name: 'ცეცხლგამძლე კაბელის გაყვანა', unit: 'მეტრი', price: 5 },
      { id: 'fire_detector', name: 'კვამლის ან სითბოს დეტექტორის მონტაჟი', unit: 'ცალი', price: 35 },
      { id: 'fire_button', name: 'ხელის განგაშის ღილაკის ან სირენის მონტაჟი', unit: 'ცალი', price: 35 },
      { id: 'fire_panel', name: 'ხანძრის პანელის მონტაჟი და პროგრამირება', unit: 'ცალი', price: 350 },
      { id: 'fire_module', name: 'სახანძრო მოდულის დამატება', unit: 'ცალი', price: 300 },
    ],
  },
  {
    id: 'access', label: 'დომოფონი და დაშვების კონტროლი', icon: '🔐',
    items: [
      { id: 'ac_intercom', name: 'ვიდეოდომოფონის მონტაჟი (გარე პანელი და მონიტორი)', unit: 'კომპლექტი', price: 350 },
      { id: 'ac_monitor', name: 'ბინის მონიტორის მიერთება მრავალბინიან სისტემაში', unit: 'ცალი', price: 50 },
      { id: 'ac_lock', name: 'ელექტრომაგნიტური ან ელექტრომექანიკური საკეტის მონტაჟი', unit: 'ცალი', price: 250 },
      { id: 'ac_reader', name: 'ბარათის მკითხველის ან კონტროლერის მონტაჟი და დაპროგრამება', unit: 'ცალი', price: 100 },
    ],
  },
  {
    id: 'smart', label: 'ჭკვიანი სახლი', icon: '🏠',
    items: [
      { id: 'sm_relay', name: 'ჭკვიანი რელეს (Shelly ტიპის) ჩასმა არსებულ წერტილში', unit: 'ცალი', price: 100 },
      { id: 'sm_panel', name: 'ჭკვიანი პანელის მონტაჟი', unit: 'ცალი', price: 150 },
      { id: 'sm_knx_loxone', name: 'KNX და Loxone სისტემების მონტაჟი და დაპროგრამება', unit: 'პროექტი', price: null },
      { id: 'sm_program', name: 'მოწყობილობის დაპროგრამება და სისტემაში დამატება', unit: 'მოწყობილობა', price: 40 },
      { id: 'sm_lock', name: 'ჭკვიანი საკეტის მონტაჟი', unit: 'ცალი', price: 150 },
      { id: 'sm_motor', name: 'ჟალუზის ან ფარდის ძრავის მიერთება', unit: 'ცალი', price: 100 },
      { id: 'sm_scenes', name: 'სცენარების და აპლიკაციის გამართვა კლიენტთან', unit: 'საათი', price: 100 },
    ],
  },
  {
    id: 'general', label: 'ზოგადი მომსახურება', icon: '🛠',
    items: [
      { id: 'gen_hourly', name: 'არასტანდარტული სამუშაო (საათობრივი)', unit: 'საათი', price: 100 },
      { id: 'gen_emergency', name: 'ავარიული გამოძახება ღამით ან დასვენების დღეს', unit: 'გამოძახება', price: 250 },
    ],
  },
];

export const RATE_BY_ID = Object.fromEntries(
  LABOR_RATES.flatMap(g => g.items.map(it => [it.id, { ...it, groupId: g.id, groupLabel: g.label }]))
);

const round2 = n => Math.round(n * 100) / 100;

// ერთი თანხის დაშლა: კლიენტი → თანამშრომელი ხელზე → 1% → სულ ერიცხება → კომპანიას რჩება
export function splitAmount(clientAmount, share = EMPLOYEE_SHARE, tax = ENTREPRENEUR_TAX) {
  const client = Number(clientAmount) || 0;
  const net = client * share;
  const gross = net / (1 - tax);
  return {
    client: round2(client),
    employeeNet: round2(net),
    tax: round2(gross - net),
    employeeGross: round2(gross),
    company: round2(client - gross),
  };
}

// lines: [{ id, qty, price? }] — price საჭიროა მხოლოდ ინდივიდუალური ფასის სამუშაოზე
export function calcLines(lines, share = EMPLOYEE_SHARE, tax = ENTREPRENEUR_TAX) {
  const rows = [];
  for (const l of lines || []) {
    const rate = RATE_BY_ID[l.id];
    const qty = Number(l.qty) || 0;
    if (!rate || qty <= 0) continue;
    const unitPrice = rate.price != null ? rate.price : (Number(l.price) || 0);
    if (unitPrice <= 0) continue;
    rows.push({ ...rate, qty, unitPrice, ...splitAmount(unitPrice * qty, share, tax) });
  }
  const totals = splitAmount(rows.reduce((s, r) => s + r.unitPrice * r.qty, 0), share, tax);
  return { rows, totals };
}
