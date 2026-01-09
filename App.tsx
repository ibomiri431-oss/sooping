
import React, { useState, useEffect, useRef } from 'react';
import { StoreProvider, useStore } from './store';
import { UserRole, Product } from './types';
import { ProductSlider } from './components/ProductSlider';
import { OrderBadge } from './components/OrderBadge';
import { 
  ShoppingBagIcon, 
  HomeIcon, 
  OrdersIcon, 
  AdminIcon, 
  ChevronLeftIcon,
  TrashIcon,
  SettingsIcon,
  SearchIcon,
  HeartIcon
} from './components/Icons';

const CURRENCY = 'AZN';
const CATEGORIES = ['Tümü', 'Giyim', 'Elektronik', 'Aksesuar', 'Diğer'];

const compressImage = (base64: string, maxWidth = 800, quality = 0.7): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = base64;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
  });
};

const Header = () => {
  const { setView, user, cart } = useStore();
  const [clickCount, setClickCount] = useState(0);
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const handleTitleClick = () => {
    setClickCount(prev => {
      const newCount = prev + 1;
      if (newCount >= 5) { setView('login'); return 0; }
      return newCount;
    });
  };

  useEffect(() => {
    const timer = setTimeout(() => setClickCount(0), 2000);
    return () => clearTimeout(timer);
  }, [clickCount]);

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md px-6 py-4 flex justify-between items-center border-b border-gray-100">
      <div onClick={handleTitleClick} className="cursor-default select-none">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Blood Shoop</h1>
      </div>
      <div className="flex items-center space-x-4">
        {user?.role === UserRole.ADMIN && <span className="bg-indigo-100 text-indigo-700 text-[10px] px-2 py-1 rounded-full font-bold uppercase">Yönetici</span>}
        {user?.role !== UserRole.ADMIN && (
          <div className="relative cursor-pointer" onClick={() => setView('cart')}>
            <ShoppingBagIcon className="w-6 h-6 text-gray-700" />
            {cartCount > 0 && <span className="absolute -top-2 -right-2 bg-orange-600 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white">{cartCount}</span>}
          </div>
        )}
      </div>
    </header>
  );
};

