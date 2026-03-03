const products = [
    {
        id: "MELY_001",
        nombre: "Máscara de Pestañas 2 en 1",
        categoria: "Ojos",
        precio: 8500,
        imagen_url: "https://mely.com.ar/productos/mascara-de-pestanas-2-en-1/",
        imagen_src: "https://acdn-us.mitiendanube.com/stores/005/858/878/products/my812001-1-photoroom-8959865593b901e6bc17448243501414-1024-1024.webp",
        ocr_metadata: ["MELY", "Máscara", "Pestañas", "2en1", "MY812001"],
        descripcion: "Máscara de pestañas 2 en 1 para volumen y largo en un solo paso.",
        sku: "MY812001"
    },
    {
        id: "MELY_002",
        nombre: "Rubor Líquido Cute Girl",
        categoria: "Rostro",
        precio: 7800,
        imagen_url: "https://mely.com.ar/productos/rubor-liquido-cute-girl/",
        imagen_src: "https://acdn-us.mitiendanube.com/stores/005/858/878/products/my818005-montaje-cd4f98494fc15490d317448309215444-1024-1024.webp",
        ocr_metadata: ["MELY", "Rubor", "Líquido", "Cute", "Girl", "MY818005"],
        descripcion: "Rubor líquido Cute Girl con acabado natural y colores vibrantes.",
        sku: "MY818005"
    },
    {
        id: "MELY_003",
        nombre: "Delineador en Fibra Shape So Simple",
        categoria: "Ojos",
        precio: 8100,
        imagen_url: "https://mely.com.ar/productos/delineador-en-fibra-shape-so-simple/",
        imagen_src: "https://acdn-us.mitiendanube.com/stores/005/858/878/products/delineador_-89118ceb0cd7900f3c17448209541934-1024-1024.webp",
        ocr_metadata: ["MELY", "Delineador", "Fibra", "Shape", "Simple", "MY825016"],
        descripcion: "Delineador en fibra de punta fina para trazos precisos y definidos.",
        sku: "MY825016"
    },
    {
        id: "MELY_004",
        nombre: "Serum para Pestañas Revitalizante",
        categoria: "Ojos",
        precio: 7700,
        imagen_url: "https://mely.com.ar/productos/serum-para-pestanas-revitalizante/",
        imagen_src: "https://acdn-us.mitiendanube.com/stores/005/858/878/products/my812014-3-5cfda615389476401a17623531729450-1024-1024.webp",
        ocr_metadata: ["MELY", "Serum", "Pestañas", "Revitalizante", "MY812014"],
        descripcion: "Serum revitalizante y acondicionador para pestañas más largas y fuertes.",
        sku: "MY812014"
    },
    {
        id: "MELY_005",
        nombre: "Parches para el Acné",
        categoria: "Skincare",
        precio: 10400,
        imagen_url: "https://mely.com.ar/productos/parches-para-el-acne/",
        imagen_src: "https://acdn-us.mitiendanube.com/stores/005/858/878/products/my893015-1-65bdbfb60a281fa9c917619408683182-1024-1024.webp",
        ocr_metadata: ["MELY", "Parches", "Acné", "MY893015", "skincare"],
        descripcion: "Parches hidrocoloides para tratar el acné de forma efectiva y discreta.",
        sku: "MY893015"
    },
    {
        id: "MELY_006",
        nombre: "Gel Máscara Transparente Pestañas y Cejas",
        categoria: "Cejas",
        precio: 6800,
        imagen_url: "https://mely.com.ar/productos/gel-mascara-transparente/",
        imagen_src: "https://acdn-us.mitiendanube.com/stores/005/858/878/products/diseno-sin-titulo-2025-11-05t114140-773-7d693db3496c1f4e0617623537158289-1024-1024.webp",
        ocr_metadata: ["MELY", "Gel", "Máscara", "Transparente", "Pestañas", "Cejas", "MY821000"],
        descripcion: "Gel máscara transparente para fijar y dar forma a pestañas y cejas.",
        sku: "MY821000"
    },
    {
        id: "MELY_007",
        nombre: "Parches para Ojos Colágeno Reafirmante",
        categoria: "Skincare",
        precio: 4200,
        imagen_url: "https://mely.com.ar/productos/parches-para-ojos-colageno/",
        imagen_src: "https://acdn-us.mitiendanube.com/stores/005/858/878/products/my889021-f6ed5771f36382ac5817684836463268-1024-1024.webp",
        ocr_metadata: ["MELY", "Parches", "Ojos", "Colágeno", "Reafirmante", "MY889021"],
        descripcion: "Parches para ojos con colágeno reafirmante para reducir ojeras y bolsas.",
        sku: "MY889021"
    },
    {
        id: "MELY_008",
        nombre: "Bálsamo Labial Frutal",
        categoria: "Labios",
        precio: 3900,
        imagen_url: "https://mely.com.ar/productos/balsamo-labial-frutal/",
        imagen_src: "https://acdn-us.mitiendanube.com/stores/005/858/878/products/my802008-1-b2b91a9eb6483f8fd317643408600326-1024-1024.webp",
        ocr_metadata: ["MELY", "Bálsamo", "Labial", "Frutal", "MY802008"],
        descripcion: "Bálsamo labial con sabor frutal para labios hidratados y suaves.",
        sku: "MY802008"
    },
    {
        id: "MELY_009",
        nombre: "Labial Matte Lipstick High Quality",
        categoria: "Labios",
        precio: 8100,
        imagen_url: "https://mely.com.ar/productos/labial-matte-lipstick/",
        imagen_src: "https://acdn-us.mitiendanube.com/stores/005/858/878/products/diseno-sin-titulo-81-09e16404ce3e555b9917643407803579-1024-1024.webp",
        ocr_metadata: ["MELY", "Labial", "Matte", "Lipstick", "High", "Quality", "MY814011"],
        descripcion: "Labial matte de alta calidad con colores intensos y larga duración.",
        sku: "MY814011"
    },
    {
        id: "MELY_010",
        nombre: "Rubor en Barra",
        categoria: "Rostro",
        precio: 11000,
        imagen_url: "https://mely.com.ar/productos/rubor-en-barra/",
        imagen_src: "https://acdn-us.mitiendanube.com/stores/005/858/878/products/my819001-3-46eeca7c357f7ac67d17611650607745-1024-1024.webp",
        ocr_metadata: ["MELY", "Rubor", "Barra", "MY819001", "rostro"],
        descripcion: "Rubor en barra cremoso para un acabado natural y fácil de aplicar.",
        sku: "MY819001"
    },
    {
        id: "MELY_011",
        nombre: "Gel para Cejas Lovely Brows",
        categoria: "Cejas",
        precio: 7300,
        imagen_url: "https://mely.com.ar/productos/gel-para-cejas-lovely-brows/",
        imagen_src: "https://acdn-us.mitiendanube.com/stores/005/858/878/products/my816001-3-1-4840581eb19f9fba5417623539869380-1024-1024.webp",
        ocr_metadata: ["MELY", "Gel", "Cejas", "Lovely", "Brows", "MY816001"],
        descripcion: "Gel fijador para cejas Lovely Brows con color natural y larga duración.",
        sku: "MY816001"
    },
    {
        id: "MELY_012",
        nombre: "Mascarilla Facial Manzanilla y Granada",
        categoria: "Skincare",
        precio: 5000,
        imagen_url: "https://mely.com.ar/productos/mascarilla-facial-manzanilla-granada/",
        imagen_src: "https://acdn-us.mitiendanube.com/stores/005/858/878/products/diseno-sin-titulo-1497378cf09615126217684874690128-1024-1024.webp",
        ocr_metadata: ["MELY", "Mascarilla", "Facial", "Manzanilla", "Granada", "MY889003"],
        descripcion: "Mascarilla facial con extracto de manzanilla y granada para piel radiante.",
        sku: "MY889003"
    },
    {
        id: "MELY_013",
        nombre: "Polvo Compacto Love Covenant",
        categoria: "Rostro",
        precio: 17400,
        imagen_url: "https://mely.com.ar/productos/polvo-compacto-love-covenant/",
        imagen_src: "https://acdn-us.mitiendanube.com/stores/005/858/878/products/tonos-esmalte-36c2d1b83aa53fc96817636609329133-1024-1024.webp",
        ocr_metadata: ["MELY", "Polvo", "Compacto", "Love", "Covenant", "MY807001"],
        descripcion: "Polvo compacto Love Covenant para un acabado mate y natural de larga duración.",
        sku: "MY807001"
    },
    {
        id: "MELY_014",
        nombre: "Lip Gloss Choco Bar",
        categoria: "Labios",
        precio: 9000,
        imagen_url: "https://mely.com.ar/productos/lip-gloss-choco-bar-mely-my801070-wptqr/",
        imagen_src: "https://acdn-us.mitiendanube.com/stores/005/858/878/products/23-9d3b4f056b0af982dc17653078684227-1024-1024.webp",
        ocr_metadata: ["MELY", "Lip", "Gloss", "Choco", "Bar", "MY801070"],
        descripcion: "Lip gloss con aroma a chocolate, acabado brillante y color intenso.",
        sku: "MY801070"
    },
    {
        id: "MELY_015",
        nombre: "Paleta de Sombras Eyeshadow Professional",
        categoria: "Ojos",
        precio: 11700,
        imagen_url: "https://mely.com.ar/productos/paleta-de-sombras-eyeshadow/",
        imagen_src: "https://acdn-us.mitiendanube.com/stores/005/858/878/products/diseno-sin-titulo-2025-11-04t175811-666-b0929dc5ebe0d18a5217622899145242-1024-1024.webp",
        ocr_metadata: ["MELY", "Paleta", "Sombras", "Eyeshadow", "Professional", "MY826025"],
        descripcion: "Paleta profesional de sombras con tonos versátiles para todo tipo de looks.",
        sku: "MY826025"
    },
    {
        id: "MELY_016",
        nombre: "Máscara de Pestañas Summer Breeze",
        categoria: "Ojos",
        precio: 8500,
        imagen_url: "https://mely.com.ar/productos/mascara-de-pestanas-linea-summer-breeze-mely-my812021-s0een/",
        imagen_src: "https://acdn-us.mitiendanube.com/stores/005/858/878/products/my812021-1-97e9b011af33ce33c317718553604267-1024-1024.webp",
        ocr_metadata: ["MELY", "Máscara", "Pestañas", "Summer", "Breeze", "MY812021"],
        descripcion: "Máscara de pestañas línea Summer Breeze para un look fresco e impactante.",
        sku: "MY812021"
    },
    {
        id: "MELY_017",
        nombre: "Serum con Aceite de Rosas",
        categoria: "Skincare",
        precio: 11000,
        imagen_url: "https://mely.com.ar/productos/serum-con-aceite-de-rosas-mely-my890010-7ql00/",
        imagen_src: "https://acdn-us.mitiendanube.com/stores/005/858/878/products/generated-image-january-26-2026-10_34am-154c277ced65fbc67e17694345141351-1024-1024.webp",
        ocr_metadata: ["MELY", "Serum", "Aceite", "Rosas", "MY890010", "skincare"],
        descripcion: "Serum facial con aceite de rosas para una piel hidratada y luminosa.",
        sku: "MY890010"
    },
    {
        id: "MELY_018",
        nombre: "Primer en Gel",
        categoria: "Rostro",
        precio: 10900,
        imagen_url: "https://mely.com.ar/productos/primer-en-gel/",
        imagen_src: "https://acdn-us.mitiendanube.com/stores/005/858/878/products/my828002-1-579acdb7a7147c600217448304551660-1024-1024.webp",
        ocr_metadata: ["MELY", "Primer", "Gel", "MY828002", "rostro", "base"],
        descripcion: "Primer en gel para una base perfecta y duradera durante todo el día.",
        sku: "MY828002"
    },
    {
        id: "MELY_019",
        nombre: "Tinta Labial Heart Tint",
        categoria: "Labios",
        precio: 5800,
        imagen_url: "https://mely.com.ar/productos/tinta-labial-heart-tint/",
        imagen_src: "https://acdn-us.mitiendanube.com/stores/005/858/878/products/diseno-sin-titulo-2025-11-28t124323-065-b101dcbb48c289e7ad17643446114008-1024-1024.webp",
        ocr_metadata: ["MELY", "Tinta", "Labial", "Heart", "Tint", "MY832002"],
        descripcion: "Tinta labial Heart Tint con color intenso y acabado aterciopelado.",
        sku: "MY832002"
    },
    {
        id: "MELY_020",
        nombre: "Lip Oil Frutal",
        categoria: "Labios",
        precio: 7400,
        imagen_url: "https://mely.com.ar/productos/lip-oil-frutal/",
        imagen_src: "https://acdn-us.mitiendanube.com/stores/005/858/878/products/diseno-sin-titulo-2025-11-28t122313-585-f4acb5cf4a23b1878417643435009639-1024-1024.webp",
        ocr_metadata: ["MELY", "Lip", "Oil", "Frutal", "MY804004", "labios"],
        descripcion: "Aceite labial frutal para labios hidratados con un brillo natural irresistible.",
        sku: "MY804004"
    }
];

export default products;

export const categories = [...new Set(products.map(p => p.categoria))];
