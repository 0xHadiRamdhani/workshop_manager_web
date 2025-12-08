'use client';

import React, { useState, useEffect } from 'react';
import { Calendar, Car, Wrench, User, Clock, DollarSign, CheckCircle, Search, Plus, Trash2, ShoppingCart, Package, Minus, CreditCard, MessageSquare, Bell, Filter, Star, History, FileText, Settings, WrenchIcon, UserCircle, BarChart3, RefreshCw } from 'lucide-react';

interface SparePart {
  id: number;
  name: string;
  brand: string;
  type: string;
  category: string;
  stock: number;
  price: number;
  estimatedTime: string;
  image: string;
}

interface Service {
  id: number;
  name: string;
  description: string;
  price: number;
  duration: string;
  image: string;
  includes: string[];
}

interface Customer {
  id: number;
  name: string;
  phone: string;
  vehicle: string;
  plate: string;
  history: ServiceHistory[];
  nextService: string;
  totalSpent: number;
  lastVisit?: string;
}

interface ServiceHistory {
  date: string;
  service: string;
  parts: string[];
  cost: number;
}

interface Mechanic {
  id: number;
  name: string;
  specialty: string;
  experience: string;
  jobs: number;
  rating: number;
  photo: string;
  skills: string[];
  description: string;
}

interface Consultation {
  id: number;
  customer: string;
  question: string;
  status: 'answered' | 'pending';
  mechanic?: string;
  answer?: string;
  date: string;
}

interface CartItem extends SparePart {
  qty: number;
}

interface ReceiptData {
  orderId: string;
  orderDate: string;
  customerName: string;
  service: Service;
  parts: CartItem[];
  totalCost: number;
  paymentMethod: 'cash' | 'qris';
}

interface Transaction {
  id: number;
  orderId: string;
  orderDate: string;
  customerName: string;
  service: Service;
  parts: CartItem[];
  totalCost: number;
  paymentMethod: 'cash' | 'qris';
  status: 'completed' | 'pending' | 'cancelled';
}

