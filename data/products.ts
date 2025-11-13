export type Product = {
  id: string;
  sku: string;
  name: string;
  category: 'Frutas Frescas' | 'Verduras Orgánicas' | 'Productos Orgánicos' | 'Productos Lácteos' | string;
  priceCLP: number; // price per kilo or unit in CLP
  stockKilos: number;
  description: string;
  origin: string;
  organic?: boolean;
  sustainablePractices?: string[];
  suggestedRecipe?: string;
  image?: string;
};

export const PRODUCTS: Product[] = [
  
{
    id: 'FR001',
    sku: 'FR001',
    name: 'Manzanas Fuji',
    category: 'Frutas Frescas',
    priceCLP: 1200,
    stockKilos: 150,
    description:
      'Manzanas Fuji crujientes y dulces, cultivadas en el Valle del Maule. Perfectas para meriendas saludables o como ingrediente en postres. Textura firme y sabor equilibrado entre dulce y ácido.',
    origin: 'Valle del Maule',
    organic: false,
    sustainablePractices: ['Rotación de cultivos', 'Uso responsable de agua'],
    suggestedRecipe: 'Tarta de manzana rápida: cortar en láminas, añadir canela y hornear con poco azúcar.',
  },
  {
    id: 'FR002',
    sku: 'FR002',
    name: 'Naranjas Valencia',
    category: 'Frutas Frescas',
    priceCLP: 900,
    stockKilos: 200,
    description:
      'Naranjas Valencia jugosas y dulces, ideales para jugos naturales o como complemento en ensaladas. Cosechadas en zonas costeras para conservar su acidez y frescura.',
    origin: 'Región de Valparaíso',
    organic: false,
    sustainablePractices: ['Fertilización orgánica local', 'Punto de venta directo'],
    suggestedRecipe: 'Jugo natural exprimido con un toque de jengibre.',
  },
  {
    id: 'FR003',
    sku: 'FR003',
    name: 'Plátanos Cavendish',
    category: 'Frutas Frescas',
    priceCLP: 800,
    stockKilos: 250,
    description:
      'Plátanos maduros y dulces, perfectos para el desayuno o como snack energético. Estos plátanos son ricos en potasio y vitaminas, ideales para mantener una dieta equilibrada.',
    origin: 'Región Metropolitana',
    organic: false,
    sustainablePractices: ['Compostaje de residuos', 'Transporte eficiente'],
    suggestedRecipe: 'Smoothie de plátano con leche vegetal y semillas de chía.',
  },
  {
    id: 'VR001',
    sku: 'VR001',
    name: 'Zanahorias Orgánicas',
    category: 'Verduras Orgánicas',
    priceCLP: 900,
    stockKilos: 100,
    description:
      'Zanahorias crujientes cultivadas sin pesticidas en la Región de O\'Higgins. Excelente fuente de vitamina A y fibra, ideales para ensaladas, jugos o como snack saludable.',
    origin: 'Región de O\'Higgins',
    organic: true,
    sustainablePractices: ['Cultivo sin pesticidas', 'Rotación de cultivos'],
    suggestedRecipe: 'Ensalada rallada con limón y aceite de oliva.',
  },
  {
    id: 'VR002',
    sku: 'VR002',
    name: 'Espinacas Frescas',
    category: 'Verduras Orgánicas',
    priceCLP: 700,
    stockKilos: 40, // 80 bolsas de 500g
    description:
      'Espinacas frescas y nutritivas, perfectas para ensaladas y batidos verdes. Estas espinacas son cultivadas bajo prácticas orgánicas que garantizan su calidad y valor nutricional.',
    origin: 'Región del Biobío',
    organic: true,
    sustainablePractices: ['Agricultura orgánica certificada', 'Riego por goteo'],
    suggestedRecipe: 'Batido verde con espinaca, manzana y limón.',
  },
  {
    id: 'VR003',
    sku: 'VR003',
    name: 'Pimientos Tricolores',
    category: 'Verduras Orgánicas',
    priceCLP: 1500,
    stockKilos: 120,
    description:
      'Pimientos rojos, amarillos y verdes, ideales para salteados y platos coloridos. Ricos en antioxidantes y vitaminas, estos pimientos añaden un toque vibrante y saludable a cualquier receta.',
    origin: 'Región de Coquimbo',
    organic: true,
    sustainablePractices: ['Cultivo en invernadero', 'Uso de compost natural'],
    suggestedRecipe: 'Salteado de pimientos con tofu y salsa de soya.',
  },
  {
    id: 'PO001',
    sku: 'PO001',
    name: 'Miel Orgánica',
    category: 'Productos Orgánicos',
    priceCLP: 5000,
    stockKilos: 25, // 50 frascos de 500g
    description:
      'Miel pura y orgánica producida por apicultores locales. Rica en antioxidantes y con un sabor inigualable, perfecta para endulzar de manera natural tus comidas y bebidas.',
    origin: 'Región de Los Ríos',
    organic: true,
    sustainablePractices: ['Apicultura responsable', 'Protección de ecosistemas locales'],
    suggestedRecipe: 'Té de hierbas con una cucharadita de miel orgánica.',
  },
  {
    id: 'PL001',
    sku: 'PL001',
    name: 'Leche Entera Pasteurizada',
    category: 'Productos Lácteos',
    priceCLP: 1200,
    stockKilos: 100, // equivalente a 100 litros
    description:
        'Leche entera pasteurizada de vacas criadas en pastoreo libre. Rica en calcio y proteínas, ideal para el desayuno o preparación de recetas tradicionales.',
    origin: 'Región de Los Lagos',
    organic: false,
    sustainablePractices: ['Alimentación natural del ganado', 'Envases reciclables'],
    suggestedRecipe: 'Leche caliente con miel orgánica antes de dormir.',
  },
  {
    id: 'PL002',
    sku: 'PL002',
    name: 'Queso Fresco Artesanal',
    category: 'Productos Lácteos',
    priceCLP: 3500,
    stockKilos: 60,
    description:
        'Queso fresco elaborado artesanalmente con leche de vaca. Textura suave y sabor delicado, perfecto para acompañar pan amasado o ensaladas.',
    origin: 'Región de La Araucanía',
    organic: true,
    sustainablePractices: ['Producción local', 'Sin aditivos químicos'],
    suggestedRecipe: 'Ensalada de tomate con albahaca y queso fresco.',
  },
  {
    id: 'PL003',
    sku: 'PL003',
    name: 'Yogurt Natural con Probióticos',
    category: 'Productos Lácteos',
    priceCLP: 1800,
    stockKilos: 40, // 80 frascos de 500g
    description:
        'Yogurt natural sin azúcar añadido, enriquecido con probióticos. Ideal para mejorar la digestión y fortalecer el sistema inmunológico.',
    origin: 'Región del Ñuble',
    organic: true,
    sustainablePractices: ['Fermentación natural', 'Distribución local'],
    suggestedRecipe: 'Parfait de yogurt con frutas frescas y granola.',
  }


];

export const CATEGORIES = [
  'Todas',
  'Frutas Frescas',
  'Verduras Orgánicas',
  'Productos Orgánicos',
  'Productos Lácteos',
];

export default PRODUCTS;
