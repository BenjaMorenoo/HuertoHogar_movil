**HuertoHogar — Documentación Técnica**

Este documento describe, de forma técnica y detallada, el diseño, arquitectura y flujo de la aplicación móvil "HuertoHogar" construida con Expo / React Native. Incluye respuestas a las preguntas solicitadas, mapeo del patrón MVVM a la aplicación, alternativas de persistencia local (Room/SQLite/AsyncStorage), ejemplos de uso y pasos para demo y pruebas.

**Propósito de la aplicación**:
- **Propósito:**: Construir una tienda local-first para productos agrícolas/domésticos (HuertoHogar) que permita catálogo local, carrito, autenticación local, perfil de usuario, panel de administrador (CRUD de productos), y flujo de pedidos soportado offline por persistencia local.

**Usuarios objetivo**:
- **Cliente final:**: Personas que compran productos locales (usuario anónimo puede agregar al carrito; para pagar es necesario iniciar sesión).
- **Administrador/Trabajador:**: Usuario con credenciales de backdoor (`trabajador@huertohogar.cl` / `huertohogar!`) que puede crear/editar/eliminar productos y actualizar stock.

**Tecnologías utilizadas**
- **Framework:**: `Expo` + `React Native` (TypeScript).
- **Routing:**: `expo-router` (estructura `app/` basada en rutas).
- **Persistencia local:**: `@react-native-async-storage/async-storage` para datos primarios; helper opcional de `SQLite` implementado en `app/lib/sqlite.ts` para guardar pedidos (si está disponible el driver). No se usa Room (ver sección Room abajo).
- **Estado / MVVM:**: React Contexts (`context/auth.tsx`, `context/cart.tsx`) actúan como ViewModels; las pantallas en `app/` son las Views; los modelos de datos residen en `data/` y `app/lib/`.
- **Librerías relevantes:**: `expo-image-picker` (imágenes/avatares/productos), `react-native-safe-area-context` (safe-area insets), `lottie-react-native` (animaciones de pedido), y utilidades propias en `components/` y `components/ui/`.

**Arquitectura de la aplicación**

**Breve explicación de MVVM aplicado**
- **Modelo (Model):**: Tipos y estructuras de datos (ej.: `Product`, `User`, `Order`) y la capa de persistencia: archivos y helpers que manipulan datos con AsyncStorage y SQLite en `app/lib/` (ej.: `app/lib/products.ts`, `app/lib/sqlite.ts`).
- **Vista (View):**: Pantallas UI en `app/` y componentes en `components/` y `components/ui/` (ej.: `app/(tabs)/profile.tsx`, `app/cart.tsx`, `components/ui/product-card.tsx`).
- **ViewModel:**: Contextos y hooks que encapsulan lógica de negocio y estado compartido: `context/auth.tsx`, `context/cart.tsx`. Estos exponen funciones (ej.: `addToCart()`, `updateProfile()`, `login()`, `logout()`) y mantienen sincronía con la persistencia.

Arquitectura (diagrama ASCII simple):

  [Data Layer]
    - `app/lib/products.ts`  (persistencia productos)
    - `app/lib/sqlite.ts`    (persistencia orders opcional SQLite)
    - `@react-native-async-storage/async-storage`
           /
  [Model Types]
    - `data/products.ts` (seed/types)
           \
  [ViewModel / State]
    - `context/auth.tsx`  (AuthViewModel)
    - `context/cart.tsx`  (CartViewModel)
           |
  [View / UI]
    - `app/*.tsx` (screens)
    - `components/*` (reutilizables)

Cada View consume un ViewModel (context) para leer/actualizar estado; el ViewModel traduce acciones de la UI en operaciones sobre la capa de datos.

**Gestión de datos**

Room (¿aplicable?):
- **Respuesta:**: No se utiliza Room. Room es una librería de persistencia local para Android (parte de Android Jetpack) que funciona con SQLite y provee DAOs y entidades en Kotlin. En esta app multiplataforma (Expo/React Native) se han usado `AsyncStorage` para la mayoría de datos y un helper opcional de `SQLite` (`app/lib/sqlite.ts`) para persistir pedidos cuando el driver está disponible.
- **Por qué no Room:**: Room requiere código nativo/Kotlin y es específico de Android; con Expo (managed) preferimos soluciones JS multiplataforma (AsyncStorage/SQLite). Si se requieren garantías transaccionales y un esquema SQL robusto en Android nativo, Room sería apropiado al migrar a Bare React Native o módulo nativo.