const Home = () => {
  const { products, setView, setSelectedProduct, addToCart, user, wishlist, toggleWishlist } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tümü');

  if (!user) return <Auth />;

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'Tümü' || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="px-6 py-6 space-y-6 animate-in fade-in duration-500 pb-24">
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-400"><SearchIcon /></div>
        <input type="text" placeholder="Ürün ara..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-12 pr-6 py-4 bg-white border border-gray-100 rounded-2xl shadow-sm focus:border-orange-500 transition-all text-sm font-medium" />
      </div>

      <div className="flex overflow-x-auto space-x-2 hide-scrollbar py-2">
        {CATEGORIES.map(cat => (
          <button key={cat} onClick={() => setSelectedCategory(cat)}
            className={`px-5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all border ${selectedCategory === cat ? 'bg-orange-600 text-white border-orange-600 shadow-lg' : 'bg-white text-gray-500 border-gray-100'}`}>
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-8">
        {filteredProducts.map(product => (
          <div key={product.id} className="group relative bg-white p-3 rounded-[2rem] shadow-sm border border-gray-100 flex flex-col h-full">
            <button onClick={(e) => { e.stopPropagation(); toggleWishlist(product.id); }} className={`absolute top-5 right-5 z-10 p-2 rounded-full bg-white/80 backdrop-blur-sm shadow-md transition-all ${wishlist.includes(product.id) ? 'text-red-500' : 'text-gray-300'}`}>
              <HeartIcon filled={wishlist.includes(product.id)} className="w-4 h-4" />
            </button>
            <div className="aspect-square w-full overflow-hidden rounded-2xl bg-gray-50 cursor-pointer mb-3" onClick={() => { setSelectedProduct(product); setView('product-detail'); }}>
              <img src={product.images?.[0] || 'https://via.placeholder.com/300'} alt={product.name} className="h-full w-full object-cover group-hover:scale-105 transition-transform" />
            </div>
            <div className="flex flex-col flex-1">
              <h3 className="text-xs font-semibold text-gray-700 truncate mb-1 px-1">{product.name}</h3>
              <p className="text-base font-bold text-gray-900 px-1 mb-3">{product.price.toFixed(2)} {CURRENCY}</p>
              <button onClick={() => addToCart(product)} className="mt-auto w-full bg-gray-900 text-white text-[10px] font-bold py-2.5 rounded-xl hover:bg-orange-600 active:scale-95">SEPETE EKLE</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const Wishlist = () => {
  const { products, wishlist, setView, setSelectedProduct, toggleWishlist } = useStore();
  const favoriteProducts = products.filter(p => wishlist.includes(p.id));

  if (favoriteProducts.length === 0) return (
    <div className="flex flex-col items-center justify-center h-[70vh] px-10 text-center">
      <div className="bg-gray-100 p-8 rounded-full mb-6"><HeartIcon className="w-12 h-12 text-gray-300" /></div>
      <h2 className="text-2xl font-bold text-gray-900">Favorileriniz Boş</h2>
      <button onClick={() => setView('home')} className="mt-8 px-10 py-4 bg-gray-900 text-white rounded-2xl font-bold">Keşfet</button>
    </div>
  );

  return (
    <div className="px-6 py-8 pb-32">
      <h2 className="text-2xl font-bold mb-8">Favorilerim</h2>
      <div className="grid grid-cols-2 gap-x-4 gap-y-8">
        {favoriteProducts.map(product => (
          <div key={product.id} className="group relative bg-white p-3 rounded-[2rem] shadow-sm border border-gray-100 flex flex-col h-full">
            <button onClick={() => toggleWishlist(product.id)} className="absolute top-5 right-5 z-10 p-2 rounded-full bg-white/80 text-red-500 shadow-md">
              <HeartIcon filled={true} className="w-4 h-4" />
            </button>
            <div className="aspect-square w-full overflow-hidden rounded-2xl bg-gray-50 cursor-pointer mb-3" onClick={() => { setSelectedProduct(product); setView('product-detail'); }}>
              <img src={product.images?.[0]} className="h-full w-full object-cover" />
            </div>
            <h3 className="text-xs font-semibold text-gray-700 truncate px-1">{product.name}</h3>
            <p className="text-base font-bold text-gray-900 px-1 mb-3">{product.price.toFixed(2)} {CURRENCY}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

const Cart = () => {
  const { cart, setView, removeFromCart, updateCartQuantity, placeOrder, user } = useStore();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [showCheckout, setShowCheckout] = useState(false);
  const [useBonus, setUseBonus] = useState(false);

  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const bonusAmount = useBonus ? Math.min(user?.balance || 0, subtotal) : 0;
  const total = subtotal - bonusAmount;

  if (cart.length === 0) return (
    <div className="flex flex-col items-center justify-center h-[70vh] text-center">
      <div className="bg-gray-100 p-8 rounded-full mb-6"><ShoppingBagIcon className="w-16 h-16 text-gray-300" /></div>
      <h2 className="text-2xl font-bold text-gray-900">Sepetiniz Boş</h2>
      <button onClick={() => setView('home')} className="mt-8 px-10 py-4 bg-gray-900 text-white rounded-2xl font-bold">Alışverişe Başla</button>
    </div>
  );

  return (
    <div className="px-6 py-8 pb-48">
      <h2 className="text-2xl font-bold mb-8">Sepetim</h2>
      <div className="space-y-4 mb-8">
        {cart.map(item => (
          <div key={item.id} className="flex items-center space-x-4 bg-white p-4 rounded-[2rem] border border-gray-100 shadow-sm">
            <img src={item.images?.[0]} className="w-20 h-20 rounded-2xl object-cover bg-gray-50" />
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-gray-900 text-sm truncate">{item.name}</h3>
              <p className="text-orange-600 font-black text-base">{(item.price * item.quantity).toFixed(2)} {CURRENCY}</p>
              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center bg-gray-50 rounded-xl px-2 py-1 border">
                  <button onClick={() => updateCartQuantity(item.id, item.quantity - 1)} className="w-6 h-6 font-bold">-</button>
                  <span className="px-3 font-bold text-xs">{item.quantity}</span>
                  <button onClick={() => updateCartQuantity(item.id, item.quantity + 1)} className="w-6 h-6 font-bold">+</button>
                </div>
                <button onClick={() => removeFromCart(item.id)} className="text-red-400"><TrashIcon /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {(user?.balance || 0) > 0 && (
        <div className="bg-orange-50 p-6 rounded-[2rem] border border-orange-100 flex items-center justify-between mb-8 transition-all animate-in slide-in-from-left-4">
          <div>
            <p className="text-[10px] font-bold text-orange-800 uppercase tracking-widest">Bonus Bakiyeniz</p>
            <p className="text-xl font-black text-orange-600">{user?.balance.toFixed(2)} {CURRENCY}</p>
          </div>
          <button onClick={() => setUseBonus(!useBonus)} 
            className={`px-6 py-2.5 rounded-full text-[10px] font-black tracking-widest transition-all border-2 ${useBonus ? 'bg-orange-600 text-white border-orange-600 shadow-lg scale-105' : 'bg-white text-orange-600 border-orange-200 hover:border-orange-400'}`}>
            {useBonus ? 'BONUS AKTİF' : 'BONUS KULLAN'}
          </button>
        </div>
      )}

      <div className="fixed bottom-24 left-6 right-6 p-6 bg-white/95 backdrop-blur-md border border-gray-100 rounded-[2.5rem] shadow-2xl z-40">
        <div className="space-y-2 mb-6 px-2">
          <div className="flex justify-between text-[10px] text-gray-400 font-bold uppercase tracking-widest">
            <span>Ara Toplam</span>
            <span>{subtotal.toFixed(2)} {CURRENCY}</span>
          </div>
          {bonusAmount > 0 && (
            <div className="flex justify-between text-[10px] text-green-600 font-black uppercase tracking-widest animate-in fade-in">
              <span>Hediye Bonus İndirimi</span>
              <span>-{bonusAmount.toFixed(2)} {CURRENCY}</span>
            </div>
          )}
          <div className="flex justify-between items-center pt-3 border-t border-dashed border-gray-200">
            <span className="text-gray-900 font-bold text-sm">Ödenecek Toplam</span>
            <p className="text-2xl font-black text-gray-900">{total.toFixed(2)} {CURRENCY}</p>
          </div>
        </div>
        <button onClick={() => setShowCheckout(true)} className="w-full bg-orange-600 text-white font-black py-4 rounded-2xl shadow-xl shadow-orange-100 hover:bg-orange-700 active:scale-95 transition-all uppercase tracking-widest text-xs">SİPARİŞİ TAMAMLA</button>
      </div>

      {showCheckout && (
        <div className="fixed inset-0 z-[100] bg-black/40 flex items-end justify-center backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md p-8 rounded-t-[3rem] animate-in slide-in-from-bottom-10 shadow-2xl">
            <h3 className="text-2xl font-black mb-6 text-center">Siparişi Onayla</h3>
            <p className="text-xs text-gray-400 mb-2 font-bold uppercase text-center">İletişim Numaranız</p>
            <input type="tel" placeholder="05XX XXX XX XX" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} className="w-full px-6 py-5 rounded-2xl border-2 border-gray-100 bg-gray-50 text-center text-lg font-black mb-8 focus:border-orange-500 transition-all outline-none" />
            <div className="flex space-x-4">
              <button onClick={() => setShowCheckout(false)} className="flex-1 py-4 text-gray-400 font-bold border-2 border-gray-50 rounded-2xl hover:bg-gray-50 transition-colors">Vazgeç</button>
              <button disabled={phoneNumber.length < 10} onClick={() => { placeOrder(phoneNumber, bonusAmount); setShowCheckout(false); }} className={`flex-1 py-4 font-black rounded-2xl shadow-lg transition-all ${phoneNumber.length >= 10 ? 'bg-orange-600 text-white scale-100' : 'bg-gray-100 text-gray-300 scale-95'}`}>SİPARİŞ VER</button>
            </div>
            <div className="h-6"></div>
          </div>
        </div>
      )}
    </div>
  );
};

const Settings = () => {
  const { user, logout } = useStore();
  if (!user) return null;
  return (
    <div className="px-6 py-10 animate-in slide-in-from-right-10 pb-32">
      <h2 className="text-3xl font-black mb-10">Profilim</h2>
      <div className="bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 p-8 rounded-[2.5rem] shadow-2xl shadow-indigo-100 mb-8 text-white relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl group-hover:bg-white/20 transition-all duration-700"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-purple-500/20 rounded-full -ml-12 -mb-12 blur-xl"></div>
        <div className="flex justify-between items-start mb-12 relative z-10">
          <div className="p-4 bg-white/20 rounded-2xl backdrop-blur-md border border-white/30 shadow-inner">
            <ShoppingBagIcon className="w-8 h-8" />
          </div>
          <div className="text-right">
            <span className="text-[10px] font-black tracking-[0.3em] text-indigo-100 uppercase block mb-1">PRO BONUS CARD</span>
            <div className="h-1 w-12 bg-indigo-300 rounded-full ml-auto"></div>
          </div>
        </div>
        <div className="relative z-10">
          <p className="text-[10px] font-bold text-indigo-200 uppercase tracking-widest mb-2">Toplam Hediye Bakiyeniz</p>
          <div className="flex items-baseline space-x-2">
            <p className="text-5xl font-black tracking-tighter">{user.balance.toFixed(2)}</p>
            <p className="text-xl font-bold opacity-80">{CURRENCY}</p>
          </div>
        </div>
        <div className="mt-12 flex justify-between items-end relative z-10">
          <div className="space-y-1">
            <p className="text-[9px] font-bold text-indigo-200 uppercase tracking-widest">Kullanıcı</p>
            <p className="text-sm font-black tracking-wide">{user.nickname.toUpperCase()}</p>
          </div>
          <div className="bg-white/10 px-3 py-1.5 rounded-xl backdrop-blur-sm border border-white/20">
            <span className="text-[8px] font-black uppercase tracking-widest">SİLVER MEMBER</span>
          </div>
        </div>
      </div>
      <div className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm mb-6">
        <div className="space-y-4">
          <div className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl group cursor-pointer hover:bg-gray-100 transition-colors">
            <span className="text-sm font-bold text-gray-700">Kullanıcı Kimliği</span>
            <span className="text-sm font-bold text-gray-900">@{user.nickname}</span>
          </div>
          <div className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl">
            <span className="text-sm font-bold text-gray-700">Dil Seçeneği</span>
            <span className="text-sm font-bold text-orange-600">Türkçe (AZ)</span>
          </div>
        </div>
      </div>
      <button onClick={logout} className="w-full bg-red-50 text-red-600 font-black py-5 rounded-[2rem] border border-red-100 active:scale-95 transition-all shadow-sm hover:bg-red-100">OTURUMU KAPAT</button>
    </div>
  );
};

const UserOrders = () => {
  const { orders, user, products } = useStore();
  const myOrders = orders.filter(o => o.userId === user?.nickname);
  return (
    <div className="px-6 py-8 pb-32 animate-in fade-in">
      <h2 className="text-2xl font-bold mb-8">Siparişlerim</h2>
      {myOrders.length === 0 ? (
        <div className="text-center mt-20 space-y-4">
          <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto text-gray-300"><OrdersIcon /></div>
          <p className="text-gray-400 font-medium">Henüz siparişiniz bulunmuyor.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {myOrders.map(order => (
            <div key={order.id} className="bg-white border border-gray-100 p-6 rounded-[2.5rem] shadow-sm relative overflow-hidden group">
              {order.status === 'approved' && <div className="absolute top-0 right-0 w-2 h-full bg-green-500"></div>}
              <div className="flex justify-between items-start mb-6">
                <div className="flex flex-col">
                  <span className="text-[8px] font-black text-orange-600 uppercase tracking-widest mb-1">SİPARİŞ KODU</span>
                  <div className="bg-orange-50 px-3 py-1.5 rounded-xl border border-orange-100">
                    <span className="text-lg font-black text-gray-900 tracking-[0.2em]">{order.orderCode}</span>
                  </div>
                </div>
                <OrderBadge status={order.status} />
              </div>
              <div className="space-y-3 mb-4">
                {order.items.map((item, idx) => {
                  const productRef = products.find(p => p.id === item.id);
                  return (
                    <div key={idx} className="flex justify-between text-xs items-center">
                      <div className="flex items-center space-x-3">
                        <img src={productRef?.images?.[0] || 'https://via.placeholder.com/50'} className="w-10 h-10 rounded-xl object-cover border border-gray-50" />
                        <span className="text-gray-500 font-medium">{item.quantity}x {item.name}</span>
                      </div>
                      <span className="font-bold text-gray-900">{(item.price * item.quantity).toFixed(2)} {CURRENCY}</span>
                    </div>
                  );
                })}
              </div>
              <div className="pt-4 border-t border-dashed border-gray-100 space-y-2">
                <div className="flex justify-between text-[10px] font-bold uppercase text-gray-400 tracking-wider">
                  <span>Sipariş Tutarı</span>
                  <span>{order.totalPrice.toFixed(2)} {CURRENCY}</span>
                </div>
                {order.bonusUsed > 0 && (
                  <div className="flex justify-between text-[10px] font-black uppercase text-green-600 tracking-wider">
                    <span>Bonus İndirimi</span>
                    <span>-{order.bonusUsed.toFixed(2)} {CURRENCY}</span>
                  </div>
                )}
                <div className="flex justify-between items-center text-right mt-1">
                  <p className="text-[10px] text-gray-900 font-black uppercase tracking-widest">Tahsil Edilecek</p>
                  <p className="text-xl font-black text-orange-600">{(order.totalPrice - order.bonusUsed).toFixed(2)} {CURRENCY}</p>
                </div>
                {order.status === 'approved' && (
                  <div className="mt-4 p-3 bg-green-50 rounded-xl flex items-center justify-between border border-green-100">
                    <span className="text-[9px] font-black text-green-700 uppercase tracking-widest">BU SİPARİŞTEN KAZANILAN</span>
                    <span className="text-sm font-black text-green-600">+{(order.totalPrice * 0.01).toFixed(2)} {CURRENCY}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const ProductDetail = () => {
  const { selectedProduct, setView, addToCart } = useStore();
  if (!selectedProduct) { setView('home'); return null; }
  return (
    <div className="px-6 py-8 animate-in slide-in-from-bottom-10 pb-32">
      <button onClick={() => setView('home')} className="mb-6 p-2 -ml-2 rounded-full hover:bg-gray-100 transition-colors">
        <ChevronLeftIcon className="w-6 h-6 text-gray-900" />
      </button>
      <div className="mb-8">
        <ProductSlider images={selectedProduct.images} />
      </div>
      <div className="space-y-6">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <p className="text-[10px] font-black text-orange-600 uppercase tracking-[0.2em] mb-1">{selectedProduct.category || 'GENEL'}</p>
            <h2 className="text-2xl font-black text-gray-900 leading-tight">{selectedProduct.name}</h2>
          </div>
          <div className="text-right">
            <p className="text-xl font-black text-gray-900 whitespace-nowrap">{selectedProduct.price.toFixed(2)} {CURRENCY}</p>
          </div>
        </div>
        <div className="space-y-2">
          <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Ürün Detayları</h3>
          <p className="text-gray-500 text-sm leading-relaxed">{selectedProduct.description}</p>
        </div>
        <div className="pt-4">
          <button onClick={() => { addToCart(selectedProduct); setView('cart'); }} className="w-full bg-gray-900 text-white font-black py-5 rounded-2xl shadow-2xl active:scale-95 transition-all uppercase tracking-widest text-xs">HEMEN SEPETE EKLE</button>
        </div>
      </div>
    </div>
  );
};

const AdminPanel = () => {
  const { orders, approveOrder, rejectOrder, logout, addProduct, products, deleteProduct } = useStore();
  const [activeTab, setActiveTab] = useState<'orders' | 'products'>('orders');
  const [pName, setPName] = useState('');
  const [pPrice, setPPrice] = useState('');
  const [pCategory, setPCategory] = useState('Diğer');
  const [pDesc, setPDesc] = useState('');
  const [pImages, setPImages] = useState<string[]>([]);
  const [isCompressing, setIsCompressing] = useState(false);
  const [orderSearchCode, setOrderSearchCode] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const stats = {
    totalOrders: orders.length,
    pendingOrders: orders.filter(o => o.status === 'pending').length,
    approvedRevenue: orders.filter(o => o.status === 'approved').reduce((acc, o) => acc + (o.totalPrice - o.bonusUsed), 0)
  };

  const filteredOrders = orders.filter(order => 
    order.orderCode.toLowerCase().includes(orderSearchCode.toLowerCase())
  );

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    setIsCompressing(true);
    Promise.all(Array.from(files).map((file: any) => new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = async (ev) => {
        const compressed = await compressImage(ev.target?.result as string);
        resolve(compressed);
      };
      reader.readAsDataURL(file as Blob);
    }))).then(urls => {
      setPImages(prev => [...prev, ...urls].slice(0, 4));
      setIsCompressing(false);
    });
  };

  return (
    <div className="px-6 py-8 bg-gray-50 min-h-full pb-32">
      <div className="flex items-center justify-between mb-8 bg-white p-6 rounded-[2rem] shadow-sm">
        <div><h2 className="text-xl font-black">Yönetim Paneli</h2><p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Root / Falcon</p></div>
        <button onClick={logout} className="bg-red-50 text-red-600 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border border-red-100">ÇIKIŞ</button>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-8">
        <div className="bg-white p-4 rounded-2xl text-center shadow-sm border border-gray-100"><p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest mb-1">Toplam</p><p className="text-lg font-black">{stats.totalOrders}</p></div>
        <div className="bg-white p-4 rounded-2xl text-center shadow-sm border border-orange-100"><p className="text-[8px] font-bold text-orange-400 uppercase tracking-widest mb-1">Bekleyen</p><p className="text-lg font-black text-orange-600">{stats.pendingOrders}</p></div>
        <div className="bg-white p-4 rounded-2xl text-center shadow-sm border border-indigo-100"><p className="text-[8px] font-bold text-indigo-400 uppercase tracking-widest mb-1">Net Ciro</p><p className="text-sm font-black text-indigo-600">{stats.approvedRevenue.toFixed(0)} {CURRENCY}</p></div>
      </div>

      <div className="flex space-x-2 mb-8 bg-white p-1 rounded-2xl shadow-sm border border-gray-100">
        <button onClick={() => setActiveTab('orders')} className={`flex-1 py-3 text-[10px] font-black tracking-widest rounded-xl transition-all ${activeTab === 'orders' ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-400'}`}>SİPARİŞLER</button>
        <button onClick={() => setActiveTab('products')} className={`flex-1 py-3 text-[10px] font-black tracking-widest rounded-xl transition-all ${activeTab === 'products' ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-400'}`}>ÜRÜN YÖNETİMİ</button>
      </div>

      {activeTab === 'orders' ? (
        <div className="space-y-6">
          <div className="relative mb-6">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center text-indigo-400"><SearchIcon /></div>
            <input 
              type="text" 
              placeholder="Sipariş kodu ile ara (Örn: A4B2)" 
              value={orderSearchCode} 
              onChange={(e) => setOrderSearchCode(e.target.value)}
              className="w-full pl-12 pr-6 py-4 bg-white border border-gray-200 rounded-2xl shadow-sm focus:border-indigo-500 transition-all text-sm font-bold placeholder:text-gray-300 outline-none" 
            />
          </div>
          
          {filteredOrders.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl border border-dashed text-gray-400 font-bold uppercase text-[10px] tracking-widest">
              SİPARİŞ BULUNAMADI
            </div>
          ) : (
            filteredOrders.map(order => (
              <div key={order.id} className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm transition-all hover:shadow-md animate-in slide-in-from-bottom-2">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-[10px] font-black text-gray-300 tracking-widest uppercase">KOD:</span>
                      <span className="text-sm font-black text-white bg-indigo-600 px-2 py-0.5 rounded-lg tracking-widest">{order.orderCode}</span>
                    </div>
                    <span className="text-[10px] font-black text-gray-300 tracking-widest uppercase">MÜŞTERİ: @{order.userId}</span>
                    <p className="text-sm font-black text-indigo-600 mt-0.5">{order.phoneNumber}</p>
                  </div>
                  <OrderBadge status={order.status} />
                </div>
                <div className="space-y-2 mb-4 text-[10px] text-gray-600 border-y border-dashed py-4">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center"><span className="font-medium text-gray-500">{item.quantity}x {item.name}</span><span className="font-black text-gray-900">{(item.price * item.quantity).toFixed(2)} {CURRENCY}</span></div>
                  ))}
                  <div className="pt-2 mt-2 space-y-1">
                    <div className="flex justify-between"><span>Brüt Tutar</span><span>{order.totalPrice.toFixed(2)} {CURRENCY}</span></div>
                    {order.bonusUsed > 0 && <div className="flex justify-between text-green-600 font-bold"><span>Bonus Harcaması</span><span>-{order.bonusUsed.toFixed(2)} {CURRENCY}</span></div>}
                    <div className="flex justify-between pt-2 text-gray-900 font-black text-xs"><span>Tahsil Edilecek Net</span><span className="text-lg text-orange-600">{(order.totalPrice - order.bonusUsed).toFixed(2)} {CURRENCY}</span></div>
                  </div>
                </div>
                {order.status === 'pending' && (
                  <div className="flex space-x-3">
                    <button onClick={() => approveOrder(order.id)} className="flex-1 py-3.5 bg-green-500 text-white rounded-xl font-black text-[10px] tracking-widest shadow-lg shadow-green-100 hover:bg-green-600 active:scale-95 transition-all">ONAYLA</button>
                    <button onClick={() => rejectOrder(order.id)} className="flex-1 py-3.5 bg-red-500 text-white rounded-xl font-black text-[10px] tracking-widest shadow-lg shadow-red-100 hover:bg-red-600 active:scale-95 transition-all">REDDET</button>
                  </div>
                )}
                {order.status === 'approved' && (
                  <p className="text-[8px] font-black text-center text-green-500 uppercase tracking-widest bg-green-50 py-2 rounded-lg">SİPARİŞ ONAYLANDI • BONUS TANIMLANDI</p>
                )}
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="space-y-8 animate-in slide-in-from-bottom-5">
          <form onSubmit={async (e) => { e.preventDefault(); await addProduct({ name: pName, price: parseFloat(pPrice), category: pCategory, description: pDesc, images: pImages }); setPName(''); setPPrice(''); setPDesc(''); setPImages([]); alert('Ürün Yayına Alındı!'); }} className="bg-white p-8 rounded-[2.5rem] shadow-sm space-y-4 border border-gray-100">
            <h3 className="text-center font-black text-sm uppercase tracking-widest">YENİ ÜRÜN TANIMLA</h3>
            <input type="text" placeholder="Ürün Başlığı" value={pName} onChange={e => setPName(e.target.value)} className="w-full px-5 py-4 bg-gray-50 rounded-2xl font-bold border-2 border-transparent focus:border-indigo-500 outline-none transition-all" required />
            <input type="number" placeholder={`Birim Fiyat (${CURRENCY})`} value={pPrice} onChange={e => setPPrice(e.target.value)} className="w-full px-5 py-4 bg-gray-50 rounded-2xl font-bold border-2 border-transparent focus:border-indigo-500 outline-none transition-all" required />
            <select value={pCategory} onChange={e => setPCategory(e.target.value)} className="w-full px-5 py-4 bg-gray-50 rounded-2xl font-bold border-2 border-transparent focus:border-indigo-500 outline-none transition-all appearance-none">
              {CATEGORIES.slice(1).map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <textarea placeholder="Detaylı Açıklama..." value={pDesc} onChange={e => setPDesc(e.target.value)} className="w-full px-5 py-4 bg-gray-50 rounded-2xl h-28 font-bold border-2 border-transparent focus:border-indigo-500 outline-none transition-all resize-none" required />
            <div className="space-y-3">
              <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest px-1">Görseller (Maksimum 4)</label>
              <div className="grid grid-cols-4 gap-2">
                {pImages.map((img, i) => <div key={i} className="relative aspect-square rounded-xl overflow-hidden border border-gray-100 shadow-inner"><img src={img} className="w-full h-full object-cover" /></div>)}
                {pImages.length < 4 && <button type="button" onClick={() => fileInputRef.current?.click()} className="aspect-square border-2 border-dashed border-gray-200 rounded-xl text-gray-300 font-black hover:border-indigo-300 hover:text-indigo-300 transition-all flex items-center justify-center text-xl">{isCompressing ? '...' : '+'}</button>}
              </div>
              <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" multiple className="hidden" />
            </div>
            <button type="submit" disabled={isCompressing} className="w-full bg-indigo-600 text-white font-black py-5 rounded-2xl shadow-xl hover:bg-indigo-700 active:scale-95 transition-all uppercase tracking-widest text-xs disabled:opacity-50 mt-4">ÜRÜNÜ YAYINLA</button>
          </form>
          <div className="space-y-4">
            <h3 className="font-black text-[10px] text-gray-400 px-3 uppercase tracking-widest">ENVANTER LİSTESİ</h3>
            {products.map(p => (
              <div key={p.id} className="bg-white p-4 rounded-[2rem] border border-gray-100 flex items-center space-x-4 shadow-sm">
                <img src={p.images?.[0]} className="w-14 h-14 rounded-2xl object-cover bg-gray-50" />
                <div className="flex-1 min-w-0"><p className="font-bold text-sm truncate text-gray-900">{p.name}</p><p className="text-orange-600 font-black text-xs">{p.price.toFixed(2)} {CURRENCY}</p></div>
                <button onClick={() => deleteProduct(p.id)} className="p-2.5 text-red-200 hover:text-red-500 transition-colors"><TrashIcon /></button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const Navigation = () => {
  const { view, setView, user } = useStore();
  if (!user || user.role === UserRole.ADMIN) return null;
  return (
    <nav className="fixed bottom-0 left-0 right-0 h-20 bg-white/95 backdrop-blur-md border-t border-gray-50 flex items-center justify-around px-6 z-50">
      <button onClick={() => setView('home')} className={`flex flex-col items-center space-y-1 transition-all ${view === 'home' || view === 'product-detail' ? 'text-gray-900 scale-110' : 'text-gray-300'}`}><HomeIcon className="w-6 h-6" /><span className="text-[9px] font-black uppercase tracking-widest">Mağaza</span></button>
      <button onClick={() => setView('wishlist')} className={`flex flex-col items-center space-y-1 transition-all ${view === 'wishlist' ? 'text-red-500 scale-110' : 'text-gray-300'}`}><HeartIcon className="w-6 h-6" /><span className="text-[9px] font-black uppercase tracking-widest">Favori</span></button>
      <button onClick={() => setView('user-orders')} className={`flex flex-col items-center space-y-1 transition-all ${view === 'user-orders' ? 'text-gray-900 scale-110' : 'text-gray-300'}`}><OrdersIcon className="w-6 h-6" /><span className="text-[9px] font-black uppercase tracking-widest">Sipariş</span></button>
      <button onClick={() => setView('settings')} className={`flex flex-col items-center space-y-1 transition-all ${view === 'settings' ? 'text-gray-900 scale-110' : 'text-gray-300'}`}><SettingsIcon className="w-6 h-6" /><span className="text-[9px] font-black uppercase tracking-widest">Profil</span></button>
    </nav>
  );
};

const MainContent = () => {
  const { view, user } = useStore();
  if (!user) return <Auth />;
  if (user.role === UserRole.ADMIN) return <AdminPanel />;
  if (view === 'login') return <AdminLogin />;
  switch (view) {
    case 'home': return <Home />;
    case 'wishlist': return <Wishlist />;
    case 'product-detail': return <ProductDetail />;
    case 'cart': return <Cart />;
    case 'user-orders': return <UserOrders />;
    case 'settings': return <Settings />;
    default: return <Home />;
  }
};

const Auth = () => {
  const { login, signup } = useStore();
  const [isLogin, setIsLogin] = useState(true);
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (isLogin) {
      const success = await login(nickname, password);
      if (!success) setError('Hatalı kullanıcı adı veya şifre!');
    } else {
      if (nickname.length < 3 || password.length < 4) { setError('Geçersiz bilgiler.'); return; }
      const success = await signup(nickname, password);
      if (!success) setError('Kayıt başarısız oldu.');
    }
  };
  return (
    <div className="px-8 py-12 flex flex-col items-center justify-center animate-in fade-in h-[90vh]">
      <div className="w-24 h-24 bg-orange-100 rounded-[2.5rem] flex items-center justify-center mb-10 text-orange-600 shadow-xl shadow-orange-50 animate-bounce duration-[2000ms]"><ShoppingBagIcon className="w-12 h-12" /></div>
      <h2 className="text-3xl font-black text-gray-900 mb-2 tracking-tight">{isLogin ? 'Tekrar Hoş Geldiniz' : 'Yeni Hesap Oluştur'}</h2>
      <p className="text-gray-400 text-sm mb-10 font-medium">{isLogin ? 'Alışverişe devam etmek için giriş yapın.' : 'Aramıza katılmak için formu doldurun.'}</p>
      <form onSubmit={handleSubmit} className="w-full space-y-4">
        <input type="text" placeholder="Kullanıcı Adı" value={nickname} onChange={(e) => setNickname(e.target.value)} className="w-full px-6 py-5 rounded-2xl bg-white border border-gray-100 font-bold focus:border-orange-500 transition-all shadow-sm outline-none" required />
        <input type="password" placeholder="Şifre" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-6 py-5 rounded-2xl bg-white border border-gray-100 font-bold focus:border-orange-500 transition-all shadow-sm outline-none" required />
        {error && <p className="text-xs text-red-500 font-bold px-2 animate-pulse">{error}</p>}
        <button type="submit" className="w-full bg-orange-600 text-white font-black py-5 rounded-2xl shadow-2xl shadow-orange-100 mt-6 uppercase tracking-widest text-xs active:scale-95 transition-all">{isLogin ? 'GİRİŞ YAP' : 'KAYIT OL'}</button>
      </form>
      <button onClick={() => setIsLogin(!isLogin)} className="mt-10 text-[10px] font-black text-gray-400 uppercase tracking-widest hover:text-orange-600 transition-colors">
        {isLogin ? 'Henüz hesabınız yok mu? Hemen Kaydolun' : 'Zaten bir hesabınız var mı? Giriş Yapın'}
      </button>
    </div>
  );
};

const AdminLogin = () => {
  const { login } = useStore();
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await login(nickname, password);
    if (!success) setError('Erişim reddedildi!');
  };
  return (
    <div className="px-10 py-20 flex flex-col items-center justify-center animate-in zoom-in-95">
      <div className="bg-white p-10 rounded-[3rem] shadow-2xl w-full max-w-sm text-center border border-gray-50">
        <div className="w-20 h-20 bg-indigo-50 rounded-3xl flex items-center justify-center mx-auto mb-8 text-indigo-600 shadow-inner"><AdminIcon className="w-10 h-10" /></div>
        <h2 className="text-2xl font-black mb-1 text-gray-900 tracking-tight">Root Gateway</h2>
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-10">Falcon Secure Auth</p>
        <form onSubmit={handleLogin} className="space-y-4">
          <input type="text" placeholder="Identity ID" value={nickname} onChange={(e) => setNickname(e.target.value)} className="w-full px-6 py-5 rounded-2xl border-2 border-gray-50 bg-gray-50 text-center font-black focus:border-indigo-500 transition-all outline-none" />
          <input type="password" placeholder="Master Key" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-6 py-5 rounded-2xl border-2 border-gray-50 bg-gray-50 text-center font-black focus:border-indigo-500 transition-all outline-none" />
          {error && <p className="text-xs text-red-500 font-bold animate-shake">{error}</p>}
          <button type="submit" className="w-full bg-indigo-600 text-white font-black py-5 rounded-2xl shadow-xl shadow-indigo-100 active:scale-95 transition-all uppercase tracking-widest text-xs">SİSTEME BAĞLAN</button>
        </form>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <StoreProvider>
      <div className="max-w-md mx-auto min-h-screen bg-[#fcfcfc] relative flex flex-col shadow-2xl border-x overflow-x-hidden border-gray-100">
        <Header />
        <main className="flex-1"><MainContent /></main>
        <Navigation />
      </div>
    </StoreProvider>
  );
};

export default App;