export default function WorkshopManager() {
  const [activeTab, setActiveTab] = useState('catalog');
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [showCartModal, setShowCartModal] = useState(false);

  const [spareParts, setSpareParts] = useState<SparePart[]>([]);

  // Fungsi untuk konversi data inventory admin ke format katalog
  const convertInventoryToCatalog = (inventoryItems: any[]): SparePart[] => {
    return inventoryItems.map(item => ({
      id: item.id,
      name: item.name,
      brand: item.brand,
      type: item.type || 'Universal', // Default type jika tidak ada
      category: item.category,
      stock: item.stock,
      price: item.price,
      estimatedTime: item.estimatedTime || '15 menit',
      image: item.image || getCategoryIcon(item.category)
    }));
  };

  // Fungsi untuk mendapatkan ikon berdasarkan kategori
  const getCategoryIcon = (category: string): string => {
    const iconMap: { [key: string]: string } = {
      'Oli': '🛢️',
      'Filter': '🔧',
      'Busi': '⚡',
      'Rem': '🛑',
      'Ban': '⚫',
      'Aki': '🔋',
      'Rantai': '⛓️',
      'V-Belt': '🔗',
      'Kampas Rem': '🛑',
      'Kampas Kopling': '⚙️',
      'Roller': '⚙️',
      'Kabel': '🔌',
      'Lampu': '💡',
      'Knalpot': '🔊',
      'Spion': '🪞',
      'Body': '🛡️'
    };
    return iconMap[category] || '🔧';
  };

  // Fungsi untuk memuat data dari localStorage
  const loadDataFromStorage = () => {
    try {
      // Load spare parts - prioritaskan data dari admin (inventory)
      const savedInventory = localStorage.getItem('inventory');
      const savedParts = localStorage.getItem('spareParts');

      if (savedInventory) {
        // Prioritaskan data inventory admin
        const inventoryData = JSON.parse(savedInventory);
        const convertedParts = convertInventoryToCatalog(inventoryData);
        setSpareParts(convertedParts);
        console.log('Loaded parts from admin inventory:', convertedParts.length);
      } else if (savedParts) {
        // Fallback ke data spareParts lama
        const parsedParts = JSON.parse(savedParts);
        setSpareParts(parsedParts);
        console.log('Loaded parts from spareParts storage:', parsedParts.length);
      } else {
        // Data default jika tidak ada data sama sekali
        const defaultParts: SparePart[] = [
          { id: 1, name: 'Oli Mesin Yamalube 10W-40', brand: 'Yamaha', type: 'Sport', category: 'Oli', stock: 45, price: 95000, estimatedTime: '15 menit', image: '🛢️' },
          { id: 2, name: 'Filter Oli Original Honda', brand: 'Honda', type: 'Matic', category: 'Filter', stock: 30, price: 45000, estimatedTime: '10 menit', image: '🔧' },
          { id: 3, name: 'Busi NGK Iridium Racing', brand: 'Universal', type: 'Sport', category: 'Busi', stock: 60, price: 85000, estimatedTime: '20 menit', image: '⚡' },
          { id: 4, name: 'Kampas Rem Depan Suzuki', brand: 'Suzuki', type: 'Matic', category: 'Rem', stock: 25, price: 180000, estimatedTime: '30 menit', image: '🛑' },
          { id: 5, name: 'Ban IRC 80/90-17 Sport', brand: 'Universal', type: 'Sport', category: 'Ban', stock: 12, price: 350000, estimatedTime: '25 menit', image: '⚫' },
          { id: 6, name: 'Aki GS Astra GTZ5S', brand: 'Honda', type: 'Sport', category: 'Aki', stock: 15, price: 320000, estimatedTime: '15 menit', image: '🔋' },
          { id: 7, name: 'Rantai Set RK Chain', brand: 'Universal', type: 'Sport', category: 'Rantai', stock: 18, price: 450000, estimatedTime: '45 menit', image: '⛓️' },
          { id: 8, name: 'V-Belt Original Yamaha', brand: 'Yamaha', type: 'Matic', category: 'V-Belt', stock: 22, price: 220000, estimatedTime: '30 menit', image: '🔗' },
        ];
        setSpareParts(defaultParts);
        console.log('Loaded default parts');
      }

      // Load services
      const savedServices = localStorage.getItem('services');
      if (savedServices) {
        const parsedServices = JSON.parse(savedServices);
        setServices(parsedServices);
      }

      // Load mechanics
      const savedMechanics = localStorage.getItem('mechanics');
      if (savedMechanics) {
        const parsedMechanics = JSON.parse(savedMechanics);
        setMechanics(parsedMechanics);
      }

      // Load customers
      const savedCustomers = localStorage.getItem('customers');
      if (savedCustomers) {
        const parsedCustomers = JSON.parse(savedCustomers);
        setCustomers(parsedCustomers);
      }

      // Load consultations
      const savedConsultations = localStorage.getItem('consultations');
      if (savedConsultations) {
        const parsedConsultations = JSON.parse(savedConsultations);
        setConsultations(parsedConsultations);
      }
    } catch (error) {
      console.error('Error loading data from storage:', error);
    }
  };

  // Fungsi untuk refresh data secara manual
  const refreshData = () => {
    console.log('Refreshing data...');
    loadDataFromStorage();
    alert('Data berhasil diperbarui!');
  };

  // Sinkronisasi data dengan admin - load dari localStorage
  useEffect(() => {
    loadDataFromStorage();

    // Listen for storage changes (when admin updates data)
    const handleStorageChange = (e: StorageEvent) => {
      console.log('Storage event received:', e.key, e.newValue ? 'data updated' : 'data removed');

      if (e.key === 'inventory' && e.newValue) {
        const inventoryData = JSON.parse(e.newValue);
        const convertedParts = convertInventoryToCatalog(inventoryData);
        setSpareParts(convertedParts);
        console.log('Updated parts from admin inventory');
      } else if (e.key === 'spareParts' && e.newValue) {
        setSpareParts(JSON.parse(e.newValue));
        console.log('Updated parts from spareParts storage');
      } else if (e.key === 'services' && e.newValue) {
        setServices(JSON.parse(e.newValue));
      } else if (e.key === 'mechanics' && e.newValue) {
        setMechanics(JSON.parse(e.newValue));
      } else if (e.key === 'customers' && e.newValue) {
        setCustomers(JSON.parse(e.newValue));
      } else if (e.key === 'consultations' && e.newValue) {
        setConsultations(JSON.parse(e.newValue));
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const [services, setServices] = useState<Service[]>([
    {
      id: 1,
      name: 'Service Rutin',
      description: 'Pengecekan menyeluruh, ganti oli, filter, dan pembersihan',
      price: 150000,
      duration: '60 menit',
      image: '🔧',
      includes: ['Ganti oli mesin', 'Ganti filter oli', 'Pembersihan motor', 'Pengecekan rantai', 'Setting angin ban']
    },
    {
      id: 2,
      name: 'Tune Up',
      description: 'Optimalisasi performa mesin untuk akselerasi maksimal',
      price: 250000,
      duration: '90 menit',
      image: '⚙️',
      includes: ['Setting karburator/injeksi', 'Ganti busi', 'Pembersihan CVT (matic)', 'Stel klep', 'Tune engine']
    },
    {
      id: 3,
      name: 'Bore Up 150cc',
      description: 'Upgrade kapasitas mesin untuk tenaga lebih besar',
      price: 3500000,
      duration: '3-5 hari',
      image: '🏍️',
      includes: ['Blok bore up kit', 'Piston oversize', 'Ring piston', 'Gasket set', 'Pasang + setting']
    },
    {
      id: 4,
      name: 'Custom Modifikasi',
      description: 'Modifikasi sesuai keinginan - racing, touring, atau cafe racer',
      price: 5000000,
      duration: '1-2 minggu',
      image: '🎨',
      includes: ['Konsultasi design', 'Custom parts', 'Cat custom', 'Assembly', 'Test ride']
    },
    {
      id: 5,
      name: 'Overhoul Mesin',
      description: 'Pembongkaran total dan penggantian part aus mesin',
      price: 1800000,
      duration: '2-3 hari',
      image: '🔩',
      includes: ['Bongkar total mesin', 'Ganti bearing', 'Ganti seal', 'Bersih + poles', 'Rakit ulang']
    },
    {
      id: 6,
      name: 'Ganti Ban + Balancing',
      description: 'Penggantian ban dengan balancing roda profesional',
      price: 450000,
      duration: '30 menit',
      image: '⚫',
      includes: ['Lepas ban lama', 'Pasang ban baru', 'Balancing digital', 'Cek tekanan angin']
    },
  ]);

  // Data customer akan di-generate dari transaksi atau dari admin
  const [customers, setCustomers] = useState<Customer[]>([]);

  // Load customers from localStorage
  useEffect(() => {
    const loadCustomers = () => {
      try {
        const savedCustomers = localStorage.getItem('customers');
        if (savedCustomers) {
          const parsedCustomers = JSON.parse(savedCustomers);
          // Transform admin customer data to main page format
          const transformedCustomers = parsedCustomers.map((customer: any) => ({
            id: customer.id,
            name: customer.name,
            phone: customer.phone,
            vehicle: customer.vehicle,
            plate: customer.plate || '-',
            history: customer.history || [],
            nextService: customer.lastVisit ? new Date(new Date(customer.lastVisit).getTime() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] : '2025-02-15',
            totalSpent: customer.totalSpent || 0
          }));
          setCustomers(transformedCustomers);
        } else {
          // Default customers if not exists
          const defaultCustomers = [
            {
              id: 1,
              name: 'Ahmad Wijaya',
              phone: '081234567890',
              vehicle: 'Yamaha NMAX 2022',
              plate: 'B 1234 XYZ',
              history: [
                { date: '2024-11-15', service: 'Service Rutin', parts: ['Oli Yamalube', 'Filter Oli'], cost: 245000 },
                { date: '2024-08-20', service: 'Tune Up', parts: ['Busi NGK', 'V-Belt'], cost: 470000 },
                { date: '2024-05-10', service: 'Service Rutin', parts: ['Oli Yamalube'], cost: 195000 },
              ],
              nextService: '2025-02-15',
              totalSpent: 910000
            },
            {
              id: 2,
              name: 'Siti Nurhaliza',
              phone: '081298765432',
              vehicle: 'Honda Beat 2021',
              plate: 'B 5678 ABC',
              history: [
                { date: '2024-10-05', service: 'Service Rutin', parts: ['Oli Honda', 'Filter'], cost: 190000 },
                { date: '2024-06-12', service: 'Ganti Ban', parts: ['Ban IRC'], cost: 400000 },
              ],
              nextService: '2025-01-05',
              totalSpent: 590000
            },
          ];
          setCustomers(defaultCustomers);
          localStorage.setItem('customers', JSON.stringify(defaultCustomers));
        }
      } catch (error) {
        console.error('Error loading customers:', error);
      }
    };

    loadCustomers();

    // Listen for storage changes (when admin adds customers)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'customers' && e.newValue) {
        const parsedCustomers = JSON.parse(e.newValue);
        const transformedCustomers = parsedCustomers.map((customer: any) => ({
          id: customer.id,
          name: customer.name,
          phone: customer.phone,
          vehicle: customer.vehicle,
          plate: customer.plate || '-',
          history: customer.history || [],
          nextService: customer.lastVisit ? new Date(new Date(customer.lastVisit).getTime() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] : '2025-02-15',
          totalSpent: customer.totalSpent || 0
        }));
        setCustomers(transformedCustomers);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const [mechanics, setMechanics] = useState<Mechanic[]>([
    {
      id: 1,
      name: 'Jaelani',
      specialty: 'Engine Specialist',
      experience: '12 tahun',
      jobs: 847,
      rating: 4.9,
      photo: '👨‍🔧',
      skills: ['Bore Up', 'Overhoul', 'Racing Setup'],
      description: 'Ahli modifikasi mesin dan performa tinggi. Berpengalaman menangani motor sport dan racing.'
    },
    {
      id: 2,
      name: 'Adi',
      specialty: 'Matic Specialist',
      experience: '3 tahun',
      jobs: 623,
      rating: 4.8,
      photo: '👨‍🔧',
      skills: ['CVT Tuning', 'V-Belt', 'Transmission'],
      description: 'Spesialis motor matic dengan keahlian CVT tuning dan optimasi transmisi otomatis.'
    },
    {
      id: 3,
      name: 'Anjar',
      specialty: 'Custom & Modification',
      experience: '3 tahun',
      jobs: 1024,
      rating: 5.0,
      photo: '👨‍🔧',
      skills: ['Custom Build', 'Cafe Racer', 'Painting'],
      description: 'Master modifikasi custom dengan portfolio cafe racer, bobber, dan street tracker.'
    },
  ]);

  const [consultations, setConsultations] = useState<Consultation[]>([]);

  // Load consultations from localStorage on mount
  useEffect(() => {
    const savedConsultations = localStorage.getItem('consultations');
    if (savedConsultations) {
      setConsultations(JSON.parse(savedConsultations));
    }

    // Listen for storage changes (when admin updates from other tab)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'consultations' && e.newValue) {
        setConsultations(JSON.parse(e.newValue));
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'qris'>('cash');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [receiptData, setReceiptData] = useState<ReceiptData | null>(null);
  const [showReceipt, setShowReceipt] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [showTransactionDetail, setShowTransactionDetail] = useState(false);

  // Load receipt data from localStorage on mount
  useEffect(() => {
    const savedReceiptData = localStorage.getItem('receiptData');
    const savedShowReceipt = localStorage.getItem('showReceipt');

    if (savedReceiptData && savedShowReceipt === 'true') {
      setReceiptData(JSON.parse(savedReceiptData));
      setShowReceipt(true);
    }
  }, []);

  // Save receipt data to localStorage when it changes
  useEffect(() => {
    if (receiptData) {
      localStorage.setItem('receiptData', JSON.stringify(receiptData));
      localStorage.setItem('showReceipt', showReceipt.toString());
    } else {
      localStorage.removeItem('receiptData');
      localStorage.setItem('showReceipt', 'false');
    }
  }, [receiptData, showReceipt]);

  // Load transactions from localStorage on mount
  useEffect(() => {
    const savedTransactions = localStorage.getItem('transactions');
    if (savedTransactions) {
      setTransactions(JSON.parse(savedTransactions));
    }
  }, []);

  // Save transactions to localStorage when they change
  useEffect(() => {
    localStorage.setItem('transactions', JSON.stringify(transactions));
  }, [transactions]);

  // Generate customers from transactions
  useEffect(() => {
    const generateCustomersFromTransactions = () => {
      const customerMap = new Map<string, Customer>();

      transactions.forEach(transaction => {
        const key = transaction.customerName;

        if (customerMap.has(key)) {
          // Update existing customer
          const existing = customerMap.get(key)!;
          existing.history.push({
            date: transaction.orderDate,
            service: transaction.service.name,
            parts: transaction.parts.map(part => part.name),
            cost: transaction.totalCost
          });
          existing.totalSpent += transaction.totalCost;
        } else {
          // Create new customer
          const newCustomer: Customer = {
            id: Date.now() + Math.random(),
            name: transaction.customerName,
            phone: '08' + Math.floor(Math.random() * 1000000000).toString(), // Dummy phone
            vehicle: 'Motor ' + transaction.service.name.split(' ')[0], // Dummy vehicle
            plate: 'B ' + Math.floor(Math.random() * 9000 + 1000) + ' ' + String.fromCharCode(65 + Math.floor(Math.random() * 26)) + String.fromCharCode(65 + Math.floor(Math.random() * 26)) + String.fromCharCode(65 + Math.floor(Math.random() * 26)), // Dummy plate
            history: [{
              date: transaction.orderDate,
              service: transaction.service.name,
              parts: transaction.parts.map(part => part.name),
              cost: transaction.totalCost
            }],
            nextService: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toLocaleDateString('id-ID'), // 3 months later
            totalSpent: transaction.totalCost
          };
          customerMap.set(key, newCustomer);
        }
      });

      // Convert Map to Array and sort by total spent
      const customersArray = Array.from(customerMap.values()).sort((a, b) => b.totalSpent - a.totalSpent);
      setCustomers(customersArray);
    };

    generateCustomersFromTransactions();
  }, [transactions]);

  const brands = ['all', 'Yamaha', 'Honda', 'Suzuki', 'Universal'];
  const types = ['all', 'Sport', 'Matic', 'Bebek'];

  const filteredParts = spareParts.filter(part => {
    const matchSearch = part.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      part.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchBrand = selectedBrand === 'all' || part.brand === selectedBrand;
    const matchType = selectedType === 'all' || part.type === selectedType;
    return matchSearch && matchBrand && matchType;
  });

  const calculateEstimate = () => {
    if (!selectedService) return { cost: 0, time: '0 menit' };
    const partsCost = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    const serviceCost = selectedService.price;
    const totalCost = partsCost + serviceCost;

    const partsTime = cart.reduce((sum, item) => {
      const time = parseInt(item.estimatedTime);
      return sum + time;
    }, 0);
    const serviceTime = parseInt(selectedService.duration);
    const totalTime = partsTime + serviceTime;

    return { cost: totalCost, time: totalTime };
  };

  const addToCart = (product: SparePart) => {
    const existing = cart.find(item => item.id === product.id);
    const currentQty = existing ? existing.qty : 0;
    const newQty = currentQty + 1;

    // Validasi stok
    if (newQty > product.stock) {
      alert(`Stok tidak mencukupi! Stok tersedia: ${product.stock}`);
      return;
    }

    if (existing) {
      setCart(cart.map(item =>
        item.id === product.id ? { ...item, qty: newQty } : item
      ));
    } else {
      setCart([...cart, { ...product, qty: 1 }]);
    }
  };

  const updateCartQty = (id: number, change: number) => {
    setCart(cart.map(item => {
      if (item.id === id) {
        const newQty = item.qty + change;

        // Validasi stok untuk penambahan
        if (change > 0 && newQty > item.stock) {
          alert(`Stok tidak mencukupi untuk ${item.name}! Stok tersedia: ${item.stock}`);
          return item; // Tidak mengubah jika melebihi stok
        }

        return newQty > 0 ? { ...item, qty: newQty } : item;
      }
      return item;
    }).filter(item => item.qty > 0));
  };

  const removeFromCart = (id: number) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const openModal = (type: string, data: any = null) => {
    setModalType(type);
    setShowModal(true);
    if (type === 'service') {
      setSelectedService(data);
    } else if (type === 'customer') {
      setSelectedCustomer(data);
    }
  };

  const handleCheckout = () => {
    if (!selectedService) {
      alert('Silakan pilih layanan terlebih dahulu!');
      return;
    }

    if (cart.length === 0) {
      alert('Keranjang masih kosong!');
      return;
    }

    // Langsung tampilkan modal pembayaran
    setShowPaymentModal(true);
  };

  const processPayment = () => {
    // Validasi input
    if (!customerName.trim()) {
      alert('Nama customer harus diisi!');
      return;
    }

    if (!selectedService) {
      alert('Layanan harus dipilih!');
      return;
    }

    if (cart.length === 0) {
      alert('Keranjang masih kosong!');
      return;
    }

    const totalCost = calculateEstimate().cost;
    const orderId = `INV-${Date.now().toString().slice(-8)}`;
    const orderDate = new Date().toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const newTransaction: Transaction = {
      id: transactions.length + 1,
      orderId: orderId,
      orderDate: orderDate,
      customerName: customerName.trim(),
      service: selectedService!,
      parts: [...cart],
      totalCost: totalCost,
      paymentMethod: paymentMethod,
      status: 'completed'
    };

    // Tambahkan transaksi baru ke daftar
    setTransactions([newTransaction, ...transactions]);

    // Set receipt data untuk ditampilkan
    setReceiptData({
      orderId: orderId,
      orderDate: orderDate,
      customerName: customerName.trim(),
      service: selectedService!,
      parts: [...cart],
      totalCost: totalCost,
      paymentMethod: paymentMethod
    });

    setShowPaymentModal(false);

    setShowReceipt(true);
  };

  const closeReceipt = () => {
    setShowReceipt(false);
    setReceiptData(null);
    // Clean up localStorage
    localStorage.removeItem('receiptData');
    localStorage.setItem('showReceipt', 'false');
    // Reset cart and other states
    setCart([]);
    setSelectedService(null);
    setCustomerName('');
    setPaymentMethod('cash');
  };

  const printReceipt = (transaction?: Transaction) => {
    const dataToPrint = transaction || receiptData;
    if (!dataToPrint) return;

    // Buat konten HTML untuk halaman baru
    const printContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Receipt - ${dataToPrint.orderId}</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              margin: 0;
              padding: 20px;
              background: white;
              color: black;
            }
            .receipt-container {
              max-width: 400px;
              margin: 0 auto;
              border: 1px solid #ccc;
              padding: 20px;
              border-radius: 8px;
            }
            .header {
              text-align: center;
              margin-bottom: 20px;
              border-bottom: 2px solid #f97316;
              padding-bottom: 15px;
            }
            .header h1 {
              color: #ea580c;
              margin: 0;
              font-size: 24px;
            }
            .header p {
              margin: 5px 0;
              font-size: 12px;
              color: #666;
            }
            .section {
              margin-bottom: 15px;
            }
            .section h3 {
              color: #ea580c;
              margin: 0 0 10px 0;
              font-size: 16px;
              border-bottom: 1px solid #f97316;
              padding-bottom: 5px;
            }
            .info-row {
              display: flex;
              justify-content: space-between;
              margin: 5px 0;
              font-size: 14px;
            }
            .info-row span:first-child {
              font-weight: 500;
            }
            .item {
              display: flex;
              justify-content: space-between;
              padding: 8px;
              background: #f9fafb;
              margin: 5px 0;
              border-radius: 4px;
              font-size: 13px;
            }
            .item-name {
              font-weight: 500;
            }
            .item-detail {
              font-size: 11px;
              color: #666;
            }
            .total {
              border-top: 2px solid #f97316;
              padding-top: 10px;
              margin-top: 15px;
              font-size: 18px;
              font-weight: bold;
            }
            .footer {
              text-align: center;
              margin-top: 20px;
              padding-top: 15px;
              border-top: 1px solid #ccc;
              font-size: 12px;
              color: #666;
            }
            @media print {
              body { padding: 10px; }
              .receipt-container { border: none; }
            }
          </style>
        </head>
        <body>
          <div class="receipt-container">
            <div class="header">
              <h1>BENGKEL MOTOR SMK BANI MASUM</h1>
              <p>Jl. Raya Cimanggu, Kec. Cisalak, Kab. Subang</p>
              <p>Telp: (0341) 123456</p>
              <p style="margin-top: 10px; font-weight: bold;">RECEIPT SERVIS</p>
              <p>No: ${dataToPrint.orderId}</p>
              <p>${dataToPrint.orderDate}</p>
            </div>

            <div class="section">
              <h3>Informasi Customer</h3>
              <div class="info-row">
                <span>Nama:</span>
                <span>${dataToPrint.customerName}</span>
              </div>
              <div class="info-row">
                <span>Metode Pembayaran:</span>
                <span>${dataToPrint.paymentMethod.toUpperCase()}</span>
              </div>
            </div>

            <div class="section">
              <h3>Layanan</h3>
              <div style="background: #f9fafb; padding: 10px; border-radius: 4px;">
                <div style="font-weight: 500; margin-bottom: 5px;">${dataToPrint.service.name}</div>
                <div style="font-size: 12px; color: #666; margin-bottom: 5px;">${dataToPrint.service.description}</div>
                <div style="font-weight: bold; color: #ea580c;">Rp ${dataToPrint.service.price.toLocaleString('id-ID')}</div>
              </div>
            </div>

            ${dataToPrint.parts.length > 0 ? `
            <div class="section">
              <h3>Suku Cadang</h3>
              ${dataToPrint.parts.map(item => `
                <div class="item">
                  <div>
                    <div class="item-name">${item.name}</div>
                    <div class="item-detail">${item.qty} x Rp ${item.price.toLocaleString('id-ID')}</div>
                  </div>
                  <div style="font-weight: bold;">Rp ${(item.price * item.qty).toLocaleString('id-ID')}</div>
                </div>
              `).join('')}
            </div>
            ` : ''}

            <div class="total">
              <div style="display: flex; justify-content: space-between;">
                <span>TOTAL:</span>
                <span style="color: #ea580c;">Rp ${dataToPrint.totalCost.toLocaleString('id-ID')}</span>
              </div>
            </div>

            <div class="footer">
              <p>Terima kasih atas kepercayaan Anda!</p>
              <p>Simpan receipt ini sebagai bukti transaksi</p>
              <p style="margin-top: 10px;">Estimasi waktu: ${dataToPrint.service.duration}</p>
              <p>Status: LUNAS</p>
            </div>
          </div>
          <script>
            window.onload = function() {
              window.print();
              window.onafterprint = function() {
                window.close();
              };
            };
          </script>
        </body>
      </html>
    `;

    // Buka halaman baru
    const printWindow = window.open('', '_blank', 'width=400,height=600');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
    }
  };

  const updateCartItemQty = (id: number, newQty: number) => {
    if (newQty <= 0) {
      removeFromCart(id);
      return;
    }

    setCart(cart.map(item =>
      item.id === id ? { ...item, qty: newQty } : item
    ));
  };

  const [newConsultation, setNewConsultation] = useState({ customer: '', question: '' });

  const submitConsultation = () => {
    if (!newConsultation.customer || !newConsultation.question) return;
    const consultation: Consultation = {
      id: Date.now(),
      customer: newConsultation.customer,
      question: newConsultation.question,
      status: 'pending',
      date: new Date().toISOString().split('T')[0]
    };

    // Simpan ke localStorage untuk sinkronisasi dengan admin
    const existingConsultations = JSON.parse(localStorage.getItem('consultations') || '[]');
    const updatedConsultations = [consultation, ...existingConsultations];
    localStorage.setItem('consultations', JSON.stringify(updatedConsultations));

    // Update state lokal
    setConsultations([consultation, ...consultations]);
    setNewConsultation({ customer: '', question: '' });
    setShowModal(false);
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      <header className="bg-gray-900 border-b border-gray-800 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-2 rounded-lg">
                <Wrench className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-orange-500 to-orange-600 bg-clip-text text-transparent">Workshop Manager Pro</h1>
                <p className="text-sm text-gray-400">SMK Bani Ma'sum</p>
              </div>
            </div>
            <div className="flex gap-2">
              <a
                href="/admin"
                className="p-2 hover:bg-gray-800 rounded-lg transition-all"
                title="Admin Panel"
              >
                <User className="w-5 h-5" />
              </a>
              <button
                onClick={() => setActiveTab('cart')}
                className="relative p-2 hover:bg-gray-800 rounded-lg transition-all"
              >
                <ShoppingCart className="w-5 h-5" />
                {cart.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-orange-500 rounded-full text-xs flex items-center justify-center font-bold">
                    {cart.reduce((sum, item) => sum + item.qty, 0)}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-gray-700 transition-all">
            <div className="flex items-center justify-between mb-3">
              <Package className="w-8 h-8 text-orange-400" />
              <span className="text-2xl font-bold">{spareParts.length}</span>
            </div>
            <p className="text-gray-400 text-sm">Suku Cadang</p>
          </div>

          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-gray-700 transition-all">
            <div className="flex items-center justify-between mb-3">
              <WrenchIcon className="w-8 h-8 text-orange-400" />
              <span className="text-2xl font-bold">{services.length}</span>
            </div>
            <p className="text-gray-400 text-sm">Layanan Servis</p>
          </div>

          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-gray-700 transition-all">
            <div className="flex items-center justify-between mb-3">
              <User className="w-8 h-8 text-orange-400" />
              <span className="text-2xl font-bold">{customers.length}</span>
            </div>
            <p className="text-gray-400 text-sm">Pelanggan Aktif</p>
          </div>

          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-gray-700 transition-all">
            <div className="flex items-center justify-between mb-3">
              <MessageSquare className="w-8 h-8 text-orange-400" />
              <span className="text-2xl font-bold">{consultations.filter(c => c.status === 'pending').length}</span>
            </div>
            <p className="text-gray-400 text-sm">Konsultasi Pending</p>
          </div>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-xl mb-6">
          <div className="border-b border-gray-800">
            <div className="flex flex-wrap gap-1 p-2">
              <button
                onClick={() => setActiveTab('catalog')}
                className={`px-4 py-2 font-medium transition-all rounded-lg ${activeTab === 'catalog' ? 'text-orange-400 bg-orange-500/10 border border-orange-500/30' : 'text-gray-400 hover:text-orange-300 hover:bg-gray-800'
                  }`}
              >
                <Package className="w-4 h-4 inline mr-1" />
                <span className="hidden sm:inline">Katalog</span>
                <span className="sm:hidden">Katalog</span>
              </button>
              <button
                onClick={() => setActiveTab('services')}
                className={`px-4 py-2 font-medium transition-all rounded-lg ${activeTab === 'services' ? 'text-orange-400 bg-orange-500/10 border border-orange-500/30' : 'text-gray-400 hover:text-orange-300 hover:bg-gray-800'
                  }`}
              >
                <WrenchIcon className="w-4 h-4 inline mr-1" />
                <span className="hidden sm:inline">Layanan</span>
                <span className="sm:hidden">Layanan</span>
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`px-4 py-2 font-medium transition-all rounded-lg ${activeTab === 'history' ? 'text-orange-400 bg-orange-500/10 border border-orange-500/30' : 'text-gray-400 hover:text-orange-300 hover:bg-gray-800'
                  }`}
              >
                <History className="w-4 h-4 inline mr-1" />
                <span className="hidden sm:inline">Riwayat</span>
                <span className="sm:hidden">Riwayat</span>
              </button>
              <button
                onClick={() => setActiveTab('consultation')}
                className={`px-4 py-2 font-medium transition-all rounded-lg ${activeTab === 'consultation' ? 'text-orange-400 bg-orange-500/10 border border-orange-500/30' : 'text-gray-400 hover:text-orange-300 hover:bg-gray-800'
                  }`}
              >
                <MessageSquare className="w-4 h-4 inline mr-1" />
                <span className="hidden sm:inline">Konsultasi</span>
                <span className="sm:hidden">Konsultasi</span>
              </button>
              <button
                onClick={() => setActiveTab('cart')}
                className={`px-4 py-2 font-medium transition-all rounded-lg ${activeTab === 'cart' ? 'text-orange-400 bg-orange-500/10 border border-orange-500/30' : 'text-gray-400 hover:text-orange-300 hover:bg-gray-800'
                  }`}
              >
                <ShoppingCart className="w-4 h-4 inline mr-1" />
                <span className="hidden sm:inline">Keranjang</span>
                <span className="sm:hidden">Keranjang</span>
                {cart.length > 0 && (
                  <span className="ml-1 px-1.5 py-0.5 bg-orange-500 text-white rounded-full text-xs">
                    {cart.reduce((sum, item) => sum + item.qty, 0)}
                  </span>
                )}
              </button>
              <button
                onClick={() => setActiveTab('receipt')}
                className={`px-4 py-2 font-medium transition-all rounded-lg ${activeTab === 'receipt' ? 'text-orange-400 bg-orange-500/10 border border-orange-500/30' : 'text-gray-400 hover:text-orange-300 hover:bg-gray-800'
                  }`}
              >
                <FileText className="w-4 h-4 inline mr-1" />
                <span className="hidden sm:inline">Receipt</span>
                <span className="sm:hidden">Receipt</span>
              </button>
              <button
                onClick={() => setActiveTab('mechanics')}
                className={`px-4 py-2 font-medium transition-all rounded-lg ${activeTab === 'mechanics' ? 'text-orange-400 bg-orange-500/10 border border-orange-500/30' : 'text-gray-400 hover:text-orange-300 hover:bg-gray-800'
                  }`}
              >
                <User className="w-4 h-4 inline mr-1" />
                <span className="hidden sm:inline">Teknisi</span>
                <span className="sm:hidden">Teknisi</span>
              </button>
            </div>
          </div>

          <div className="p-6">
            {/* KATALOG SUKU CADANG */}
            {activeTab === 'catalog' && (
              <div>
                <div className="mb-6 space-y-4">
                  <div className="flex gap-3">
                    <div className="flex-1 relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                      <input
                        type="text"
                        placeholder="Cari suku cadang..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-10 pr-4 py-3 text-gray-100 placeholder-gray-500 focus:outline-none focus:border-orange-500"
                      />
                    </div>
                    <button
                      onClick={refreshData}
                      className="px-4 py-3 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg transition-all flex items-center gap-2"
                      title="Refresh Data"
                    >
                      <RefreshCw className="w-5 h-5" />
                      <span className="hidden sm:inline">Refresh</span>
                    </button>
                  </div>

                  <div className="flex gap-3 flex-wrap items-center">
                    <div className="flex items-center gap-2">
                      <Filter className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-400">Filter:</span>
                    </div>
                    <select
                      value={selectedBrand}
                      onChange={(e) => setSelectedBrand(e.target.value)}
                      className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-500"
                    >
                      {brands.map(brand => (
                        <option key={brand} value={brand}>
                          {brand === 'all' ? 'Semua Merek' : brand}
                        </option>
                      ))}
                    </select>
                    <select
                      value={selectedType}
                      onChange={(e) => setSelectedType(e.target.value)}
                      className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-500"
                    >
                      {types.map(type => (
                        <option key={type} value={type}>
                          {type === 'all' ? 'Semua Tipe' : `Motor ${type}`}
                        </option>
                      ))}
                    </select>
                    <div className="ml-auto text-sm text-gray-400">
                      Total: {filteredParts.length} item
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredParts.map((part) => (
                    <div key={part.id} className="bg-gray-800 border border-gray-700 rounded-xl p-5 hover:border-orange-500 transition-all">
                      <div className="flex items-start justify-between mb-3">
                        <div className="text-4xl">{part.image}</div>
                        <div className="flex gap-2">
                          <span className="text-xs px-2 py-1 bg-orange-500/20 text-orange-300 rounded border border-orange-500/30">
                            {part.brand}
                          </span>
                          <span className="text-xs px-2 py-1 bg-orange-500/20 text-orange-300 rounded border border-orange-500/30">
                            {part.type}
                          </span>
                        </div>
                      </div>

                      <h3 className="font-bold text-gray-100 mb-2">{part.name}</h3>
                      <p className="text-sm text-gray-400 mb-3">{part.category}</p>

                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <p className="text-xl font-bold text-orange-400">
                            Rp {part.price.toLocaleString('id-ID')}
                          </p>
                          <p className="text-xs text-gray-500">
                            <Clock className="w-3 h-3 inline" /> {part.estimatedTime}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm">
                            <span className={part.stock > 10 ? 'text-green-400' : 'text-red-400'}>
                              Stok: {part.stock}
                            </span>
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => addToCart(part)}
                        className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 py-2 rounded-lg font-medium transition-all flex items-center justify-center gap-2"
                      >
                        <ShoppingCart className="w-4 h-4" />
                        Pesan Sekarang
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* LAYANAN & ESTIMASI */}
            {activeTab === 'services' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-4">
                  <h2 className="text-2xl font-bold mb-4">Daftar Layanan Lengkap</h2>
                  {services.map((service) => (
                    <div key={service.id} className="bg-gray-800 border border-gray-700 rounded-xl p-6 hover:border-orange-500 transition-all">
                      <div className="flex items-start gap-4">
                        <div className="text-5xl">{service.image}</div>
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h3 className="text-xl font-bold text-gray-100">{service.name}</h3>
                              <p className="text-gray-400 text-sm mt-1">{service.description}</p>
                            </div>
                            <button
                              onClick={() => openModal('service', service)}
                              className="px-4 py-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 rounded-lg text-sm font-medium transition-all"
                            >
                              Pilih
                            </button>
                          </div>

                          <div className="flex gap-4 mb-3">
                            <div className="flex items-center gap-2 text-orange-400">
                              <DollarSign className="w-4 h-4" />
                              <span className="font-bold text-orange-400">Rp {service.price.toLocaleString('id-ID')}</span>
                            </div>
                            <div className="flex items-center gap-2 text-purple-400">
                              <Clock className="w-4 h-4" />
                              <span className="font-medium">{service.duration}</span>
                            </div>
                          </div>

                          <div className="bg-gray-900 rounded-lg p-3">
                            <p className="text-xs text-gray-400 mb-2 font-medium">Termasuk:</p>
                            <ul className="text-sm text-gray-300 space-y-1">
                              {service.includes.map((item, idx) => (
                                <li key={idx} className="flex items-start gap-2">
                                  <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-gray-800 border border-gray-700 rounded-xl p-5 h-fit sticky top-24">
                  <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-orange-400" />
                    Estimasi Biaya & Waktu
                  </h3>

                  {!selectedService ? (
                    <div className="text-center py-8 text-gray-500">
                      <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">Pilih layanan untuk melihat estimasi</p>
                    </div>
                  ) : (
                    <div>
                      <div className="bg-gray-900 rounded-lg p-4 mb-4">
                        <p className="text-sm text-gray-400 mb-1">Layanan Dipilih:</p>
                        <p className="font-bold text-orange-400">{selectedService.name}</p>
                        <p className="text-2xl font-bold text-gray-100 mt-2">
                          Rp {selectedService.price.toLocaleString('id-ID')}
                        </p>
                      </div>

                      {cart.length > 0 && (
                        <div className="bg-gray-900 rounded-lg p-4 mb-4">
                          <div className="flex justify-between items-center mb-3">
                            <p className="text-sm text-gray-400">Suku Cadang:</p>
                            <button
                              onClick={() => setCart([])}
                              className="text-xs text-red-400 hover:text-red-300"
                            >
                              Kosongkan
                            </button>
                          </div>
                          {cart.map(item => (
                            <div key={item.id} className="flex justify-between items-center text-sm mb-2 p-2 bg-gray-800 rounded">
                              <div className="flex-1">
                                <span className="font-medium">{item.name}</span>
                                <div className="text-xs text-gray-500">Rp {item.price.toLocaleString('id-ID')}/pcs</div>
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => updateCartQty(item.id, item.qty - 1)}
                                  className="w-6 h-6 bg-gray-700 hover:bg-gray-600 rounded text-xs flex items-center justify-center"
                                >
                                  -
                                </button>
                                <span className="w-8 text-center">{item.qty}</span>
                                <button
                                  onClick={() => updateCartQty(item.id, item.qty + 1)}
                                  className="w-6 h-6 bg-gray-700 hover:bg-gray-600 rounded text-xs flex items-center justify-center"
                                >
                                  +
                                </button>
                              </div>
                              <div className="w-20 text-right">
                                Rp {(item.price * item.qty).toLocaleString('id-ID')}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="border-t border-gray-700 pt-4 mb-4">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-gray-400">Total Biaya:</span>
                          <span className="text-2xl font-bold text-orange-400">
                            Rp {calculateEstimate().cost.toLocaleString('id-ID')}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-gray-400">Estimasi Waktu:</span>
                          <span className="font-bold text-orange-400">
                            {selectedService.duration}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={handleCheckout}
                        disabled={cart.length === 0}
                        className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 disabled:opacity-50 disabled:cursor-not-allowed py-3 rounded-lg font-bold transition-all"
                      >
                        Booking Sekarang
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* RIWAYAT PELANGGAN */}
            {activeTab === 'history' && (
              <div>
                <h2 className="text-2xl font-bold mb-6">Riwayat Servis Pelanggan</h2>
                <div className="space-y-4">
                  {customers.map((customer) => (
                    <div key={customer.id} className="bg-gray-800 border border-gray-700 rounded-xl p-6 hover:border-orange-500 transition-all">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-start gap-4">
                          <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full flex items-center justify-center text-2xl font-bold">
                            {customer.name.charAt(0)}
                          </div>
                          <div>
                            <h3 className="font-bold text-xl text-gray-100">{customer.name}</h3>
                            <p className="text-gray-400 text-sm">{customer.phone}</p>
                            <p className="text-orange-400 font-medium mt-1">{customer.vehicle}</p>
                            <p className="text-gray-500 text-sm">{customer.plate}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => openModal('customer', customer)}
                          className="px-4 py-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 rounded-lg text-sm font-medium transition-all"
                        >
                          Detail
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-4 mb-4 p-4 bg-gray-900 rounded-lg">
                        <div>
                          <p className="text-gray-400 text-sm">Total Pengeluaran</p>
                          <p className="text-xl font-bold text-green-400">
                            Rp {customer.totalSpent.toLocaleString('id-ID')}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-400 text-sm">Servis Berikutnya</p>
                          <p className="text-xl font-bold text-yellow-400">
                            {customer.nextService}
                          </p>
                        </div>
                      </div>

                      <div className="border-t border-gray-700 pt-4">
                        <p className="text-sm text-gray-400 mb-3 flex items-center gap-2">
                          <History className="w-4 h-4" />
                          Riwayat Servis (3 terakhir)
                        </p>
                        <div className="space-y-2">
                          {customer.history.map((record, idx) => (
                            <div key={idx} className="flex justify-between items-start text-sm bg-gray-900 p-3 rounded">
                              <div>
                                <p className="font-medium text-gray-100">{record.service}</p>
                                <p className="text-xs text-gray-500">{record.date}</p>
                                <p className="text-xs text-gray-400 mt-1">
                                  Parts: {record.parts.join(', ')}
                                </p>
                              </div>
                              <p className="font-bold text-orange-400">
                                Rp {record.cost.toLocaleString('id-ID')}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="mt-4 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg flex items-start gap-2">
                        <Bell className="w-5 h-5 text-yellow-400 flex-shrink-0" />
                        <div>
                          <p className="text-sm font-medium text-yellow-400">Pengingat Servis</p>
                          <p className="text-xs text-gray-400 mt-1">
                            Servis rutin berikutnya dijadwalkan pada {customer.nextService}.
                            Sistem akan mengirim notifikasi otomatis 3 hari sebelumnya.
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* KONSULTASI */}
            {activeTab === 'consultation' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold">Konsultasi dengan Mekanik</h2>
                  <button
                    onClick={() => openModal('consultation')}
                    className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-all text-white"
                  >
                    <Plus className="w-5 h-5" />
                    Ajukan Pertanyaan
                  </button>
                </div>

                <div className="space-y-4">
                  {consultations.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                      <MessageSquare className="w-16 h-16 mx-auto mb-4 opacity-50" />
                      <h3 className="text-xl font-bold mb-2">Belum Ada Konsultasi</h3>
                      <p className="text-sm mb-6">Jadilah yang pertama untuk berkonsultasi dengan mekanik kami!</p>
                      <button
                        onClick={() => openModal('consultation')}
                        className="px-6 py-3 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 rounded-lg font-medium transition-all flex items-center gap-2 mx-auto text-white"
                      >
                        <Plus className="w-5 h-5" />
                        Ajukan Pertanyaan
                      </button>
                    </div>
                  ) : (
                    <>
                      {consultations.map((consultation) => (
                        <div key={consultation.id} className="bg-gray-800 border border-gray-700 rounded-xl p-6">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-start gap-3">
                              <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full flex items-center justify-center text-sm font-bold">
                                {consultation.customer.charAt(0)}
                              </div>
                              <div>
                                <p className="font-bold text-gray-100">{consultation.customer}</p>
                                <p className="text-xs text-gray-500">{consultation.date}</p>
                              </div>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${consultation.status === 'answered'
                              ? 'bg-green-500/20 text-green-300 border border-green-500/30'
                              : 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30'
                              }`}>
                              {consultation.status === 'answered' ? 'Dijawab' : 'Menunggu'}
                            </span>
                          </div>

                          <div className="bg-gray-900 rounded-lg p-4 mb-4">
                            <p className="text-sm text-gray-400 mb-2">Pertanyaan:</p>
                            <p className="text-gray-100">{consultation.question}</p>
                          </div>

                          {consultation.answer && (
                            <div className="bg-orange-500/10 border border-orange-500/30 rounded-lg p-4">
                              <div className="flex items-center gap-2 mb-2">
                                <User className="w-4 h-4 text-orange-400" />
                                <p className="text-sm font-medium text-orange-400">{consultation.mechanic}</p>
                              </div>
                              <p className="text-gray-100 text-sm">{consultation.answer}</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </>
                  )}
                </div>
              </div>
            )}

            {/* PROFIL TEKNISI */}
            {activeTab === 'mechanics' && (
              <div>
                <h2 className="text-2xl font-bold mb-6">Tim Teknisi Profesional</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {mechanics.map((mechanic) => (
                    <div key={mechanic.id} className="bg-gray-800 border border-gray-700 rounded-xl p-6 hover:border-orange-500 transition-all">
                      <div className="text-center mb-4">
                        <div className="w-24 h-24 orange-gradient rounded-full flex items-center justify-center text-4xl mx-auto mb-3">
                          {mechanic.photo}
                        </div>
                        <h3 className="font-bold text-xl text-gray-100">{mechanic.name}</h3>
                        <p className="text-orange-400 font-medium">{mechanic.specialty}</p>
                        <p className="text-sm text-gray-400 mt-1">Pengalaman {mechanic.experience}</p>
                      </div>

                      <div className="flex justify-center gap-6 mb-4 pb-4 border-b border-gray-700">
                        <div className="text-center">
                          <p className="text-2xl font-bold text-orange-400">{mechanic.jobs}</p>
                          <p className="text-xs text-gray-500">Pekerjaan</p>
                        </div>
                        <div className="text-center">
                          <div className="flex items-center gap-1">
                            <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                            <p className="text-2xl font-bold text-yellow-400">{mechanic.rating}</p>
                          </div>
                          <p className="text-xs text-gray-500">Rating</p>
                        </div>
                      </div>

                      <div className="mb-4">
                        <p className="text-sm text-gray-400 mb-2">Keahlian:</p>
                        <div className="flex flex-wrap gap-2">
                          {mechanic.skills.map((skill, idx) => (
                            <span key={idx} className="px-3 py-1 bg-orange-500/20 text-orange-300 rounded-full text-xs border border-orange-500/30">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                      <p className="text-sm text-gray-400 leading-relaxed">
                        {mechanic.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* KERANJANG BELANJA */}
            {activeTab === 'cart' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold">Keranjang Belanja</h2>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setCart([])}
                      className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm font-medium transition-all flex items-center gap-2 text-white"
                    >
                      <Trash2 className="w-4 h-4" />
                      Kosongkan
                    </button>
                    <button
                      onClick={() => setActiveTab('services')}
                      className="px-4 py-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 rounded-lg text-sm font-medium transition-all flex items-center gap-2 text-white"
                    >
                      <Plus className="w-4 h-4" />
                      Tambah Layanan
                    </button>
                  </div>
                </div>

                {cart.length === 0 ? (
                  <div className="text-center py-16 text-gray-500">
                    <ShoppingCart className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <h3 className="text-xl font-bold mb-2">Keranjang Kosong</h3>
                    <p className="text-sm mb-6">Belum ada item di keranjang Anda</p>
                    <button
                      onClick={() => setActiveTab('catalog')}
                      className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 px-6 py-3 rounded-lg font-medium transition-all"
                    >
                      Belanja Sekarang
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-4">
                      <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
                        <h3 className="font-bold text-lg mb-4">Detail Item</h3>
                        {cart.map((item) => (
                          <div key={item.id} className="flex items-center gap-4 p-4 bg-gray-900 rounded-lg mb-3">
                            <div className="text-3xl">{item.image}</div>
                            <div className="flex-1">
                              <h4 className="font-bold text-gray-100">{item.name}</h4>
                              <p className="text-sm text-gray-400">{item.brand} • {item.category}</p>
                              <p className="text-sm text-orange-400">Rp {item.price.toLocaleString('id-ID')}</p>
                            </div>
                            <div className="flex items-center gap-3">
                              <button
                                onClick={() => updateCartQty(item.id, -1)}
                                className="w-8 h-8 bg-gray-700 hover:bg-gray-600 rounded flex items-center justify-center"
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <span className="w-12 text-center font-bold">{item.qty}</span>
                              <button
                                onClick={() => updateCartQty(item.id, 1)}
                                className="w-8 h-8 bg-gray-700 hover:bg-gray-600 rounded flex items-center justify-center"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                            <div className="w-24 text-right">
                              <p className="font-bold text-orange-400">
                                Rp {(item.price * item.qty).toLocaleString('id-ID')}
                              </p>
                              <p className="text-xs text-gray-500">Stok: {item.stock}</p>
                            </div>
                            <button
                              onClick={() => removeFromCart(item.id)}
                              className="text-red-400 hover:text-red-300 p-2"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>

                      {selectedService && (
                        <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
                          <h3 className="font-bold text-lg mb-4">Layanan yang Dipilih</h3>
                          <div className="flex items-center gap-4 p-4 bg-gray-900 rounded-lg">
                            <div className="text-3xl">{selectedService.image}</div>
                            <div className="flex-1">
                              <h4 className="font-bold text-gray-100">{selectedService.name}</h4>
                              <p className="text-sm text-gray-400">{selectedService.description}</p>
                              <p className="text-sm text-orange-400">Rp {selectedService.price.toLocaleString('id-ID')}</p>
                            </div>
                            <button
                              onClick={() => setSelectedService(null)}
                              className="text-red-400 hover:text-red-300 p-2"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 h-fit sticky top-24">
                      <h3 className="font-bold text-lg mb-4">Ringkasan Pesanan</h3>

                      <div className="space-y-3 mb-4">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-400">Subtotal Suku Cadang:</span>
                          <span>Rp {cart.reduce((sum, item) => sum + (item.price * item.qty), 0).toLocaleString('id-ID')}</span>
                        </div>
                        {selectedService && (
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-400">Layanan:</span>
                            <span>Rp {selectedService.price.toLocaleString('id-ID')}</span>
                          </div>
                        )}
                        <div className="border-t border-gray-700 pt-3">
                          <div className="flex justify-between font-bold text-lg">
                            <span>Total:</span>
                            <span className="text-orange-400">
                              Rp {calculateEstimate().cost.toLocaleString('id-ID')}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="mb-4 p-3 bg-gray-900 rounded-lg">
                        <div className="flex items-center gap-2 text-sm text-gray-400 mb-1">
                          <Clock className="w-4 h-4" />
                          <span>Estimasi Waktu:</span>
                        </div>
                        <p className="font-bold text-orange-400">
                          {selectedService ? selectedService.duration : 'Pilih layanan untuk estimasi'}
                        </p>
                      </div>

                      <button
                        onClick={handleCheckout}
                        disabled={cart.length === 0}
                        className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 disabled:opacity-50 disabled:cursor-not-allowed py-3 rounded-lg font-bold transition-all flex items-center justify-center gap-2 text-white"
                      >
                        <CreditCard className="w-5 h-5" />
                        Checkout Sekarang
                      </button>

                      <p className="text-xs text-gray-500 text-center mt-3">
                        * Stok akan dikonfirmasi setelah pesanan dibuat
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* RECEIPT DIGITAL */}
            {activeTab === 'receipt' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold">Daftar Receipt</h2>
                  <div className="text-sm text-gray-400">
                    Total: {transactions.length} transaksi
                  </div>
                </div>

                {transactions.length === 0 ? (
                  <div className="text-center py-16 text-gray-500">
                    <FileText className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <h3 className="text-xl font-bold mb-2">Belum Ada Transaksi</h3>
                    <p className="text-sm mb-6">Selesaikan pemesanan untuk melihat receipt</p>
                    <button
                      onClick={() => setActiveTab('cart')}
                      className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 px-6 py-3 rounded-lg font-medium transition-all text-white"
                    >
                      Ke Keranjang
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {transactions.map((transaction) => (
                      <div key={transaction.id} className="bg-gray-800 border border-gray-700 rounded-xl p-6 hover:border-orange-500 transition-all hover:shadow-lg hover:shadow-orange-500/10">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full flex items-center justify-center">
                              <FileText className="w-5 h-5" />
                            </div>
                            <div>
                              <p className="font-bold text-gray-100 text-sm">{transaction.orderId}</p>
                              <p className="text-xs text-gray-500">{transaction.orderDate}</p>
                            </div>
                          </div>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${transaction.status === 'completed'
                            ? 'bg-green-500/20 text-green-300 border border-green-500/30'
                            : 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30'
                            }`}>
                            {transaction.status === 'completed' ? '✅ Selesai' : '⏳ Pending'}
                          </span>
                        </div>

                        <div className="space-y-3 mb-4">
                          <div className="flex justify-between items-center">
                            <span className="text-gray-400 text-sm">👤 Customer:</span>
                            <span className="text-gray-100 font-medium text-sm truncate">{transaction.customerName}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-gray-400 text-sm">🔧 Layanan:</span>
                            <span className="text-orange-400 text-sm font-medium">{transaction.service.name}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-gray-400 text-sm">💳 Metode:</span>
                            <span className={`text-xs px-2 py-1 rounded ${transaction.paymentMethod === 'cash' ? 'bg-green-500/20 text-green-300' : 'bg-blue-500/20 text-blue-300'}`}>
                              {transaction.paymentMethod.toUpperCase()}
                            </span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-gray-400 text-sm">💰 Total:</span>
                            <span className="text-orange-400 font-bold text-lg">Rp {transaction.totalCost.toLocaleString('id-ID')}</span>
                          </div>
                        </div>

                        <div className="border-t border-gray-700 pt-4">
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                setSelectedTransaction(transaction);
                                setShowTransactionDetail(true);
                              }}
                              className="flex-1 bg-gray-700 hover:bg-gray-600 py-2 rounded-lg text-xs font-medium transition-all text-white"
                            >
                              Detail
                            </button>
                            <button
                              onClick={() => printReceipt(transaction)}
                              className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 py-2 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-1 text-white"
                            >
                              <FileText className="w-3 h-3" />
                              Cetak
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MODAL SERVICE DETAIL */}
      {showModal && modalType === 'service' && selectedService && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold">{selectedService.name}</h2>
                <p className="text-gray-400 mt-1">{selectedService.description}</p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-300"
              >
                ✕
              </button>
            </div>

            <div className="bg-gray-800 rounded-lg p-4 mb-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-400">Harga</p>
                  <p className="text-2xl font-bold text-orange-400">
                    Rp {selectedService.price.toLocaleString('id-ID')}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-400">Durasi</p>
                  <p className="text-2xl font-bold text-orange-400">{selectedService.duration}</p>
                </div>
              </div>
            </div>

            <div className="mb-4">
              <p className="font-medium mb-2">Yang Termasuk:</p>
              <ul className="space-y-2">
                {selectedService.includes.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm">
                    <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              onClick={() => setShowModal(false)}
              className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 py-3 rounded-lg font-bold transition-all text-white"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* MODAL CUSTOMER DETAIL */}
      {showModal && modalType === 'customer' && selectedCustomer && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full flex items-center justify-center text-2xl font-bold">
                  {selectedCustomer.name.charAt(0)}
                </div>
                <div>
                  <h2 className="text-2xl font-bold">{selectedCustomer.name}</h2>
                  <p className="text-gray-400">{selectedCustomer.phone}</p>
                  <p className="text-orange-400 mt-1">{selectedCustomer.vehicle}</p>
                </div>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-300"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <h3 className="font-bold text-lg">Riwayat Lengkap</h3>
              {selectedCustomer.history.map((record, idx) => (
                <div key={idx} className="bg-gray-800 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-bold text-gray-100">{record.service}</p>
                      <p className="text-sm text-gray-400">{record.date}</p>
                    </div>
                    <p className="text-xl font-bold text-orange-400">
                      Rp {record.cost.toLocaleString('id-ID')}
                    </p>
                  </div>
                  <div className="mt-2">
                    <p className="text-sm text-gray-400">Suku cadang yang digunakan:</p>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {record.parts.map((part, pidx) => (
                        <span key={pidx} className="px-2 py-1 bg-gray-700 rounded text-xs">
                          {part}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODAL CONSULTATION */}
      {showModal && modalType === 'consultation' && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-xl max-w-md w-full p-6">
            <h2 className="text-xl font-bold mb-4">Ajukan Pertanyaan</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Nama Anda</label>
                <input
                  type="text"
                  value={newConsultation.customer}
                  onChange={(e) => setNewConsultation({ ...newConsultation, customer: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:border-orange-500"
                  placeholder="Masukkan nama..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Pertanyaan</label>
                <textarea
                  value={newConsultation.question}
                  onChange={(e) => setNewConsultation({ ...newConsultation, question: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:border-orange-500 h-32 resize-none"
                  placeholder="Tanyakan tentang masalah motor Anda..."
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowModal(false)}
                  className="flex-1 bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded-lg font-medium transition-all text-white"
                >
                  Batal
                </button>
                <button
                  onClick={submitConsultation}
                  className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 px-4 py-2 rounded-lg font-medium transition-all text-white"
                >
                  Kirim
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PEMBAYARAN */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">Pembayaran</h2>
              <button
                onClick={() => setShowPaymentModal(false)}
                className="text-gray-400 hover:text-gray-300"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Nama Customer</label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-gray-100 focus:outline-none focus:border-orange-500"
                  placeholder="Masukkan nama customer..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Metode Pembayaran</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setPaymentMethod('cash')}
                    className={`p-4 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${paymentMethod === 'cash'
                      ? 'border-orange-500 bg-orange-500/10 text-orange-400'
                      : 'border-gray-700 hover:border-gray-600 text-gray-400'
                      }`}
                  >
                    <DollarSign className="w-6 h-6" />
                    <span className="text-sm font-medium">Cash</span>
                  </button>
                  <button
                    onClick={() => setPaymentMethod('qris')}
                    className={`p-4 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${paymentMethod === 'qris'
                      ? 'border-orange-500 bg-orange-500/10 text-orange-400'
                      : 'border-gray-700 hover:border-gray-600 text-gray-400'
                      }`}
                  >
                    <CreditCard className="w-6 h-6" />
                    <span className="text-sm font-medium">QRIS</span>
                  </button>
                </div>
              </div>

              <div className="bg-gray-800 rounded-lg p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-400">Total Pembayaran:</span>
                  <span className="text-xl font-bold text-orange-400">
                    Rp {calculateEstimate().cost.toLocaleString('id-ID')}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-400">Estimasi Waktu:</span>
                  <span>{selectedService?.duration || '-'}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowPaymentModal(false)}
                className="flex-1 bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded-lg font-medium transition-all text-white"
              >
                Batal
              </button>
              <button
                onClick={processPayment}
                disabled={!customerName.trim()}
                className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 disabled:opacity-50 disabled:cursor-not-allowed px-4 py-2 rounded-lg font-medium transition-all"
              >
                Konfirmasi Pesanan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL RECEIPT */}
      {showReceipt && receiptData && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto animate-fadeIn">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-3 animate-pulse">
                <CheckCircle className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-xl font-bold text-green-400">Pembayaran Berhasil!</h2>
              <p className="text-sm text-gray-400">Transaksi Anda telah berhasil diproses</p>
            </div>

            <div className="bg-gray-800 rounded-lg p-4 mb-4 border border-green-500/20">
              <div className="text-center mb-3">
                <p className="text-xs text-gray-400 mb-1">Order ID</p>
                <p className="font-mono font-bold text-lg text-green-400">{receiptData.orderId}</p>
              </div>
              <div className="text-center mb-3">
                <p className="text-xs text-gray-400 mb-1">Tanggal & Waktu</p>
                <p className="text-sm">{receiptData.orderDate}</p>
              </div>
              <div className="text-center">
                <p className="text-xs text-gray-400 mb-1">Customer</p>
                <p className="font-medium text-orange-400">{receiptData.customerName}</p>
              </div>
            </div>

            <div className="space-y-3 mb-4">
              <div className="bg-gray-800 rounded-lg p-3 border-l-4 border-orange-500">
                <p className="text-xs text-gray-400 mb-2">Layanan</p>
                <p className="font-medium text-gray-100">{receiptData.service.name}</p>
                <p className="text-sm text-gray-400">{receiptData.service.description}</p>
              </div>

              {receiptData.parts.length > 0 && (
                <div className="bg-gray-800 rounded-lg p-3">
                  <p className="text-xs text-gray-400 mb-2">Suku Cadang ({receiptData.parts.length} item)</p>
                  {receiptData.parts.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center text-sm mb-1">
                      <span className="text-gray-300">{item.name} x{item.qty}</span>
                      <span className="font-medium text-orange-400">Rp {(item.price * item.qty).toLocaleString('id-ID')}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="bg-gradient-to-r from-green-500/20 to-orange-500/20 border border-green-500/30 rounded-lg p-3">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-gray-100">Total Pembayaran</span>
                  <span className="font-bold text-xl text-orange-400">
                    Rp {receiptData.totalCost.toLocaleString('id-ID')}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm mt-1">
                  <span className="text-gray-400">Metode:</span>
                  <span className="text-green-400 font-medium">{receiptData.paymentMethod.toUpperCase()}</span>
                </div>
              </div>
            </div>

            <div className="text-center mb-4 p-3 bg-gray-800 rounded-lg">
              <p className="text-xs text-gray-400 mb-1">Estimasi Waktu Pengerjaan</p>
              <p className="font-medium text-orange-400">{receiptData.service.duration}</p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={closeReceipt}
                className="flex-1 bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg font-medium transition-all"
              >
                Tutup
              </button>
              <button
                onClick={() => printReceipt()}
                className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 px-4 py-2 rounded-lg font-medium transition-all flex items-center justify-center gap-2"
              >
                <FileText className="w-4 h-4" />
                Cetak Receipt
              </button>
            </div>

            <div className="text-center mt-4">
              <p className="text-xs text-gray-500">
                🎉 Terima kasih atas kepercayaan Anda!
              </p>
              <p className="text-xs text-gray-600 mt-1">
                Simpan receipt ini sebagai bukti transaksi
              </p>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DETAIL TRANSAKSI */}
      {showTransactionDetail && selectedTransaction && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">Detail Transaksi</h2>
              <button
                onClick={() => setShowTransactionDetail(false)}
                className="text-gray-400 hover:text-gray-300"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div className="bg-gray-800 rounded-lg p-4">
                <div className="text-center mb-3">
                  <p className="text-xs text-gray-400 mb-1">Order ID</p>
                  <p className="font-mono font-bold text-lg text-orange-400">{selectedTransaction.orderId}</p>
                </div>
                <div className="text-center mb-3">
                  <p className="text-xs text-gray-400 mb-1">Tanggal & Waktu</p>
                  <p className="text-sm">{selectedTransaction.orderDate}</p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-gray-400 mb-1">Customer</p>
                  <p className="font-medium text-gray-100">{selectedTransaction.customerName}</p>
                </div>
              </div>

              <div className="bg-gray-800 rounded-lg p-4">
                <p className="text-xs text-gray-400 mb-2">Layanan</p>
                <p className="font-medium text-gray-100">{selectedTransaction.service.name}</p>
                <p className="text-sm text-gray-400">{selectedTransaction.service.description}</p>
                <div className="flex justify-between items-center mt-2">
                  <span className="text-gray-400 text-sm">Durasi:</span>
                  <span className="text-orange-400 text-sm">{selectedTransaction.service.duration}</span>
                </div>
              </div>

              {selectedTransaction.parts.length > 0 && (
                <div className="bg-gray-800 rounded-lg p-4">
                  <p className="text-xs text-gray-400 mb-2">Suku Cadang ({selectedTransaction.parts.length} item)</p>
                  {selectedTransaction.parts.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center text-sm mb-1">
                      <div>
                        <p className="text-gray-300">{item.name} x{item.qty}</p>
                        <p className="text-xs text-gray-500">{item.brand} • {item.category}</p>
                      </div>
                      <span className="font-medium text-orange-400">Rp {(item.price * item.qty).toLocaleString('id-ID')}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="bg-gradient-to-r from-green-500/20 to-orange-500/20 border border-green-500/30 rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-gray-100">Total Pembayaran</span>
                  <span className="font-bold text-xl text-orange-400">
                    Rp {selectedTransaction.totalCost.toLocaleString('id-ID')}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm mt-1">
                  <span className="text-gray-400">Metode:</span>
                  <span className="text-green-400 font-medium">{selectedTransaction.paymentMethod.toUpperCase()}</span>
                </div>
                <div className="flex justify-between items-center text-sm mt-1">
                  <span className="text-gray-400">Status:</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${selectedTransaction.status === 'completed'
                    ? 'bg-green-500/20 text-green-300 border border-green-500/30'
                    : 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30'
                    }`}>
                    {selectedTransaction.status === 'completed' ? '✅ Selesai' : '⏳ Pending'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowTransactionDetail(false)}
                className="flex-1 bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg font-medium transition-all"
              >
                Tutup
              </button>
              <button
                onClick={() => {
                  printReceipt(selectedTransaction);
                  setShowTransactionDetail(false);
                }}
                className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 px-4 py-2 rounded-lg font-medium transition-all flex items-center justify-center gap-2"
              >
                <FileText className="w-4 h-4" />
                Cetak
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