Cómo se gestiona la persistencia en este proyecto:
- **AsyncStorage:**: Llaves usadas (ejemplos):
  - `@huertohogar_products_v1` — productos persistidos y seed inicial.
  - `@huertohogar_cart_v1` — contenido del carrito.
  - `@huertohogar_users_v1` — usuarios locales.
  - `@huertohogar_current_user_v1` — usuario logueado actual.
  - `@huertohogar_orders_index_v1` — índices de pedidos guardados.
- **SQLite helper:**: `app/lib/sqlite.ts` implementa funciones para guardar pedidos en una tabla SQL cuando el driver está presente. Es opcional y actúa como capa de persistencia adicional.

Ejemplo conceptual equivalente a una entidad Room (Kotlin) para referencia (no usada en el proyecto):

```kotlin
@Entity(tableName = "products")
data class ProductEntity(
  @PrimaryKey val id: String,
  val name: String,
  val priceCLP: Int,
  val imageUri: String?,
  val stockKilos: Double
)

@Dao
interface ProductDao {
  @Query("SELECT * FROM products")
  fun getAll(): List<ProductEntity>

  @Insert(onConflict = OnConflictStrategy.REPLACE)
  fun upsert(product: ProductEntity)

  @Query("UPDATE products SET stockKilos = :stock WHERE id = :id")
  fun updateStock(id: String, stock: Double)
}
```

En la app actual la misma responsabilidad recae en `app/lib/products.ts` (JS/TS) que lee/escribe JSON en AsyncStorage y exporta `getProducts()`, `updateProduct()` y `addProduct()`.

**Funcionalidades principales (resumen práctico)**
- **Catalogar:**: Ver listado de productos local (pantalla Home / `app/(tabs)/index.tsx` / `app/(tabs)/explore.tsx`).
- **Detalles del producto:**: Card y modal con información y foto (`components/ui/product-card.tsx`).
- **Carrito:**: Agregar productos por kilos, persistencia local (`context/cart.tsx`, `app/cart.tsx`).
- **Checkout:**: Requiere login; al confirmar genera un pedido persistido y decrementa stock (`app/checkout.tsx` → `app/lib/products.ts`).
- **Autenticación local:**: Registro/login almacenados localmente (`context/auth.tsx`), con opción de avatar (cámara/galería) (`app/(tabs)/profile.tsx`).
- **Admin:**: Panel de administrador (`app/admin.tsx`) con backdoor (`trabajador@huertohogar.cl` / `huertohogar!`) para CRUD de productos, subir imágenes y editar `stockKilos`, `suggestedRecipe` y `sustainablePractices`.

**Ejemplo de flujo de trabajo (usuario típico)**
1. Usuario anónimo navega el catálogo (Home/Explore) y añade productos al carrito (`addToCart()` en `context/cart.tsx`).
2. Al presionar "Proceder a pagar" si no está logueado es redirigido a `'/account?next=/checkout'` (ver `app/cart.tsx` y `app/(tabs)/account.tsx`).
3. Después de iniciar sesión/registrarse la app redirige al valor `next` y el usuario vuelve a `'/checkout'`.
4. En `app/checkout.tsx` al confirmar pedido se crea un ID de pedido, se guarda en AsyncStorage y/o SQLite (`app/lib/sqlite.ts`) y se invoca `updateProduct()` para decrementar `stockKilos` de los productos comprados.
5. El carrito se limpia y se muestra animación/confirmación (Lottie / PNG animado en `app/order/[id].tsx`).

**Mapeo de funciones a archivos importantes**
- **Autenticación:**: `context/auth.tsx` — métodos `register()`, `login()`, `updateProfile()` (avatar). Archivo: `context/auth.tsx`.
- **Carrito:**: `context/cart.tsx` — `addToCart()`, `removeFromCart()`, `clearCart()`, `subtotalCLP()`.
- **Productos persistencia:**: `app/lib/products.ts` — `getProducts()`, `addProduct()`, `updateProduct()`, `deleteProduct()`.
- **Checkout:**: `app/checkout.tsx` — `confirmOrder()` que persiste el pedido y actualiza stock.
- **Admin CRUD:**: `app/admin.tsx` — añade/edita/elimina productos y usa `expo-image-picker` para imágenes.
- **Perfil/Avatar:**: `app/(tabs)/profile.tsx` — `pickFromGallery()`, `takePhoto()`, modal para previsualizar avatar.

