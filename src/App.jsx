import React, { useState, useEffect, useRef } from 'react';
import { UploadCloud, CheckCircle2, ShoppingBag, Smartphone, Image as ImageIcon, Sparkles, ChevronDown, Info, X } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Helper for conditional tailwind classes
function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const PRODUCTS = [
  { 
    id: 'iman', 
    name: 'AMAE Hold', 
    price: '9,99', 
    image: '/iman.png', 
    desc: 'Hay recuerdos que merecen quedarse cerca.\nAMAE Hold convierte cualquier espacio en un lugar personal, manteniendo visibles esos momentos que te conectan con lo que realmente importa.\nUn gesto simple para no olvidar nunca lo esencial.',
    textStyle: 'absolute top-[75%] left-1/2 -translate-x-1/2 w-4/5 text-center text-charcoal-800 font-sans italic text-lg lg:text-xl drop-shadow-sm',
    photoStyle: 'absolute top-[48%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[45%] aspect-square object-cover mix-blend-multiply opacity-95 rounded-md',
    maxSizeMB: 5,
    minWidth: 800,
    minHeight: 800,
    cmLabel: '7 x 7 cm',
    stripeUrl: 'https://buy.stripe.com/00w9AUgpWb6yci61OA6Na00'
  },
  { 
    id: 'cuadro', 
    name: 'AMAE Frame', 
    price: '15,99', 
    image: '/cuadro.png', 
    desc: 'Algunos recuerdos no son para guardar, son para vivirlos cada día.\nAMAE Frame transforma tus momentos en presencia, en algo que forma parte de tu espacio y de tu historia.\nMás que una imagen, es un vínculo hecho visible',
    textStyle: 'absolute bottom-[10%] left-1/2 -translate-x-1/2 w-[90%] text-center text-amae-granate font-sans text-2xl drop-shadow-sm',
    photoStyle: 'absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[45%] w-[50%] aspect-[4/5] object-cover mix-blend-multiply opacity-90 shadow-inner',
    maxSizeMB: 10,
    minWidth: 1200,
    minHeight: 1500,
    cmLabel: '10 x 12,5 cm',
    stripeUrl: 'https://buy.stripe.com/7sY9AU3DacaC2Hwcte6Na01'
  },
  { 
    id: 'llavero', 
    name: 'AMAE Key', 
    price: '5,00', 
    image: '/llavero.png', 
    desc: 'Pequeño en tamaño, pero lleno de significado.\nAMAE Key es ese recuerdo que llevas contigo cada día, un vínculo que no pesa, pero acompaña siempre. Diseñado para guardar momentos, personas y emociones en algo tan cotidiano como tus llaves.',
    textStyle: 'absolute top-[80%] left-1/2 -translate-x-1/2 w-3/4 text-center text-charcoal-900 font-sans tracking-widest text-xs uppercase drop-shadow-md text-shadow-sm',
    photoStyle: 'absolute top-[45%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[28%] aspect-[3/4] object-cover mix-blend-multiply opacity-95 rounded-sm',
    maxSizeMB: 2,
    minWidth: 500,
    minHeight: 700,
    cmLabel: '4,2 x 5,9 cm',
    stripeUrl: 'https://buy.stripe.com/14A28sgpW1vYbe20Kw6Na02'
  }
];

