window.NL = {
  brands: [
    { id: 'vip', name: 'VIP', cat: 'Насіння та снеки', tag: 'Преміальне насіння, ядро, арахіс і мікс', bg: '#141414', fg: '#E9D9A6', logo: 'img/l/vip-gold-dark.svg', pack: 's-vip' },
    { id: 'hrustyk', name: 'Хрустик', cat: 'Насіння', tag: 'Веселе насіння соняшника й гарбуза', bg: '#F2C230', fg: '#141414', logo: 'img/l/khrustyk.svg', pack: 's-khrustyk', page: 'khrustyk.html' },
    { id: 'hrustunchyk', name: 'Хрустунчик', cat: 'Насіння', tag: 'Улюблене насіння соняшника', bg: '#7CC4EA', fg: '#1D2B4A', logo: 'img/l/khrustunchyk.webp', pack: 's-khrustunchyk' },
    { id: 'topchyk', name: 'Топчик', cat: 'Сухарики та грінки', tag: 'Хрусткі сухарики з яскравими смаками', bg: '#9BC243', fg: '#141414', logo: 'img/l/topchyk.svg', pack: 's-topchyk' },
    { id: 'mel', name: 'Добрий Мельник', cat: 'Макарони та борошно', tag: 'Макарони й борошно вищого ґатунку', bg: '#F1E4C3', fg: '#7A1A12', logo: 'img/l/dobryi-melnyk.svg', pack: 's-mel' },
    { id: 'nikolini', name: 'Nikolini', cat: 'Макарони', tag: 'Європейська якість за українською ціною', bg: '#0F6B3C', fg: '#FFFFFF', logo: 'img/l/nikolini.svg', pack: 's-nikolini' }
  ],
  cats: { seeds: 'Насіння', snacks: 'Сухарики та грінки', pasta: 'Макарони', flour: 'Борошно' },
  // [brand, cat, name, weight, units per block, image, on home page]
  rows: [
    ['vip','seeds','Насіння соняшника','110 г',20,'hq-vip-nasinnia'],
    ['vip','seeds','Насіння соняшника MEGA','180 г',12,'hq-vip-nasinnia',1],
    ['vip','seeds','Насіння соняшника солоне','100 г',20,'hq-vip-solone'],
    ['vip','seeds','Насіння солоне MEGA','160 г',12,'hq-vip-solone-mega'],
    ['vip','seeds','Ядро соняшника','60 г',12,'hq-vip-yadro-60g'],
    ['vip','seeds','Ядро соняшника BIG PACK','110 г',12,'hq-vip-yadro-bigpack-110g'],
    ['vip','seeds','Арахіс','60 г',12,'vip-nasinnia'],
    ['vip','seeds','VIP MIX: соняшник, гарбуз, арахіс','70 г',12,'hq-vip-mix-70g'],
    ['vip','seeds','Насіння гарбуза','40 г',12,'hq-vip-harbuz-40g'],
    ['hrustyk','seeds','Насіння соняшника','85 г',12,'khrustyk-nasinnia-85g',1],
    ['hrustyk','seeds','Насіння «Шукай гроші»','85 г',12,'khrustyk-nasinnia-85g-groshi',1],
    ['hrustyk','seeds','Насіння соняшника, −20%','150 г',12,'khrustyk-nasinnia-150g-20pct'],
    ['hrustyk','seeds','Насіння солоне','70 г',12,'khrustyk-nasinnia-solone-70g'],
    ['hrustyk','seeds','Насіння солоне','120 г',12,'khrustyk-nasinnia-solone-120g'],
    ['hrustyk','seeds','Ядро соняшника солоне','180 г',6,'khrustyk-yadro-solone-180g'],
    ['hrustyk','seeds','Насіння гарбуза','40 г',12,'khrustyk-harbuz-40g'],
    ['hrustyk','seeds','Насіння гарбуза','75 г',12,'khrustyk-harbuz-75g'],
    ['hrustunchyk','seeds','Насіння соняшника','50 г',20,'hq-khrustunchyk-50g'],
    ['hrustunchyk','seeds','Насіння соняшника','90 г',20,'hq-khrustunchyk-90g'],
    ['hrustunchyk','seeds','Насіння соняшника, −20%','125 г',20,'hq-khrustunchyk-125g-20pct'],
    ['hrustunchyk','seeds','Насіння MEGA PACK','220 г',12,'hq-khrustunchyk-mega-220g',1],
    ['topchyk','snacks','Сухарики сметана й зелень','110 г',8,'hq-topchyk-smetana-zelen-110g',1],
    ['topchyk','snacks','Сухарики холодець і хрін','110 г',8,'hq-topchyk-kholodets-khrin-110g'],
    ['topchyk','snacks','Сухарики шинка й сир','110 г',12,'topchyk-shynka-syr-110g'],
    ['topchyk','snacks','Сухарики бекон','110 г',12,'hq-topchyk-bekon-110g',1],
    ['topchyk','snacks','Сухарики шинка й сир','75 г',12,'topchyk-shynka-syr-75g-black'],
    ['topchyk','snacks','Сухарики краб','75 г',12,'topchyk-krab-75g-black'],
    ['topchyk','snacks','Грінки холодець і хрін','75 г',12,'topchyk-hrinky-kholodets-khrin-75g'],
    ['topchyk','snacks','Сухарики сметана й зелень','35 г',12,'hq-topchyk-smetana-zelen-35g'],
    ['topchyk','snacks','Сухарики холодець і хрін','35 г',12,'hq-topchyk-kholodets-khrin-35g'],
    ['topchyk','snacks','Сухарики шинка й сир','35 г',12,'hq-topchyk-shynka-syr-35g'],
    ['topchyk','snacks','Сухарики краб','35 г',12,'hq-topchyk-krab-35g'],
    ['mel','pasta','Вермішель','0,9 кг',10,'dm-vermishel'],
    ['mel','pasta','Перо','0,9 кг',10,'dm-pero',1],
    ['mel','pasta','Спіраль','0,9 кг',10,'dm-spiral'],
    ['mel','pasta','Грамофон','0,9 кг',10,'dm-hramofon'],
    ['mel','pasta','Пружинка','0,9 кг',10,'dm-pruzhynka'],
    ['mel','pasta','Гребінець','0,9 кг',10,'dm-hrebinets'],
    ['mel','pasta','Ріжка гладка','0,9 кг',10,'dm-rizhka-hladka'],
    ['mel','pasta','Павутинка','0,9 кг',10,'dm-pavutynka'],
    ['mel','flour','Борошно пшеничне вищого ґатунку','2 кг',6,'hq-mel-boroshno-2kg'],
    ['mel','flour','Борошно пшеничне вищого ґатунку','5 кг',2,'hq-mel-boroshno-5kg'],
    ['nikolini','pasta','Вермішель','900 г',10,'nikolini-vermishel'],
    ['nikolini','pasta','Перо','900 г',10,'nikolini-pero'],
    ['nikolini','pasta','Спіраль','900 г',10,'nikolini-spiral',1],
    ['nikolini','pasta','Грамофон','900 г',10,'nikolini-hramofon'],
    ['nikolini','pasta','Пружинка','900 г',10,'nikolini-pruzhynka'],
    ['nikolini','pasta','Гребінець','900 г',10,'nikolini-hrebinets'],
    ['nikolini','pasta','Ріжка гладка','900 г',10,'nikolini-rizhka-hladka'],
    ['nikolini','pasta','Павутинка','900 г',10,'nikolini-pavutynka']
  ]
};
NL.slug = s => String(s).toLowerCase().replace(/[^a-z0-9а-яіїєґ]+/gi, '-').replace(/^-|-$/g, '');
NL.src = v => { v = String(v || '').trim(); const g = v.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?id=)([\w-]+)/); if (g) return 'https://lh3.googleusercontent.com/d/' + g[1]; return /^https?:/.test(v) ? v : 'img/p/' + v + '.webp'; };
NL.build = () => { NL.products = NL.rows.map(r => ({ id: NL.slug(r[0] + '-' + r[2] + '-' + r[3]), brand: r[0], cat: r[1], name: r[2], w: r[3], block: r[4], img: NL.src(r[5]), top: !!r[6], price: r[7] || '' })); };
NL.build();
NL.brand = id => NL.brands.find(b => b.id === id);
