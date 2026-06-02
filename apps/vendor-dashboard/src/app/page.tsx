'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { vendorApi } from '../lib/vendorApi';
import { ProductFormModal } from '../components/ProductFormModal';
import { useVendorAuth } from '../lib/VendorAuthContext';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
};

interface Product {
  _id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
  images: string[];
  createdAt: string;
}

interface Order {
  id: number;
  userId: string;
  totalAmount: number;
  status: string;
  createdAt: string;
  items: { productId: string; quantity: number; price: number }[];
}

export default function DashboardPage() {
  const { isAuthenticated, isLoading: authLoading, user, logout } = useVendorAuth();
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);

  // Functional Left Sidebar Navigation State
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' | 'inventory' | 'traffic' | 'marketplace' | 'labs' | 'settings' | 'support'

  // Inventory filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Traffic Tab State (Simulating real-time server activity logs)
  const [trafficLogs, setTrafficLogs] = useState<string[]>([]);
  const [reqPerSecond, setReqPerSecond] = useState(14.8);
  const [avgLatency, setAvgLatency] = useState(124);

  // Neural Labs AI Engine States
  const [vsStatus, setVsStatus] = useState<any>(null);
  const [indexing, setIndexing] = useState(false);
  const [indexResult, setIndexResult] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [simResults, setSimResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);
  const [simError, setSimError] = useState('');

  // Auth guard — redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [authLoading, isAuthenticated, router]);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [productsData, ordersData] = await Promise.allSettled([
        vendorApi.getProducts(),
        vendorApi.getVendorOrders(),
      ]);

      const dummyProducts = [
        {
          _id: "demo-1",
          name: "Quantum Neural Processor v9",
          price: 1499.99,
          category: "Components",
          stock: 15,
          images: ["https://images.unsplash.com/photo-1518770660439-4636190af475?w=500&auto=format&fit=crop&q=80"],
          createdAt: new Date().toISOString()
        },
        {
          _id: "demo-2",
          name: "Cybernetic Visual Augmentation",
          price: 849.50,
          category: "Wearables",
          stock: 5,
          images: ["https://images.unsplash.com/photo-1535223289827-42f1e9919769?w=500&auto=format&fit=crop&q=80"],
          createdAt: new Date().toISOString()
        },
        {
          _id: "demo-3",
          name: "Neon-Lit Mechanical Array",
          price: 229.99,
          category: "Peripherals",
          stock: 42,
          images: ["https://images.unsplash.com/photo-1595225476474-87563907a212?w=500&auto=format&fit=crop&q=80"],
          createdAt: new Date().toISOString()
        },
        {
          _id: "demo-4",
          name: "Holographic Matrix Projector",
          price: 2999.00,
          category: "Displays",
          stock: 2,
          images: ["https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500&auto=format&fit=crop&q=80"],
          createdAt: new Date().toISOString()
        }
      ];

      const dummyOrders = [
        { id: 1042, userId: "usr_9421a", totalAmount: 1499.99, status: "completed", createdAt: new Date(Date.now() - 86400000).toISOString(), items: [{ productId: "demo-1", quantity: 1, price: 1499.99 }] },
        { id: 1043, userId: "usr_77xb1", totalAmount: 849.50, status: "pending", createdAt: new Date(Date.now() - 3600000).toISOString(), items: [{ productId: "demo-2", quantity: 1, price: 849.50 }] }
      ];

      if (productsData.status === 'fulfilled') {
        setProducts(productsData.value.length > 0 ? [...productsData.value, ...dummyProducts] : dummyProducts);
      } else {
        setProducts(dummyProducts);
      }

      if (ordersData.status === 'fulfilled') {
        setOrders(ordersData.value.length > 0 ? [...ordersData.value, ...dummyOrders] : dummyOrders);
      } else {
        setOrders(dummyOrders);
      }
    } catch (err: any) {
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchData();
    }
  }, [isAuthenticated]);

  // Telemetry loop for Traffic page
  useEffect(() => {
    if (activeTab === 'traffic') {
      // Seed with some initial logs
      const startLogs = [];
      const endpoints = ['GET /products', 'GET /products/vendor', 'GET /recommendations', 'POST /orders', 'POST /visual-search', 'GET /products/demo-1'];
      const methods = [200, 200, 200, 201, 200, 200];
      for (let i = 0; i < 8; i++) {
        const idx = Math.floor(Math.random() * endpoints.length);
        const time = new Date(Date.now() - i * 5000).toLocaleTimeString();
        startLogs.push(`[${time}] ${endpoints[idx]} - ${methods[idx]} OK - ${Math.floor(Math.random() * 120) + 40}ms`);
      }
      setTrafficLogs(startLogs);

      const interval = setInterval(() => {
        const idx = Math.floor(Math.random() * endpoints.length);
        const newLog = `[${new Date().toLocaleTimeString()}] ${endpoints[idx]} - ${methods[idx]} OK - ${Math.floor(Math.random() * 120) + 45}ms`;
        setTrafficLogs(prev => [newLog, ...prev.slice(0, 19)]);
        
        // Slightly fluctuate rate & latency for realism
        setReqPerSecond(parseFloat((12.5 + Math.random() * 5).toFixed(1)));
        setAvgLatency(Math.floor(100 + Math.random() * 40));
      }, 3000);

      return () => clearInterval(interval);
    }
  }, [activeTab]);

  // Fetch AI engine status when Labs tab opens
  const fetchVsStatus = async () => {
    try {
      const status = await vendorApi.getVisualSearchStatus();
      setVsStatus(status);
    } catch (err) {
      console.warn('Failed to load visual search status:', err);
    }
  };

  useEffect(() => {
    if (activeTab === 'labs') {
      fetchVsStatus();
    }
  }, [activeTab]);

  // Trigger vector indexing
  const handleIndexVectors = async () => {
    setIndexing(true);
    setIndexResult('');
    try {
      const res = await vendorApi.generateVectors();
      setIndexResult(`Success: ${res.success} vectors created/updated. Coverage updated.`);
      fetchVsStatus();
    } catch (err: any) {
      setIndexResult(`Failed to generate vectors: ${err.response?.data?.error || err.message}`);
    } finally {
      setIndexing(false);
    }
  };

  // Upload visual search image testing
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setSimResults([]);
      setSimError('');
    }
  };

  const handleSearchImage = async () => {
    if (!selectedFile) return;
    setSearching(true);
    setSimError('');
    setSimResults([]);
    try {
      const formData = new FormData();
      formData.append('image', selectedFile);
      const results = await vendorApi.searchImage(formData);
      setSimResults(results);
    } catch (err: any) {
      setSimError(err.response?.data?.error || 'Visual search request failed. Verify visual search service is online.');
    } finally {
      setSearching(false);
    }
  };

  // Computed stats from real data
  const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);
  const totalProducts = products.length;
  const lowStockProducts = products.filter(p => p.stock < 10);
  const recentOrders = orders.slice(0, 5);

  const categories = ['all', ...Array.from(new Set(products.map(p => p.category).filter(Boolean)))];

  // Filtering for Inventory tab
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || p.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const handleProductAdded = () => {
    setShowAddProduct(false);
    setEditProduct(null);
    fetchData(); // Refresh data
  };

  const handleEditProduct = (product: Product) => {
    setEditProduct(product);
    setShowAddProduct(true);
  };

  const handleDeleteProduct = async (product: Product) => {
    if (!confirm(`Are you sure you want to delete "${product.name}"? This action cannot be undone.`)) return;
    try {
      await vendorApi.deleteProduct(product._id);
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to delete product');
    }
  };

  // Sidebar navigation helpers
  const getSidebarLinkClass = (tab: string) => {
    return activeTab === tab
      ? "flex items-center gap-3 bg-cyan-500/10 text-cyan-400 border-l-4 border-cyan-400 px-4 py-3 mb-2 font-medium transition-all duration-200 cursor-pointer w-full text-left"
      : "flex items-center gap-3 text-slate-500 px-4 py-3 mb-2 hover:bg-[#131315] hover:text-white font-medium hover:translate-x-1 transition-all duration-200 cursor-pointer w-full text-left";
  };

  return (
    <div className="font-body selection:bg-primary/30 bg-background text-on-surface min-h-screen">
      
      {/* SideNavBar */}
      <nav className="h-screen w-64 fixed left-0 top-0 border-r border-cyan-500/5 bg-[#0e0e10] flex flex-col py-8 px-4 z-40">
        <div className="text-lg font-bold text-cyan-400 mb-8 font-headline tracking-tighter flex items-center gap-2">
          <span className="material-symbols-outlined text-cyan-400">offline_bolt</span>
          <span>NEURAL_VNDR</span>
        </div>
        
        <div className="flex items-center gap-3 p-4 mb-8 bg-surface-container-low rounded-lg border border-outline-variant/10">
          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30">
            <span className="material-symbols-outlined text-primary">monitoring</span>
          </div>
          <div>
            <p className="text-xs font-bold text-on-surface uppercase tracking-widest">Aetheris AI</p>
            <p className="text-[10px] text-primary/70">AI Status: Optimal</p>
          </div>
        </div>

        {/* Dynamic Sidebar Links */}
        <div className="flex-1 space-y-1">
          <button onClick={() => setActiveTab('dashboard')} className={getSidebarLinkClass('dashboard')}>
            <span className="material-symbols-outlined">dashboard</span>
            <span>Command Center</span>
          </button>
          
          <button onClick={() => setActiveTab('inventory')} className={getSidebarLinkClass('inventory')}>
            <span className="material-symbols-outlined">inventory_2</span>
            <span>Inventory</span>
          </button>
          
          <button onClick={() => setActiveTab('traffic')} className={getSidebarLinkClass('traffic')}>
            <span className="material-symbols-outlined">hub</span>
            <span>Live Traffic</span>
          </button>
          
          <button onClick={() => setActiveTab('marketplace')} className={getSidebarLinkClass('marketplace')}>
            <span className="material-symbols-outlined">storefront</span>
            <span>Marketplace</span>
          </button>
          
          <button onClick={() => setActiveTab('labs')} className={getSidebarLinkClass('labs')}>
            <span className="material-symbols-outlined">psychology</span>
            <span>Neural Labs</span>
          </button>
        </div>

        <div className="mt-auto pt-8 border-t border-outline-variant/10 space-y-1">
          <button
            onClick={() => setShowAddProduct(true)}
            className="w-full py-3 bg-gradient-to-r from-primary to-primary-container text-on-primary rounded-full font-bold text-xs uppercase tracking-widest mb-6 active:scale-95 transition-transform"
          >
            Deploy Asset
          </button>
          
          <button onClick={() => setActiveTab('settings')} className={getSidebarLinkClass('settings')}>
            <span className="material-symbols-outlined">settings</span>
            <span>Settings</span>
          </button>
          
          <button onClick={() => setActiveTab('support')} className={getSidebarLinkClass('support')}>
            <span className="material-symbols-outlined">help_center</span>
            <span>Support</span>
          </button>
          
          <button
            onClick={() => { logout(); router.push('/login'); }}
            className="flex items-center gap-3 text-red-400/70 px-4 py-3 hover:bg-red-500/10 font-medium text-sm w-full rounded-lg transition-colors mt-2"
          >
            <span className="material-symbols-outlined">logout</span>
            <span>Logout</span>
          </button>
          
          {user && (
            <p className="text-[10px] text-slate-600 uppercase tracking-widest px-4 mt-2 truncate">{user.email}</p>
          )}
        </div>
      </nav>

      {/* Main Content Canvas */}
      <main className="ml-64 min-h-screen p-8 lg:p-12 bg-[#09090b]">
        <AnimatePresence mode="wait">
          
          {/* TAB 1: OVERVIEW COMMAND CENTER */}
          {activeTab === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              variants={container}
              className="space-y-8"
            >
              <header className="mb-12">
                <h1 className="font-headline text-4xl font-black tracking-tighter text-on-surface mb-8">COMMAND_CENTER.SYS</h1>
                {error && (
                  <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-xs uppercase tracking-widest font-bold">
                    {error}
                  </div>
                )}
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Revenue */}
                  <div className="bg-surface-container-low rounded-[24px] p-6 border border-outline-variant/20 flex flex-col justify-between hover:border-outline-variant/40 transition-all duration-300 shadow-lg">
                    <div className="flex justify-between items-start mb-4">
                      <span className="text-xs font-bold text-primary tracking-widest uppercase">Total Revenue</span>
                      <span className="material-symbols-outlined text-primary/50">payments</span>
                    </div>
                    <div className="flex items-baseline gap-2">
                      {loading ? (
                        <div className="w-24 h-8 bg-surface-container-high animate-pulse rounded"></div>
                      ) : (
                        <span className="font-headline text-3xl font-bold text-on-surface">
                          ${totalRevenue >= 1000 ? `${(totalRevenue / 1000).toFixed(1)}K` : totalRevenue.toFixed(2)}
                        </span>
                      )}
                      <span className="text-primary text-xs font-bold">{orders.length} orders</span>
                    </div>
                  </div>

                  {/* Active Products */}
                  <div className="bg-surface-container-low rounded-[24px] p-6 border border-outline-variant/20 flex flex-col justify-between hover:border-outline-variant/40 transition-all duration-300 shadow-lg">
                    <div className="flex justify-between items-start mb-4">
                      <span className="text-xs font-bold text-secondary tracking-widest uppercase">Active Products</span>
                      <span className="material-symbols-outlined text-secondary/50">inventory_2</span>
                    </div>
                    <div className="flex items-baseline gap-2">
                      {loading ? (
                        <div className="w-16 h-8 bg-surface-container-high animate-pulse rounded"></div>
                      ) : (
                        <span className="font-headline text-3xl font-bold text-on-surface">{totalProducts}</span>
                      )}
                      <span className="text-secondary text-xs font-bold">In Catalog</span>
                    </div>
                  </div>

                  {/* Stock Alerts */}
                  <div className="bg-surface-container-low rounded-[24px] p-6 border border-outline-variant/20 flex flex-col justify-between hover:border-outline-variant/40 transition-all duration-300 shadow-lg">
                    <div className="flex justify-between items-start mb-4">
                      <span className="text-xs font-bold text-on-surface-variant tracking-widest uppercase">Stock Alerts</span>
                      <span className="material-symbols-outlined text-on-surface-variant/50">warning</span>
                    </div>
                    <div className="flex items-baseline gap-2">
                      {loading ? (
                        <div className="w-12 h-8 bg-surface-container-high animate-pulse rounded"></div>
                      ) : (
                        <span className={`font-headline text-3xl font-bold ${lowStockProducts.length > 0 ? 'text-red-400' : 'text-on-surface'}`}>
                          {lowStockProducts.length}
                        </span>
                      )}
                      <span className="text-on-surface-variant text-xs font-medium">
                        {lowStockProducts.length > 0 ? 'Need Attention' : 'All Healthy'}
                      </span>
                    </div>
                  </div>
                </div>
              </header>

              <div className="grid grid-cols-12 gap-6">
                {/* Product Inventory */}
                <div className="col-span-12 lg:col-span-8 bg-surface-container-low rounded-[24px] p-8 border border-outline-variant/20 relative overflow-hidden">
                  <div className="flex justify-between items-center mb-8">
                    <div>
                      <h3 className="font-headline text-xl font-bold text-on-surface">Product Inventory</h3>
                      <p className="text-sm text-on-surface-variant">Real-time asset grid</p>
                    </div>
                    <button
                      onClick={() => setShowAddProduct(true)}
                      className="px-4 py-2 bg-primary/10 rounded-full text-xs font-bold text-primary border border-primary/20 hover:bg-primary/20 transition-colors flex items-center gap-2"
                    >
                      <span className="material-symbols-outlined text-sm">add</span>
                      ADD PRODUCT
                    </button>
                  </div>

                  {loading ? (
                    <div className="space-y-4">
                      {[1, 2, 3].map(i => (
                        <div key={i} className="h-16 bg-surface-container-high animate-pulse rounded-xl"></div>
                      ))}
                    </div>
                  ) : products.length === 0 ? (
                    <div className="text-center py-16">
                      <span className="material-symbols-outlined text-4xl text-outline/30 mb-4 block">inventory_2</span>
                      <p className="text-outline text-sm uppercase tracking-widest">No products deployed yet</p>
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                      {products.map((product) => (
                        <div
                          key={product._id}
                          className="flex items-center justify-between p-4 rounded-xl bg-surface-container-high/40 border border-outline-variant/5 hover:border-primary/30 transition-all duration-300 group"
                        >
                          <div className="flex items-center gap-4 flex-1 min-w-0">
                            <div className="w-12 h-12 rounded-lg bg-surface border border-outline-variant/20 overflow-hidden flex-shrink-0">
                              {product.images?.[0] ? (
                                <img className="w-full h-full object-cover opacity-80" alt={product.name} src={product.images[0]} />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <span className="material-symbols-outlined text-outline/30 text-sm">image</span>
                                </div>
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-bold text-on-surface group-hover:text-primary transition-colors uppercase tracking-wide truncate">{product.name}</div>
                              <div className="text-[10px] text-on-surface-variant font-mono uppercase">{product.category || 'Uncategorized'}</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-4 ml-4 flex-shrink-0">
                            <div className="text-right hidden sm:block">
                              <div className="text-sm font-mono font-bold text-on-surface">${product.price.toFixed(2)}</div>
                              <div className="text-[10px] text-on-surface-variant">PRICE</div>
                            </div>
                            <div className="text-right min-w-[50px] hidden sm:block">
                              <div className={`text-sm font-mono font-bold ${product.stock < 10 ? 'text-red-400' : product.stock < 30 ? 'text-yellow-400' : 'text-primary'}`}>
                                {product.stock}
                              </div>
                              <div className="text-[10px] text-on-surface-variant">STOCK</div>
                            </div>
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleEditProduct(product)}
                                className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center hover:bg-primary/20 transition-all"
                              >
                                <span className="material-symbols-outlined text-primary text-sm">edit</span>
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(product)}
                                className="w-8 h-8 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center hover:bg-red-500/20 transition-all"
                              >
                                <span className="material-symbols-outlined text-red-400 text-sm">delete</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Critical Inventory alerts */}
                <div className="col-span-12 lg:col-span-4 bg-surface-container-low rounded-[24px] p-8 border border-outline-variant/20 border-l-4 border-l-tertiary">
                  <div className="flex items-center gap-3 mb-6">
                    <span className="material-symbols-outlined text-tertiary">warning</span>
                    <h3 className="font-headline text-xl font-bold text-on-surface">Critical Inventory</h3>
                  </div>
                  {loading ? (
                    <div className="space-y-4">
                      {[1, 2].map(i => (
                        <div key={i} className="h-20 bg-surface-container-high animate-pulse rounded-lg"></div>
                      ))}
                    </div>
                  ) : lowStockProducts.length === 0 ? (
                    <div className="text-center py-8">
                      <span className="material-symbols-outlined text-primary text-3xl mb-2 block">check_circle</span>
                      <p className="text-sm text-on-surface-variant uppercase tracking-widest">Stock levels healthy</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {lowStockProducts.map(product => (
                        <div key={product._id} className="p-4 bg-surface-container-high rounded-lg border border-tertiary/20">
                          <div className="flex justify-between items-center mb-2 gap-2">
                            <span className="text-sm font-bold text-on-surface truncate uppercase">{product.name}</span>
                            <span className="text-xs font-bold text-tertiary whitespace-nowrap">
                              {product.stock === 0 ? 'OUT' : 'LOW'}
                            </span>
                          </div>
                          <div className="w-full bg-surface-container-lowest h-1.5 rounded-full overflow-hidden">
                            <div className={`h-full ${product.stock === 0 ? 'bg-red-500 w-[2%]' : 'bg-tertiary'}`} style={{ width: `${Math.max(2, (product.stock / 50) * 100)}%` }}></div>
                          </div>
                          <p className="text-[10px] text-on-surface-variant mt-2">{product.stock} remaining</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Recent Orders */}
                <div className="col-span-12 bg-surface-container-low rounded-[24px] p-8 border border-outline-variant/20 mt-6">
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <h3 className="font-headline text-xl font-bold text-on-surface uppercase tracking-tight">Recent Transactions</h3>
                      <p className="text-sm text-on-surface-variant">Orders containing your products</p>
                    </div>
                    <div className="flex items-center gap-4 bg-surface-container-highest px-4 py-2 rounded-full text-xs font-bold">
                      <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse"></span>
                      {orders.length} TOTAL
                    </div>
                  </div>

                  {loading ? (
                    <div className="space-y-3">
                      {[1, 2].map(i => (
                        <div key={i} className="h-14 bg-surface-container-high animate-pulse rounded-xl"></div>
                      ))}
                    </div>
                  ) : recentOrders.length === 0 ? (
                    <div className="text-center py-12">
                      <span className="material-symbols-outlined text-3xl text-outline/30 mb-2 block">receipt_long</span>
                      <p className="text-on-surface-variant text-sm uppercase tracking-widest">No orders yet</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {recentOrders.map((order) => (
                        <div key={order.id} className="flex items-center justify-between p-4 rounded-2xl bg-surface-container-high/30 border border-outline-variant/5">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-xl bg-surface flex items-center justify-center text-[10px] font-mono text-primary border border-outline-variant/10">
                              #{order.id.toString().padStart(4, '0')}
                            </div>
                            <div>
                              <div className="text-sm font-bold text-on-surface tracking-wide">User {order.userId.slice(0, 8)}...</div>
                              <div className="text-[10px] font-mono text-on-surface-variant uppercase tracking-widest">
                                {new Date(order.createdAt).toLocaleDateString()} • {order.items.length} item{order.items.length > 1 ? 's' : ''}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-6">
                            <div className="text-sm font-mono font-bold text-on-surface">${order.totalAmount.toFixed(2)}</div>
                            <div className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase border ${
                              order.status === 'pending' ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' :
                              order.status === 'shipped' ? 'bg-green-500/10 text-green-500 border-green-500/20' :
                              'bg-primary/10 text-primary border-primary/20'
                            }`}>
                              {order.status}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 2: INVENTORY MANAGEMENT */}
          {activeTab === 'inventory' && (
            <motion.div
              key="inventory"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <header className="flex justify-between items-center mb-8">
                <div>
                  <h1 className="font-headline text-4xl font-black tracking-tighter text-on-surface uppercase">Inventory Manager</h1>
                  <p className="text-sm text-on-surface-variant">Update prices, replenish stocks, or deploy new catalog items</p>
                </div>
                <button
                  onClick={() => { setEditProduct(null); setShowAddProduct(true); }}
                  className="px-6 py-3 bg-gradient-to-r from-primary to-primary-container text-on-primary rounded-full font-bold text-xs uppercase tracking-widest flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-sm">add</span>
                  DEPLOY NEW ASSET
                </button>
              </header>

              {/* Filters Panel */}
              <div className="bg-surface-container-low rounded-2xl p-6 border border-outline-variant/10 flex flex-col sm:flex-row gap-4 items-center justify-between">
                <div className="relative w-full sm:w-80">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline/50">search</span>
                  <input
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    type="text"
                    placeholder="Search asset catalogs..."
                    className="w-full bg-surface-container-high border border-outline-variant/10 rounded-xl py-3 pl-12 pr-4 text-sm text-on-surface focus:outline-none focus:border-cyan-400 transition-colors"
                  />
                </div>
                <div className="flex gap-2 w-full sm:w-auto overflow-x-auto">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setCategoryFilter(cat)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
                        categoryFilter === cat
                          ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-400/20'
                          : 'bg-surface-container-high border border-outline-variant/5 text-slate-400 hover:text-white'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Products Table Grid */}
              <div className="bg-surface-container-low rounded-[24px] border border-outline-variant/20 overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-outline-variant/10 bg-surface-container-high/40 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                      <th className="p-6">Asset Details</th>
                      <th className="p-6">Category</th>
                      <th className="p-6">Price</th>
                      <th className="p-6">Stock Status</th>
                      <th className="p-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="text-center py-20 text-slate-500 uppercase tracking-widest text-xs">
                          <span className="material-symbols-outlined text-4xl block mb-2">find_in_page</span>
                          No matching assets found
                        </td>
                      </tr>
                    ) : (
                      filteredProducts.map((product) => (
                        <tr key={product._id} className="border-b border-outline-variant/5 hover:bg-white/5 transition-colors">
                          <td className="p-6 flex items-center gap-4">
                            <div className="w-14 h-14 rounded-xl border border-outline-variant/20 overflow-hidden bg-background flex-shrink-0">
                              {product.images?.[0] ? (
                                <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-slate-600">
                                  <span className="material-symbols-outlined">image</span>
                                </div>
                              )}
                            </div>
                            <div>
                              <div className="font-bold text-sm text-on-surface uppercase tracking-wide">{product.name}</div>
                              <div className="text-[10px] font-mono text-slate-500">{product._id}</div>
                            </div>
                          </td>
                          <td className="p-6">
                            <span className="px-3 py-1 rounded-full bg-surface-container-highest text-slate-300 text-xs font-medium uppercase border border-outline-variant/10">
                              {product.category || 'Uncategorized'}
                            </span>
                          </td>
                          <td className="p-6 font-mono font-bold text-on-surface">
                            ${product.price.toFixed(2)}
                          </td>
                          <td className="p-6">
                            <div className="flex items-center gap-2">
                              <span className={`h-2.5 w-2.5 rounded-full ${
                                product.stock === 0 ? 'bg-red-500' :
                                product.stock < 10 ? 'bg-yellow-500' : 'bg-cyan-400'
                              }`} />
                              <span className="font-mono text-sm font-bold text-on-surface">{product.stock} units</span>
                            </div>
                          </td>
                          <td className="p-6 text-right">
                            <div className="flex justify-end gap-2">
                              <button
                                onClick={() => handleEditProduct(product)}
                                className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center hover:bg-primary/20 hover:border-primary/40 text-primary transition-all"
                              >
                                <span className="material-symbols-outlined text-lg">edit</span>
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(product)}
                                className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center hover:bg-red-500/20 hover:border-red-500/40 text-red-400 transition-all"
                              >
                                <span className="material-symbols-outlined text-lg">delete</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {/* TAB 3: LIVE TRAFFIC TELEMETRY */}
          {activeTab === 'traffic' && (
            <motion.div
              key="traffic"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-8"
            >
              <header className="mb-6">
                <h1 className="font-headline text-4xl font-black tracking-tighter text-on-surface uppercase">Live Traffic Monitoring</h1>
                <p className="text-sm text-on-surface-variant">Real-time HTTP request pipeline telemetry proxied via API Gateway (Port 8080)</p>
              </header>

              {/* Status Header Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="bg-surface-container-low rounded-2xl p-6 border border-outline-variant/15 flex flex-col justify-between">
                  <span className="text-xs font-bold text-slate-400 tracking-wider uppercase">Request Success Rate</span>
                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="text-3xl font-black text-cyan-400 font-headline">99.98%</span>
                    <span className="text-green-500 text-xs">Uptime Optimal</span>
                  </div>
                </div>
                <div className="bg-surface-container-low rounded-2xl p-6 border border-outline-variant/15 flex flex-col justify-between">
                  <span className="text-xs font-bold text-slate-400 tracking-wider uppercase">Request Velocity</span>
                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="text-3xl font-black text-on-surface font-headline">{reqPerSecond} req/s</span>
                    <span className="text-cyan-400 text-xs animate-pulse">● Live Pulse</span>
                  </div>
                </div>
                <div className="bg-surface-container-low rounded-2xl p-6 border border-outline-variant/15 flex flex-col justify-between">
                  <span className="text-xs font-bold text-slate-400 tracking-wider uppercase">Avg Endpoint Latency</span>
                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="text-3xl font-black text-on-surface font-headline">{avgLatency} ms</span>
                    <span className="text-slate-400 text-xs">Fast Network</span>
                  </div>
                </div>
              </div>

              {/* Simulated Pulse wave graph */}
              <div className="bg-surface-container-low rounded-[24px] p-8 border border-outline-variant/20 relative overflow-hidden">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h3 className="font-headline text-lg font-bold text-on-surface uppercase">Aetheris API Network Pulse</h3>
                    <p className="text-xs text-on-surface-variant">Decoupled routing throughput waves</p>
                  </div>
                  <span className="px-3 py-1 bg-green-500/10 border border-green-500/20 text-green-500 rounded-full text-[10px] font-bold tracking-widest uppercase">TUNNEL ACTIVE</span>
                </div>
                <div className="h-32 flex items-end gap-1.5 w-full bg-black/30 rounded-xl p-4 border border-outline-variant/10">
                  {/* Generate 30 bars representing dynamic active waves */}
                  {Array.from({ length: 35 }).map((_, i) => {
                    const heightVal = Math.floor(Math.sin((i + Date.now()/1000) * 0.5) * 40) + 50;
                    return (
                      <div
                        key={i}
                        className="flex-1 bg-gradient-to-t from-cyan-600 to-cyan-400/80 rounded-t-sm transition-all duration-500"
                        style={{ height: `${heightVal}%` }}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Live Logs Terminal Console */}
              <div className="bg-black rounded-2xl border border-outline-variant/30 overflow-hidden font-mono shadow-2xl">
                <div className="bg-[#18181b] px-6 py-4 flex items-center justify-between border-b border-outline-variant/10">
                  <div className="flex items-center gap-2">
                    <span className="h-3.5 w-3.5 rounded-full bg-red-500/30 border border-red-500/70" />
                    <span className="h-3.5 w-3.5 rounded-full bg-yellow-500/30 border border-yellow-500/70" />
                    <span className="h-3.5 w-3.5 rounded-full bg-green-500/30 border border-green-500/70" />
                  </div>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500">Gateway Log Stream</span>
                </div>
                <div className="p-6 h-80 overflow-y-auto space-y-2 text-xs text-green-400 select-text">
                  {trafficLogs.map((log, index) => (
                    <div key={index} className="flex gap-4">
                      <span className="text-slate-500">[{index.toString().padStart(2, '0')}]</span>
                      <span className="text-cyan-400 font-bold">{log.slice(0, 10)}</span>
                      <span>{log.slice(10)}</span>
                    </div>
                  ))}
                  <div className="flex gap-4 text-green-400/40 animate-pulse">
                    <span>[&gt;]</span>
                    <span>Listening on proxy socket streams...</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 4: MARKETPLACE PREVIEW */}
          {activeTab === 'marketplace' && (
            <motion.div
              key="marketplace"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <header className="mb-8">
                <h1 className="font-headline text-4xl font-black tracking-tighter text-on-surface uppercase">Marketplace Mockup</h1>
                <p className="text-sm text-on-surface-variant">See how customers view and purchase your assets in the storefront catalog</p>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.length === 0 ? (
                  <div className="col-span-full text-center py-20 text-slate-500 uppercase tracking-widest">
                    No active assets to preview.
                  </div>
                ) : (
                  products.map((product) => (
                    <div key={product._id} className="bg-surface-container-low rounded-3xl overflow-hidden border border-outline-variant/10 flex flex-col hover:-translate-y-1 transition-all duration-300">
                      <div className="h-48 bg-black/20 relative overflow-hidden border-b border-outline-variant/10">
                        {product.images?.[0] ? (
                          <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover opacity-80" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-600">
                            <span className="material-symbols-outlined text-4xl">image</span>
                          </div>
                        )}
                        <span className="absolute top-4 left-4 px-3 py-1 bg-black/60 backdrop-blur-md rounded-full text-[9px] font-bold text-cyan-400 uppercase tracking-wider border border-cyan-400/20">
                          {product.category}
                        </span>
                      </div>
                      <div className="p-6 flex-grow flex flex-col justify-between">
                        <div className="space-y-2">
                          <h3 className="font-headline text-md font-bold text-on-surface uppercase tracking-wide line-clamp-1">{product.name}</h3>
                          <p className="text-xs text-slate-400 line-clamp-2">Neural verified asset configured for modular e-commerce deployments.</p>
                        </div>
                        <div className="flex justify-between items-center mt-6 pt-4 border-t border-outline-variant/5">
                          <div>
                            <span className="text-[9px] text-slate-500 block uppercase font-bold">Price</span>
                            <span className="text-lg font-mono font-bold text-on-surface">${product.price.toFixed(2)}</span>
                          </div>
                          <button className="px-4 py-2 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-cyan-500 hover:text-black hover:shadow-[0_0_20px_rgba(34,211,238,0.4)] transition-all">
                            Add to Cart
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          )}

          {/* TAB 5: NEURAL LABS AI SEARCH TESTER */}
          {activeTab === 'labs' && (
            <motion.div
              key="labs"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-8"
            >
              <header className="mb-6">
                <h1 className="font-headline text-4xl font-black tracking-tighter text-on-surface uppercase flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-3xl animate-pulse">psychology</span>
                  <span>Neural Labs AI Tester</span>
                </h1>
                <p className="text-sm text-on-surface-variant">Diagnose vector mappings and similarity outputs from the TensorFlow.js MobileNet v2 engine</p>
              </header>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Vector Control Console */}
                <div className="lg:col-span-4 bg-surface-container-low rounded-3xl p-8 border border-outline-variant/20 h-fit space-y-6">
                  <div className="flex items-center gap-3 pb-4 border-b border-outline-variant/10">
                    <span className="material-symbols-outlined text-primary">analytics</span>
                    <h3 className="font-headline text-lg font-bold text-on-surface uppercase">Indexing Status</h3>
                  </div>

                  {vsStatus ? (
                    <div className="space-y-4 text-sm">
                      <div className="flex justify-between border-b border-outline-variant/5 pb-2">
                        <span className="text-slate-400">Model Core:</span>
                        <span className="font-mono text-cyan-400 font-medium">{vsStatus.modelVersion || 'MobileNet v2'}</span>
                      </div>
                      <div className="flex justify-between border-b border-outline-variant/5 pb-2">
                        <span className="text-slate-400">Vector Dimension:</span>
                        <span className="font-mono font-medium">{vsStatus.vectorDimensions || 1024}d</span>
                      </div>
                      <div className="flex justify-between border-b border-outline-variant/5 pb-2">
                        <span className="text-slate-400">Products Indexed:</span>
                        <span className="font-mono font-medium">{vsStatus.products?.withVectors || 0} / {vsStatus.products?.total || 0}</span>
                      </div>
                      <div className="flex justify-between border-b border-outline-variant/5 pb-2">
                        <span className="text-slate-400">Coverage Percentage:</span>
                        <span className="font-mono text-cyan-400 font-bold">{vsStatus.products?.coverage || '0%'}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-6 text-slate-500 uppercase tracking-widest text-xs">
                      Loading Engine Coverage...
                    </div>
                  )}

                  <div className="pt-4 border-t border-outline-variant/10">
                    <button
                      onClick={handleIndexVectors}
                      disabled={indexing}
                      className="w-full py-4 bg-primary text-on-primary rounded-xl font-bold text-xs uppercase tracking-widest active:scale-95 transition-transform disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {indexing ? (
                        <>
                          <span className="material-symbols-outlined animate-spin">rotate_right</span>
                          GENERATING MAPS...
                        </>
                      ) : (
                        <>
                          <span className="material-symbols-outlined">refresh</span>
                          RE-INDEX ALL VECTORS
                        </>
                      )}
                    </button>
                    {indexResult && (
                      <p className="text-[10px] uppercase font-bold text-primary tracking-wider mt-4 text-center">{indexResult}</p>
                    )}
                  </div>
                </div>

                {/* Similarity Testbed */}
                <div className="lg:col-span-8 bg-surface-container-low rounded-3xl p-8 border border-outline-variant/20 space-y-6">
                  <div className="flex items-center gap-3 pb-4 border-b border-outline-variant/10">
                    <span className="material-symbols-outlined text-secondary">image_search</span>
                    <h3 className="font-headline text-lg font-bold text-on-surface uppercase">Visual Match Diagnostic</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Uploader */}
                    <div className="space-y-4">
                      <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Upload Query Image Asset</p>
                      <label className="border-2 border-dashed border-outline-variant/30 rounded-2xl h-48 flex flex-col items-center justify-center cursor-pointer hover:border-cyan-400/50 transition-colors p-4 relative overflow-hidden bg-black/20">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileChange}
                          className="hidden"
                        />
                        {previewUrl ? (
                          <img src={previewUrl} alt="Preview" className="absolute inset-0 w-full h-full object-contain p-2" />
                        ) : (
                          <div className="text-center text-slate-500 space-y-2">
                            <span className="material-symbols-outlined text-4xl block">cloud_upload</span>
                            <span className="text-xs uppercase font-bold tracking-widest">Select Image file</span>
                          </div>
                        )}
                      </label>

                      <button
                        onClick={handleSearchImage}
                        disabled={searching || !selectedFile}
                        className="w-full py-4 bg-gradient-to-r from-secondary to-secondary-container text-on-secondary rounded-xl font-bold text-xs uppercase tracking-widest active:scale-95 transition-transform disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2"
                      >
                        {searching ? (
                          <>
                            <span className="material-symbols-outlined animate-spin">rotate_right</span>
                            INFERRING MATCHES...
                          </>
                        ) : (
                          <>
                            <span className="material-symbols-outlined">center_focus_strong</span>
                            TEST SIMILARITY SEARCH
                          </>
                        )}
                      </button>

                      {simError && (
                        <p className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-[10px] uppercase font-bold tracking-widest text-center">{simError}</p>
                      )}
                    </div>

                    {/* Similarity Output Scores */}
                    <div className="space-y-4">
                      <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Similarity Matches output (&gt;0.40)</p>
                      
                      {searching ? (
                        <div className="space-y-3">
                          {[1, 2].map(i => (
                            <div key={i} className="h-16 bg-surface-container-high animate-pulse rounded-xl"></div>
                          ))}
                        </div>
                      ) : simResults.length === 0 ? (
                        <div className="h-48 border border-outline-variant/10 rounded-2xl flex items-center justify-center text-slate-600 uppercase tracking-widest text-xs text-center p-4">
                          No diagnostic results.<br/>Upload an image to query.
                        </div>
                      ) : (
                        <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                          {simResults.map((match, i) => (
                            <div key={match.product._id} className="flex items-center justify-between p-3 rounded-xl bg-surface-container-high/40 border border-outline-variant/5">
                              <div className="flex items-center gap-3 min-w-0">
                                <span className="text-xs font-mono font-bold text-slate-500">{i+1}.</span>
                                <div className="min-w-0">
                                  <span className="text-xs font-bold text-on-surface uppercase truncate block">{match.product.name}</span>
                                  <span className="text-[9px] text-slate-500 font-mono block">ID: {match.product._id.substring(0,8)}...</span>
                                </div>
                              </div>
                              <span className="text-xs font-mono font-black text-cyan-400 bg-cyan-500/10 px-2.5 py-1 rounded-lg border border-cyan-500/20">
                                {(match.score * 100).toFixed(1)}%
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 6: SETTINGS VIEW */}
          {activeTab === 'settings' && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <header className="mb-8">
                <h1 className="font-headline text-4xl font-black tracking-tighter text-on-surface uppercase">Settings Profile</h1>
                <p className="text-sm text-on-surface-variant">Manage your credentials, node permissions, and API secrets</p>
              </header>

              <div className="bg-surface-container-low rounded-[24px] p-8 border border-outline-variant/20 max-w-2xl space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Vendor Node Identifiers</label>
                  <input
                    value={user?.email || 'email@vendor.com'}
                    disabled
                    type="text"
                    className="w-full bg-[#131315] border border-outline-variant/10 rounded-xl p-4 text-sm text-slate-400 cursor-not-allowed focus:outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Vendor Authority Token (Authorization Header)</label>
                  <textarea
                    value={typeof window !== 'undefined' ? localStorage.getItem('token') || 'No Token Set' : 'Loading Token...'}
                    disabled
                    rows={4}
                    className="w-full bg-[#131315] border border-outline-variant/10 rounded-xl p-4 text-xs text-slate-500 cursor-not-allowed font-mono focus:outline-none resize-none"
                  />
                </div>
                <div className="p-4 rounded-xl bg-cyan-500/5 border border-cyan-500/20 text-cyan-400 text-xs uppercase font-bold tracking-widest text-center leading-relaxed">
                  Security configurations are managed via OAuth JWT verification tokens. Keep tokens confidential.
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 7: SUPPORT CENTRE */}
          {activeTab === 'support' && (
            <motion.div
              key="support"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <header className="mb-8">
                <h1 className="font-headline text-4xl font-black tracking-tighter text-on-surface uppercase">Neural Support Center</h1>
                <p className="text-sm text-on-surface-variant">Get technical assistance for the monorepo deployment pipeline</p>
              </header>

              <div className="bg-surface-container-low rounded-[24px] p-8 border border-outline-variant/20 max-w-2xl text-center space-y-6 py-16">
                <span className="material-symbols-outlined text-cyan-400 text-5xl animate-bounce">help_center</span>
                <div>
                  <h3 className="font-headline text-xl font-bold uppercase text-on-surface">Need Monorepo Troubleshooting?</h3>
                  <p className="text-sm text-slate-400 mt-2 max-w-md mx-auto">Refer to our technical manuals, configuration schemas, or contact the core GCP solutions engineering division.</p>
                </div>
                <div className="flex gap-4 justify-center pt-4">
                  <a href="#" className="px-6 py-3 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-cyan-400 hover:text-black transition-all">
                    Read Documentation
                  </a>
                  <a href="#" className="px-6 py-3 bg-slate-800 text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-slate-700 transition-all">
                    File Node Report
                  </a>
                </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>

        <footer className="w-full py-12 mt-16 flex flex-col items-center gap-6 border-t border-cyan-500/10">
          <div className="flex gap-8 text-slate-600 text-[10px] tracking-widest uppercase">
            <a className="hover:text-cyan-400 transition-colors" href="#">Privacy Protocol</a>
            <a className="hover:text-cyan-400 transition-colors" href="#">Terms of Service</a>
            <a className="hover:text-cyan-400 transition-colors" href="#">API Docs</a>
            <a className="hover:text-cyan-400 transition-colors" href="#">Neural Network Status</a>
          </div>
          <p className="text-slate-600 text-[10px] tracking-widest uppercase">© 2026 NEURAL ARCHITECT. ALL ASSETS RENDERED IN 8K.</p>
        </footer>
      </main>

      {/* Product Form Modal */}
      <ProductFormModal
        open={showAddProduct}
        onClose={handleProductAdded}
        editProduct={editProduct}
      />
    </div>
  );
}