export default function App() {
  const [selectedProduct, setSelectedProduct] = useState(PRODUCTS[0]);
  const [gifterName, setGifterName] = useState('');
  const [uploadedPhotos, setUploadedPhotos] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [nfcActivated, setNfcActivated] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  
  const [galleryImages, setGalleryImages] = useState([]);
  const [galleryVideo, setGalleryVideo] = useState(null);
  const [mainProductPhoto, setMainProductPhoto] = useState(null);
  const [mainPhotoError, setMainPhotoError] = useState('');
  
  const fileInputRef = useRef(null);
  const videoInputRef = useRef(null);
  const mainPhotoInputRef = useRef(null);

  const [motherName, setMotherName] = useState('');
  const [galleryMessage, setGalleryMessage] = useState('');
  const [userEmail, setUserEmail] = useState('');

  const [showConfigurator, setShowConfigurator] = useState(false);
  const [cookiesAccepted, setCookiesAccepted] = useState(false);
  const [showLegalModal, setShowLegalModal] = useState(null);

  const configuratorRef = useRef(null);

  const product = PRODUCTS.find(p => p.id === selectedProduct.id);

  const scrollToConfigurator = () => {
    setShowConfigurator(true);
    setTimeout(() => {
      configuratorRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const triggerUploadAnimation = () => {
    setUploading(true);
    setTimeout(() => {
      setUploading(false);
      setUploadedPhotos(true);
      if (window.innerWidth < 1024) {
        window.scrollTo({ top: configuratorRef.current?.offsetTop || 0, behavior: 'smooth' });
      }
      setTimeout(() => setNfcActivated(true), 600);
    }, 1500);
  };

  const handleDigitalImagesSelect = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    
    // Limit to 6 photos total
    if (galleryImages.length + files.length > 6) {
      alert("Solo puedes subir un máximo de 6 fotos para tu galería digital.");
      // Take only the first ones that fit
      const remainingSlots = 6 - galleryImages.length;
      if (remainingSlots <= 0) return;
      files.splice(remainingSlots);
    }

    const urls = files.map(file => URL.createObjectURL(file));
    setGalleryImages(prev => [...prev, ...urls]);
    triggerUploadAnimation();
  };

  const handleVideoSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setGalleryVideo(URL.createObjectURL(file));
    triggerUploadAnimation();
  };

  const handleMainPhotoSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setMainPhotoError('');

    // Pre-check file size
    if (file.size > selectedProduct.maxSizeMB * 1024 * 1024) {
      setMainPhotoError(`La imagen es demasiado grande. Máximo ${selectedProduct.maxSizeMB}MB.`);
      return;
    }

    // Check dimensions
    const img = new Image();
    img.src = URL.createObjectURL(file);
    img.onload = () => {
      if (img.width < selectedProduct.minWidth || img.height < selectedProduct.minHeight) {
        setMainPhotoError(`La imagen debe tener al menos ${selectedProduct.minWidth}x${selectedProduct.minHeight}px para una impresión de calidad (${selectedProduct.cmLabel}). La tuya tiene ${img.width}x${img.height}px.`);
        return;
      }
      
      setMainProductPhoto(img.src);
      triggerUploadAnimation();
    };
  };

  const handleCheckout = () => {
    setShowCheckout(true);
  };

  const renderLegalModal = () => {
    if (!showLegalModal) return null;
    let title = "";
    let content = "";
    
    if (showLegalModal === 'rgpd') {
      title = "Política RGPD";
      content = "En cumplimiento del Reglamento General de Protección de Datos (RGPD), te informamos de que tus datos serán tratados para la gestión de tu pedido y experiencia interactiva en Amae. En ningún momento venderemos tus datos a terceros.";
    } else if (showLegalModal === 'imagenes') {
      title = "Concesión de Imágenes";
      content = "Al subir archivos multimedia, concedes a Amae una licencia de carácter estrictamente momentáneo para procesar y alojar estas imágenes de forma segura en nuestro corazón digital interno. Las imágenes sólo serán accesibles mediante la interacción con el chip NFC de tu producto.";
    } else if (showLegalModal === 'privacidad') {
      title = "Política de Privacidad";
      content = "Los datos aportados sólo se usarán para entregar el producto y conformar la galería personalizada. Todas las transferencias son encriptadas. Tienes derecho a acceder, rectificar o suprimir los datos enviando un correo a privacidad@amae.es.";
    }

    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-[floatUp_0.3s_ease-out]">
        <div className="bg-amae-blanco rounded-2xl w-full max-w-lg p-8 relative shadow-2xl border border-amae-rosa">
          <button 
            onClick={() => setShowLegalModal(null)}
            className="absolute top-4 right-4 text-charcoal-800/40 hover:text-amae-granate transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
          <h3 className="text-2xl font-brand font-extrabold mb-4 text-amae-granate uppercase tracking-wide">{title}</h3>
          <p className="text-charcoal-800/80 leading-relaxed">{content}</p>
          <button 
            onClick={() => setShowLegalModal(null)}
            className="mt-8 w-full py-3 bg-amae-granate text-amae-blanco rounded-xl font-medium"
          >
            Entendido
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-amae-blanco font-sans text-charcoal-900 selection:bg-amae-rosa/30 flex flex-col relative overflow-x-hidden">
      
      {/* LANDING PAGE SECTION */}
      {!showConfigurator && (
        <main className="relative w-full min-h-screen flex flex-col items-center justify-center overflow-hidden bg-amae-blanco">
          {/* Background Image */}
          <div className="absolute inset-0 w-full h-full z-0 overflow-hidden bg-amae-rosa/20">
            <img
              className="absolute w-full h-full object-cover mix-blend-multiply opacity-80"
              src="/amae_mother_background.png" 
              alt="Amae Concept"
            />
            {/* Overlay gradient to ensure text readability */}
            <div className="absolute inset-0 bg-gradient-to-b from-amae-blanco/50 via-amae-blanco/40 to-amae-granate/60"></div>
          </div>

          <div className="relative z-10 text-center px-6 max-w-3xl flex flex-col items-center mt-[-10vh]">
            <h1 className="font-brand font-extrabold text-8xl md:text-9xl mb-6 text-amae-granate tracking-tight drop-shadow-md">
              Amae
            </h1>
            <p className="text-xl md:text-3xl text-amae-granate font-semibold mb-6 drop-shadow-sm font-sans italic">
              El refugio de la memoria
            </p>
            <div className="text-base md:text-lg text-charcoal-900 max-w-3xl mx-auto mb-12 font-medium bg-amae-blanco/70 p-6 md:p-8 rounded-3xl backdrop-blur border border-amae-blanco/60 shadow-xl text-left space-y-4">
              <p>Es esa mirada de complicidad, el abrazo que te reinicia el mundo y esa confianza ciega de que, pase lo que pase, mamá tiene la solución. Amae describe ese deseo de ser mimado y la alegría de depender de alguien que nos ama incondicionalmente.</p>
              <p>Porque no importa cuántos años cumplas, siempre habrá un lugar especial para dejarse consentir por ella. <span className="font-semibold text-amae-granate">¡Haz que hoy se sienta tan cuidada como ella te cuida a ti!</span></p>
            </div>
            
            <button 
              onClick={scrollToConfigurator}
              className="px-10 py-5 bg-amae-granate hover:bg-amae-granate/90 text-amae-blanco rounded-full font-medium text-xl flex items-center gap-3 transition-transform active:scale-95 shadow-2xl shadow-amae-granate/30"
            >
              Elige tu producto
              <ChevronDown className="w-6 h-6 animate-bounce" />
            </button>
          </div>
        </main>
      )}

      {/* CONFIGURATOR SECTION */}
      {showConfigurator && (
        <main ref={configuratorRef} className="flex flex-col lg:flex-row min-h-screen w-full relative">
          
          {/* Mobile Header (Hidden on Desktop) */}
          <div className="lg:hidden w-full px-6 pt-8 pb-2 md:px-10 z-10 relative bg-amae-blanco order-first flex flex-col gap-2">
             <button 
                onClick={() => setShowConfigurator(false)} 
                className="text-sm text-charcoal-800/40 hover:text-amae-granate self-start mb-2 font-medium"
              >
                &larr; Volver
              </button>
              <h1 className="text-4xl font-brand font-extrabold text-amae-granate flex items-center gap-2 tracking-tight">
                Amae <Sparkles className="w-6 h-6 text-amae-rosa" />
              </h1>
              <p className="text-charcoal-800/70 mt-2 font-light">Crea tu refugio de memoria. Elige el producto y nutre el corazón digital.</p>
          </div>

          {/* LEFT PANEL : Configurator */}
          <div className="w-full lg:w-5/12 xl:w-1/3 flex flex-col p-6 md:p-10 lg:p-12 border-t lg:border-t-0 lg:border-r border-amae-rosa bg-amae-blanco shadow-[20px_0_40px_-20px_rgba(0,0,0,0.03)] z-10 relative overflow-y-auto order-2 lg:order-1">
            
            {/* Header */}
            <header className="max-lg:hidden mb-10 flex flex-col gap-2">
              <button 
                onClick={() => setShowConfigurator(false)} 
                className="text-sm text-charcoal-800/40 hover:text-amae-granate self-start mb-2 font-medium"
              >
                &larr; Volver
              </button>
              <h1 className="text-4xl font-brand font-extrabold text-amae-granate flex items-center gap-2 tracking-tight">
                Amae <Sparkles className="w-6 h-6 text-amae-rosa" />
              </h1>
              <p className="text-charcoal-800/70 mt-2 font-light">Crea tu refugio de memoria. Elige el producto y nutre el corazón digital.</p>
            </header>

            {/* Step 1: Producto */}
            <section className="mb-10 animate-float-up" style={{ animationDelay: '0ms' }}>
              <div className="flex items-baseline justify-between mb-4">
                <h2 className="text-sm font-extrabold uppercase tracking-[0.2em] text-amae-granate/70 font-brand">1. Elige tu producto</h2>
              </div>
              <div className="flex flex-col gap-3">
                {PRODUCTS.map(p => (
                  <button
                    key={p.id}
                    onClick={() => {
                      setSelectedProduct(p);
                      setMainPhotoError('');
                    }}
                    className={cn(
                      "flex items-center justify-between p-4 rounded-xl border text-left transition-all duration-300",
                      selectedProduct.id === p.id 
                        ? "border-amae-granate bg-amae-rosa/10 ring-1 ring-amae-granate shadow-sm" 
                        : "border-amae-rosa/50 hover:border-amae-rosa hover:bg-amae-rosa/5"
                    )}
                  >
                    <div>
                      <div className="font-medium text-lg text-charcoal-900">{p.name}</div>
                      <div className="text-sm text-charcoal-800/60 whitespace-pre-line mt-1">{p.desc}</div>
                    </div>
                    <div className="font-sans text-xl tracking-tight text-amae-granate ml-4 shrink-0">{p.price}€</div>
                  </button>
                ))}
              </div>
            </section>

            {/* Step 2: Foto principal */}
            <section className="mb-10 animate-float-up" style={{ animationDelay: '50ms' }}>
              <div className="flex items-baseline justify-between mb-4">
                <h2 className="text-sm font-extrabold uppercase tracking-[0.2em] text-amae-granate/70 font-brand">2. Foto para tu {selectedProduct.name}</h2>
              </div>
              
              <input 
                type="file" 
                ref={mainPhotoInputRef} 
                onChange={handleMainPhotoSelect} 
                className="hidden" 
                accept="image/*" 
              />
              <button
                onClick={() => mainPhotoInputRef.current?.click()}
                className={cn(
                  "w-full flex flex-col items-center justify-center p-6 rounded-xl border-2 border-dashed transition-all duration-300 relative overflow-hidden group",
                  mainProductPhoto 
                    ? "border-amae-granate bg-amae-rosa/10" 
                    : "border-amae-rosa hover:border-amae-granate/40 bg-amae-rosa/5 hover:bg-amae-rosa/20"
                )}
              >
                {mainProductPhoto ? (
                  <div className="flex flex-col items-center gap-2">
                    <img src={mainProductPhoto} alt="Product" className="h-20 w-20 object-cover rounded shadow-md mb-2 group-hover:scale-105 transition-transform" />
                    <span className="font-medium text-amae-granate text-sm bg-amae-blanco px-3 py-1 rounded-full shadow-sm">Foto seleccionada (Click para cambiar)</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2 text-amae-granate/60 group-hover:text-amae-granate transition-colors">
                    <div className="w-12 h-12 rounded-full bg-white shadow-sm flex items-center justify-center mb-1">
                      <ImageIcon className="w-6 h-6" />
                    </div>
                    <span className="font-medium">Subir foto para imprimir</span>
                    <span className="text-xs max-w-[250px] text-center opacity-80">Recomendado: {selectedProduct.cmLabel} ({selectedProduct.minWidth}x{selectedProduct.minHeight}px) • Máx {selectedProduct.maxSizeMB}MB</span>
                  </div>
                )}
              </button>
              {mainPhotoError && (
                <p className="text-red-500 text-xs mt-2 font-medium bg-red-50 p-2 rounded">{mainPhotoError}</p>
              )}
            </section>

            {/* Step 3: Quién Regala */}
            <section className="mb-10 animate-float-up" style={{ animationDelay: '100ms' }}>
              <div className="flex items-baseline justify-between mb-4">
                <h2 className="text-sm font-extrabold uppercase tracking-[0.2em] text-amae-granate/70 font-brand">3. ¿Quién hace el regalo?</h2>
              </div>
              <div className="relative">
                <input
                  type="text"
                  maxLength={40}
                  placeholder="Ej: Tu hija Laura"
                  value={gifterName}
                  onChange={e => setGifterName(e.target.value)}
                  className="w-full px-4 py-4 rounded-xl border border-amae-rosa bg-white placeholder-charcoal-800/30 focus:outline-none focus:border-amae-granate focus:ring-1 focus:ring-amae-granate transition-all font-sans text-lg"
                />
              </div>
            </section>

            {/* Step 4: Textos de la Galería */}
            <section className="mb-10 animate-float-up" style={{ animationDelay: '150ms' }}>
              <div className="flex items-baseline justify-between mb-4">
                <h2 className="text-sm font-extrabold uppercase tracking-[0.2em] text-amae-granate/70 font-brand">4. Textos para la galería interactiva</h2>
              </div>
              <div className="flex flex-col gap-5">
                <div>
                  <label className="block text-sm font-medium text-charcoal-900 mb-2">
                    ¿Cómo se llama tu madre? <span className="text-amae-granate">*</span>
                  </label>
                  <input
                    type="text"
                    value={motherName}
                    onChange={e => setMotherName(e.target.value)}
                    placeholder="Ej: María García"
                    className="w-full px-4 py-3 rounded-xl border border-amae-rosa bg-white placeholder-charcoal-800/30 focus:outline-none focus:border-amae-granate focus:ring-1 focus:ring-amae-granate transition-all font-sans"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-charcoal-900 mb-2">
                    Escribe el mensaje que aparecerá en la galería <span className="text-amae-granate">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={galleryMessage}
                    onChange={e => setGalleryMessage(e.target.value)}
                    placeholder='Ej: "Gracias por estar siempre ahí, por cada abrazo y cada consejo. Te quiero infinito."'
                    className="w-full px-4 py-3 rounded-xl border border-amae-rosa bg-white placeholder-charcoal-800/30 focus:outline-none focus:border-amae-granate focus:ring-1 focus:ring-amae-granate transition-all font-sans resize-none"
                  />
                </div>
              </div>
            </section>

            {/* Step 5: Contenido Digital */}
            <section className="mb-12 animate-float-up" style={{ animationDelay: '200ms' }}>
              <div className="flex items-baseline mb-4">
                <h2 className="text-sm font-extrabold uppercase tracking-[0.2em] text-amae-granate/70 font-brand">5. El Corazón digital (Galería)</h2>
              </div>
              
              <div className="flex flex-col gap-4">
                {/* Upload Photos */}
                <div>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleDigitalImagesSelect} 
                    className="hidden" 
                    multiple 
                    accept="image/*" 
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className={cn(
                      "w-full flex items-center p-4 rounded-xl border-2 border-dashed transition-all duration-300 group",
                      galleryImages.length > 0
                        ? "border-green-500/30 bg-green-50/30 text-green-700 hover:bg-green-100/50" 
                        : "border-amae-rosa hover:border-amae-granate/40 bg-amae-rosa/5 hover:bg-amae-rosa/10"
                    )}
                  >
                    <div className="flex items-center gap-4 w-full">
                      <div className="w-12 h-12 rounded-full bg-white shadow-sm flex items-center justify-center shrink-0">
                        {galleryImages.length > 0 ? <CheckCircle2 className="w-6 h-6 text-green-600" /> : <ImageIcon className="w-6 h-6 text-amae-granate/60 group-hover:text-amae-granate transition-colors" />}
                      </div>
                      <div className="text-left">
                        <span className="block font-medium text-charcoal-900">Fotos de la galería</span>
                        <span className="text-sm text-charcoal-800/60">
                          {galleryImages.length > 0 ? `${galleryImages.length}/6 fotos subidas` : 'Sube hasta 6 fotos para la galería'}
                        </span>
                      </div>
                    </div>
                  </button>
                </div>

                {/* Upload Video */}
                <div>
                  <input 
                    type="file" 
                    ref={videoInputRef} 
                    onChange={handleVideoSelect} 
                    className="hidden" 
                    accept="video/*" 
                  />
                  <button
                    onClick={() => videoInputRef.current?.click()}
                    className={cn(
                      "w-full flex items-center p-4 rounded-xl border-2 border-dashed transition-all duration-300 group",
                      galleryVideo
                        ? "border-green-500/30 bg-green-50/30 text-green-700 hover:bg-green-100/50" 
                        : "border-amae-rosa hover:border-amae-granate/40 bg-amae-rosa/5 hover:bg-amae-rosa/10"
                    )}
                  >
                    <div className="flex items-center gap-4 w-full">
                      <div className="w-12 h-12 rounded-full bg-white shadow-sm flex items-center justify-center shrink-0">
                        {galleryVideo ? <CheckCircle2 className="w-6 h-6 text-green-600" /> : <UploadCloud className="w-6 h-6 text-amae-granate/60 group-hover:text-amae-granate transition-colors" />}
                      </div>
                      <div className="text-left">
                        <span className="block font-medium text-charcoal-900">Vídeo especial (Máx 1)</span>
                        <span className="text-sm text-charcoal-800/60">
                          {galleryVideo ? `1 vídeo subido (Click para cambiar)` : 'Añade un vídeo único'}
                        </span>
                      </div>
                    </div>
                  </button>
                </div>
                
                {uploading && (
                  <div className="flex flex-col items-center gap-2 mt-2">
                    <span className="font-medium text-amae-granate">Subiendo memorias...</span>
                    <div className="w-32 h-1.5 bg-amae-rosa/50 rounded-full overflow-hidden">
                      <div className="w-full h-full bg-amae-granate animate-[pulseSubtle_1s_infinite]"></div>
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Step 6: Contacto */}
            <section className="mb-6 animate-float-up" style={{ animationDelay: '250ms' }}>
              <div className="flex items-baseline mb-4">
                <h2 className="text-sm font-extrabold uppercase tracking-[0.2em] text-amae-granate/70 font-brand">6. Recibo y notificaciones</h2>
              </div>
              <div>
                <input
                  type="email"
                  value={userEmail}
                  onChange={e => setUserEmail(e.target.value)}
                  placeholder="tu@email.com"
                  className="w-full px-4 py-3 rounded-xl border border-amae-rosa bg-white placeholder-charcoal-800/30 focus:outline-none focus:border-amae-granate focus:ring-1 focus:ring-amae-granate transition-all font-sans"
                />
              </div>
            </section>

            {/* Footer actions */}
            <div className="mt-auto pt-6 border-t border-amae-rosa/50 animate-float-up" style={{ animationDelay: '300ms' }}>
              <div className="flex items-center justify-between mb-4">
                <span className="text-charcoal-800/60 font-medium">Total a pagar</span>
                <span className="text-4xl font-brand font-extrabold text-amae-granate">{product.price}€</span>
              </div>
              <button 
                onClick={handleCheckout}
                className="w-full py-4 px-6 bg-amae-granate hover:bg-amae-granate/90 text-amae-blanco rounded-xl font-medium flex items-center justify-center gap-2 transition-transform active:scale-[0.98] shadow-xl shadow-amae-granate/30"
              >
                <ShoppingBag className="w-5 h-5" />
                Finalizar Regalo
              </button>
            </div>

            {/* Footer Textos Legales */}
            <div className="mt-8 pt-4 border-t border-amae-rosa/30 text-center flex flex-wrap justify-center gap-4 text-xs text-charcoal-800/50 pb-8">
              <button onClick={() => setShowLegalModal('rgpd')} className="hover:text-amae-granate underline decoration-amae-rosa/50">RGPD</button>
              <button onClick={() => setShowLegalModal('imagenes')} className="hover:text-amae-granate underline decoration-amae-rosa/50">Imágenes momentáneas</button>
              <button onClick={() => setShowLegalModal('privacidad')} className="hover:text-amae-granate underline decoration-amae-rosa/50">Privacidad</button>
            </div>

          </div>

          {/* RIGHT PANEL : Live Preview */}
          <div className="w-full lg:w-7/12 xl:w-2/3 bg-amae-rosa/10 max-lg:bg-gradient-to-b max-lg:from-amae-blanco max-lg:to-amae-rosa/10 flex flex-col items-center justify-center p-4 md:p-12 relative min-h-[45vh] md:min-h-[50vh] lg:min-h-screen order-1 lg:order-2 overflow-hidden lg:overflow-visible">
            
            {/* Mockup Container */}
            <div className="relative w-full max-w-xl mx-auto flex items-center justify-center transition-all duration-700 ease-out">
              
              {/* Main Product Image */}
              <div className="relative w-full aspect-square md:aspect-[4/3] lg:aspect-square flex justify-center items-center rounded-2xl overflow-hidden shadow-2xl transition-all duration-500 bg-white">
                <img 
                  src={product.image} 
                  alt={product.name}
                  className="absolute inset-0 w-full h-full object-contain z-0 p-4 sm:p-8"
                  onError={(e) => {
                     // Fallback to placeholder if not found
                     e.target.style.display = 'none';
                     e.target.parentElement.innerHTML += `<div class="w-full h-full flex items-center justify-center font-sans text-amae-granate/30 text-2xl p-8 text-center bg-amae-rosa/5">Vista Previa<br/>${product.name}</div>`;
                  }}
                />
                {mainProductPhoto && (
                  <img 
                    src={mainProductPhoto} 
                    alt="Foto seleccionada del producto" 
                    className={product.photoStyle} 
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-tr from-amae-granate/5 to-transparent mix-blend-multiply z-10 pointer-events-none"></div>
              </div>

              {/* Floating NFC Mobile Device */}
              <div 
                className={cn(
                  "absolute -right-2 md:-right-8 lg:-right-20 top-1/2 -translate-y-1/2 w-40 md:w-56 drop-shadow-2xl z-30 transition-all duration-[1200ms] ease-[cubic-bezier(0.34,1.56,0.64,1)]",
                  nfcActivated ? "opacity-100 translate-x-0 scale-100" : "opacity-0 translate-x-[50px] md:translate-x-[100px] scale-90 pointer-events-none"
                )}
              >
                {/* Phone Mockup Frame */}
                <div className="relative bg-black rounded-[2.5rem] border-[6px] border-charcoal-800 shadow-2xl aspect-[9/19] overflow-hidden">
                  
                  {/* Screen Content */}
                  <div className="absolute inset-0 bg-amae-blanco flex flex-col">
                    
                    {/* Gallery App UI */}
                    <div className="h-full w-full flex flex-col animate-[floatUp_0.5s_ease-out_forwards] font-sans scrollbar-hide">
                      
                      {/* Top Header */}
                      <div className="pt-10 pb-4 px-6 bg-[#FEF9F9] shrink-0 text-center border-b border-[#F7E5E9]">
                        <div className="text-[8px] tracking-[0.25em] text-[#D84C7A] font-medium uppercase mb-1.5 flex items-center justify-center gap-1">
                          Amae 
                        </div>
                        <h2 className="font-sans text-xl tracking-tight text-amae-granate mb-0.5">
                          {motherName || 'María García'}
                        </h2>
                        <div className="text-[9px] text-charcoal-800/40 font-medium">Con todo mi amor · Refugio</div>
                      </div>
                      
                      {/* Body */}
                      <div className="flex-grow overflow-y-auto bg-[#FEF9F9] p-4 flex flex-col gap-6">
                        
                        {/* Quote Section */}
                        <div className="text-center px-1 mt-1">
                          <p className="font-sans italic text-charcoal-800/70 text-[10px] leading-relaxed mb-2 tracking-wide whitespace-pre-wrap">
                            {galleryMessage ? `"${galleryMessage}"` : '"Gracias por estar siempre ahí, por cada abrazo y cada consejo. Te quiero infinito."'}
                          </p>
                          <div className="text-[9px] text-[#D84C7A] font-medium">{gifterName ? `— ${gifterName}` : '— Tu hija Laura'}</div>
                        </div>

                        {/* Moments Section */}
                        <div>
                          <div className="text-center text-[7px] tracking-[0.25em] font-semibold text-[#BDB5B7] uppercase mb-3">Nuestra Memoria</div>
                          
                          <div className="grid grid-cols-3 grid-rows-3 gap-[2px] rounded-lg overflow-hidden">
                            {/* Large Box (Left) */}
                            <div className="col-span-2 row-span-2 bg-[#F6D0DD]/60 relative aspect-square flex flex-col justify-center items-center group overflow-hidden">
                              {galleryVideo ? (
                                <video src={galleryVideo} autoPlay loop muted playsInline className="absolute inset-0 w-full h-full object-cover z-10 transition-transform group-hover:scale-105" />
                              ) : galleryImages[0] ? (
                                <img src={galleryImages[0]} className="absolute inset-0 w-full h-full object-cover z-10 transition-transform group-hover:scale-105" />
                              ) : (
                                <div className="text-center text-[#D84C7A] text-[9px] font-medium z-0 flex flex-col items-center gap-1">
                                  <span className="text-lg">📸✨</span>
                                  Tu foto aquí
                                </div>
                              )}
                            </div>
                            <div className="col-span-1 row-span-1 bg-[#FDF0F3]/80 relative flex justify-center items-center group aspect-square">
                              {galleryImages[1] ? <img src={galleryImages[1]} className="absolute inset-0 w-full h-full object-cover z-10 transition-transform group-hover:scale-105" /> : <span className="text-sm opacity-60">📸✨</span>}
                            </div>
                            <div className="col-span-1 row-span-1 bg-[#F2C5D4]/50 relative flex justify-center items-center group aspect-square">
                              {galleryImages[2] ? <img src={galleryImages[2]} className="absolute inset-0 w-full h-full object-cover z-10 transition-transform group-hover:scale-105" /> : <span className="text-sm opacity-60">📸✨</span>}
                            </div>
                            {[3,4,5].map((idx, col) => (
                              <div key={idx} className={cn("col-span-1 row-span-1 relative flex justify-center items-center aspect-square group overflow-hidden", col % 2 === 0 ? "bg-[#FDF0F3]/80" : "bg-[#F4ACBE]/40")}>
                                {galleryImages[idx] ? <img src={galleryImages[idx]} className="absolute inset-0 w-full h-full object-cover z-10 transition-transform group-hover:scale-105" /> : <span className="text-sm opacity-60">📸✨</span>}
                              </div>
                            ))}
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>
                  
                  {/* Screen glare */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-white/20 pointer-events-none"></div>

                  {/* Dynamic Island / Notch */}
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/3 h-5 bg-black rounded-b-2xl"></div>
                </div>

                {/* Simulated NFC connection waves */}
                <div className="absolute top-1/2 -left-12 -translate-y-1/2 w-16 h-16 pointer-events-none">
                  {[...Array(3)].map((_, i) => (
                    <div 
                      key={i} 
                      className="absolute inset-0 border-2 border-amae-rosa/40 rounded-full opacity-0"
                      style={{ animation: `pulseSubtle 2s ease-out infinite ${i * 0.6}s` }}
                    ></div>
                  ))}
                </div>
              </div>
            </div>
            
            {/* Hint Text below mockup */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-amae-granate/30 text-sm tracking-wide">
              Amae • {product.name}
            </div>

          </div>
        </main>
      )}

      {/* MVP Checkout Modal Simulation */}
      {showCheckout && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-[floatUp_0.3s_ease-out]">
          <div className="bg-amae-blanco rounded-2xl w-full max-w-md p-8 relative shadow-2xl">
            <button 
              onClick={() => setShowCheckout(false)}
              className="absolute top-4 right-4 text-charcoal-800/40 hover:text-amae-granate"
            >
              <X className="w-6 h-6" />
            </button>
            <h3 className="text-3xl font-brand font-extrabold uppercase tracking-wider mb-2 text-amae-granate">¡Casi listo!</h3>
            <p className="text-charcoal-800/70 mb-6">Finaliza la compra de tu producto Amae.</p>
            
            <div className="bg-amae-rosa/10 p-4 rounded-xl mb-6 text-sm border border-amae-rosa/50">
              <div className="flex justify-between mb-2">
                <span className="font-medium text-amae-granate">{product.name}</span>
                <span className="text-amae-granate font-semibold">{product.price}€</span>
              </div>
              <div className="flex justify-between mb-2 text-charcoal-800/70">
                <span>De:</span>
                <span className="truncate max-w-[150px] text-right font-sans italic text-charcoal-900">
                  {gifterName || '(Anónimo)'}
                </span>
              </div>
              <div className="flex justify-between mb-2 text-charcoal-800/70">
                <span>Foto producto:</span>
                <span>{mainProductPhoto ? 'Cargada' : 'Pendiente'}</span>
              </div>
              <div className="flex justify-between mb-2 text-charcoal-800/70">
                <span>Galería digital:</span>
                <span>{uploadedPhotos || galleryVideo ? `Sí (${galleryImages.length} fotos${galleryVideo ? ', 1 vídeo' : ''})` : 'Pendiente'}</span>
              </div>
              <div className="border-t border-amae-rosa/40 mt-4 pt-4 flex justify-between font-semibold text-lg text-amae-granate">
                <span>Total estimado</span>
                <span>{product.price}€</span>
              </div>
            </div>

            <button 
              onClick={() => {
                if (product.stripeUrl) {
                  window.location.href = product.stripeUrl;
                } else {
                  alert("Link de pago no disponible para este producto.");
                }
              }}
              className="w-full py-3 bg-amae-granate text-amae-blanco rounded-xl font-medium"
            >
              Pasar por caja
            </button>
          </div>
        </div>
      )}

      {/* Cookies Consent Banner */}
      {!cookiesAccepted && (
        <div className="fixed bottom-0 left-0 right-0 bg-amae-blanco border-t border-amae-rosa p-4 z-50 shadow-[0_-10px_20px_rgba(0,0,0,0.02)] flex flex-col md:flex-row items-center justify-between gap-4 animate-[floatUp_0.5s_ease-out]">
          <p className="text-sm text-charcoal-800/80 flex-1 max-w-4xl font-medium">
            Utilizamos cookies propias y de terceros para entender cómo interactúas con nuestra web, mejorar de forma continua y personalizar tu experiencia con Amae. Al hacer clic en "Aceptar", consientes el uso de todas las cookies.
          </p>
          <div className="flex gap-3 shrink-0">
            <button 
              onClick={() => setCookiesAccepted(true)}
              className="px-4 py-2 border border-amae-rosa text-charcoal-800 rounded-lg hover:bg-amae-rosa/10 font-medium transition-colors"
            >
              Rechazar
            </button>
            <button 
              onClick={() => setCookiesAccepted(true)}
              className="px-6 py-2 bg-amae-granate text-amae-blanco rounded-lg font-medium hover:bg-amae-granate/90 transition-colors"
            >
              Aceptar cookies
            </button>
          </div>
        </div>
      )}

      {/* Modales Legales */}
      {renderLegalModal()}

    </div>
  );
}