**Dificultades encontradas y aprendizajes**
- **Persistencia híbrida:**: Mantener datos sincronizados entre AsyncStorage y una tabla SQLite opcional fue un desafío de diseño: elegimos AsyncStorage como base (por simplicidad y soporte en Expo) y SQLite para pedidos (mejor estructura relacional) cuando está disponible.
- **Multiplataforma y Room:**: Aprendimos que Room es excelente en apps nativas Android pero no encaja de forma transparente en un flujo Expo-managed; migrar a Room implicaría pasar a Bare workflow o escribir módulos nativos.
- **MVVM en React:**: MVVM se implementa naturalmente con Context + Hooks: los contexts exponen estado y métodos (ViewModel); esto mantiene las vistas simples y delega lógica de negocio fuera de UI.

Lo más interesante aprendido:
- Mantener ViewModels puros (sin UI) facilita testing y reduce efectos en vistas.
- Separar persistencia (helpers en `app/lib/`) desacopla la lógica de almacenamiento del resto de la app y facilita cambiar AsyncStorage por SQLite/Room más adelante.

**Demo y pasos para ejecutar / verificar funcionalidades clave**

Requisitos: Node.js, Git, Windows PowerShell (o terminal) y una instalación de Expo (no obligatoria, `npx expo` funciona).

Comandos (PowerShell):
```powershell
cd C:\Users\benja\Desktop\Clases\Moviles\HuertoHogar
npm install
# o si prefieres yarn
# yarn

# Iniciar Expo
npx expo start
```

Pruebas rápidas (flujo recomendando):
- **Probar avatar:**
  1. Abrir `app/(tabs)/profile.tsx` en la app.
  2. Pulsar "Cambiar foto" y elegir "Tomar foto" o "Elegir de la galería" (permite cámara/galería con `expo-image-picker`).
  3. Comprobar que la imagen se guarda (persistencia via `updateProfile()` en `context/auth.tsx`).
  4. Tocar la miniatura para abrir el modal a pantalla completa (previsualización).
- **Probar admin CRUD:**
  1. Entra en `app/admin.tsx` con las credenciales `trabajador@huertohogar.cl` / `huertohogar!`.
  2. Crear un producto con imagen desde galería o cámara.
  3. Confirmar que aparece en el catálogo (`app/(tabs)/index.tsx`) y que `stockKilos` es visible en `components/ui/product-card.tsx`.
- **Probar checkout y persistencia de stock:**
  1. Añadir producto al carrito.
  2. Proceder a pagar; iniciar sesión si se pide.
  3. Confirmar el pedido y verificar que el stock se reduce (reabrir catálogo o recargar productos).

**Problemas conocidos / sugerencias**
- **Imágenes y URIs:**: Actualmente se guardan URIs de la cámara/galería. Para mayor robustez es recomendable copiar la imagen al almacenamiento gestionado por la app (con `expo-file-system`) y almacenar esa ruta interna.
- **Sincronización entre pantallas:**: Después de confirmar un pedido, algunas pantallas pueden requerir refrescar para mostrar stock actualizado (puede añadirse un sistema de eventos o re-fetch automático al navegar).

**Conclusiones y futuras mejoras**
- **Mejoras inmediatas:**
  - Mover a una base de datos relacional local consistente (SQLite completamente) y/o migrar a Room en Android si se necesita integración nativa.
  - Implementar copia de imágenes al file system (`expo-file-system`) y caché de imágenes.
  - Añadir tests unitarios para `context/*` (jest + react-native-testing-library) y pruebas E2E.
  - Añadir sincronización con servidor (opcional) para multi-dispositivo y backup.
- **Aprendizajes:**
  - MVVM con Contexts es simple y efectivo en React Native.
  - Separar persistencia en `app/lib/` facilita cambios futuros entre AsyncStorage/SQLite.

