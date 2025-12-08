'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { BarChart3, TrendingUp, Users, Package, DollarSign, Clock, CheckCircle, Search, Plus, Trash2, Edit, Filter, MessageSquare, Settings, User, LogOut, FileText, History, Star, Bell, Eye, Download, RefreshCw, AlertTriangle } from 'lucide-react';

interface AdminStats {
    totalRevenue: number;
    totalOrders: number;
    totalCustomers: number;
    totalParts: number;
    monthlyGrowth: number;
    dailyOrders: number;
}

interface PartStock {
    id: number;
    name: string;
    brand: string;
    category: string;
    stock: number;
    minStock: number;
    price: number;
    lastRestocked: string;
}

interface OrderData {
    id: string;
    customerName: string;
    service: string;
    total: number;
    status: 'pending' | 'completed' | 'cancelled';
    date: string;
    paymentMethod: string;
}

interface NewPart {
    name: string;
    brand: string;
    category: string;
    stock: number;
    minStock: number;
    price: number;
}

interface NewService {
    name: string;
    description: string;
    price: number;
    duration: string;
    includes: string[];
}

interface NewCustomer {
    name: string;
    phone: string;
    vehicle: string;
    plate: string;
}

interface CustomerData {
    id: number;
    name: string;
    phone: string;
    vehicle: string;
    totalSpent: number;
    lastVisit: string;
    status: 'active' | 'inactive';
}

interface ConsultationData {
    id: number;
    customer: string;
    question: string;
    status: 'answered' | 'pending';
    mechanic?: string;
    answer?: string;
    date: string;
}

// Komponen terpisah untuk loading state
function LoadingScreen() {
    return (
        <div className="min-h-screen bg-gray-950 text-gray-100 flex items-center justify-center">
            <div className="text-center">
                <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p>Memeriksa status login...</p>
            </div>
        </div>
    );
}

// Komponen Revenue Chart dengan data real-time dan desain menarik
function RevenueChart() {
    const [revenueData, setRevenueData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    };

    // Generate warna gradient yang menarik untuk setiap bar
    const getBarColor = (index: number, isHighest: boolean) => {
        const colors = [
            'from-blue-500 to-blue-400',
            'from-green-500 to-green-400',
            'from-yellow-500 to-yellow-400',
            'from-orange-500 to-orange-400',
            'from-red-500 to-red-400',
            'from-purple-500 to-purple-400',
            'from-pink-500 to-pink-400',
            'from-indigo-500 to-indigo-400'
        ];

        if (isHighest) {
            return 'from-orange-500 to-orange-400 shadow-lg shadow-orange-500/30';
        }

        return colors[index % colors.length];
    };

    // Helper function to get appropriate icon for category
    const getCategoryIcon = (category: string) => {
        const iconMap: { [key: string]: string } = {
            'Oli': '🛢️',
            'Filter': '🔧',
            'Busi': '⚡',
            'Rem': '🛑',
            'Ban': '⚫',
            'Aki': '🔋',
            'Rantai': '⛓️',
            'V-Belt': '🔗'
        };
        return iconMap[category] || '🔧'; // Default icon
    };

    // Load transaction data from localStorage
    useEffect(() => {
        const loadRevenueData = () => {
            try {
                const savedTransactions = localStorage.getItem('transactions');
                if (savedTransactions) {
                    const transactions = JSON.parse(savedTransactions);

                    // Group transactions by month
                    const monthlyData: { [key: string]: { revenue: number, orders: number } } = {};

                    transactions.forEach((transaction: any) => {
                        // Extract month from orderDate (format: "DD MMMM YYYY, HH:MM")
                        const dateStr = transaction.orderDate;
                        const monthMatch = dateStr.match(/(\w+)\s+\d{4}/);
                        const month = monthMatch ? monthMatch[1] : 'Unknown';

                        if (!monthlyData[month]) {
                            monthlyData[month] = { revenue: 0, orders: 0 };
                        }

                        monthlyData[month].revenue += transaction.totalCost;
                        monthlyData[month].orders += 1;
                    });

                    // Convert to array and sort by month order
                    const monthOrder = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
                        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

                    const chartData = Object.entries(monthlyData)
                        .map(([month, data]) => ({
                            month: month.substring(0, 3), // Short month name
                            revenue: data.revenue,
                            orders: data.orders
                        }))
                        .sort((a, b) => {
                            const indexA = monthOrder.findIndex(m => m.startsWith(a.month));
                            const indexB = monthOrder.findIndex(m => m.startsWith(b.month));
                            return indexA - indexB;
                        });

                    // If no data, show sample data with colorful design
                    if (chartData.length === 0) {
                        setRevenueData([
                            { month: 'Jan', revenue: 28000000, orders: 45 },
                            { month: 'Feb', revenue: 32000000, orders: 52 },
                            { month: 'Mar', revenue: 35000000, orders: 58 },
                            { month: 'Apr', revenue: 29000000, orders: 48 },
                            { month: 'May', revenue: 41000000, orders: 65 },
                            { month: 'Jun', revenue: 38000000, orders: 61 }
                        ]);
                    } else {
                        setRevenueData(chartData);
                    }
                } else {
                    // Show sample data with colorful design if no transactions
                    setRevenueData([
                        { month: 'Jan', revenue: 28000000, orders: 45 },
                        { month: 'Feb', revenue: 32000000, orders: 52 },
                        { month: 'Mar', revenue: 35000000, orders: 58 },
                        { month: 'Apr', revenue: 29000000, orders: 48 },
                        { month: 'May', revenue: 41000000, orders: 65 },
                        { month: 'Jun', revenue: 38000000, orders: 61 }
                    ]);
                }
            } catch (error) {
                console.error('Error loading revenue data:', error);
                // Fallback to sample data with colorful design
                setRevenueData([
                    { month: 'Jan', revenue: 28000000, orders: 45 },
                    { month: 'Feb', revenue: 32000000, orders: 52 },
                    { month: 'Mar', revenue: 35000000, orders: 58 },
                    { month: 'Apr', revenue: 29000000, orders: 48 },
                    { month: 'May', revenue: 41000000, orders: 65 },
                    { month: 'Jun', revenue: 38000000, orders: 61 }
                ]);
            } finally {
                setLoading(false);
            }
        };

        loadRevenueData();
    }, []);

    if (loading) {
        return (
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                <h3 className="font-bold mb-3 text-sm">Grafik Pendapatan</h3>
                <div className="h-40 bg-gray-800 rounded-lg flex items-center justify-center">
                    <div className="text-center text-gray-500">
                        <div className="w-6 h-6 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                        <p className="text-sm">Memuat data pendapatan...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (revenueData.length === 0) {
        return (
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                <h3 className="font-bold mb-3 text-sm">Grafik Pendapatan</h3>
                <div className="h-40 bg-gray-800 rounded-lg flex items-center justify-center">
                    <div className="text-center text-gray-500">
                        <BarChart3 className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">Belum ada data transaksi</p>
                        <p className="text-xs text-gray-600 mt-1">Selesaikan beberapa pesanan untuk melihat grafik pendapatan</p>
                    </div>
                </div>
            </div>
        );
    }

    const maxRevenue = Math.max(...revenueData.map(d => d.revenue));
    const maxHeight = 200; // px - lebih tinggi untuk visual yang lebih baik

    return (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 hover:border-gray-700 transition-all">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="font-bold text-lg mb-1">📊 Grafik Pendapatan</h3>
                    <p className="text-sm text-gray-400">Analisis pendapatan bulanan</p>
                </div>
                <div className="flex gap-2">
                    <span className="px-3 py-1.5 bg-green-500/20 text-green-300 rounded-lg text-xs font-medium border border-green-500/30 flex items-center gap-1">
                        <TrendingUp className="w-3 h-3" />
                        Total: {formatCurrency(revenueData.reduce((sum, d) => sum + d.revenue, 0))}
                    </span>
                    <span className="px-3 py-1.5 bg-blue-500/20 text-blue-300 rounded-lg text-xs font-medium border border-blue-500/30">
                        Rata-rata: {formatCurrency(revenueData.reduce((sum, d) => sum + d.revenue, 0) / revenueData.length)}
                    </span>
                </div>
            </div>

            <div className="relative h-48 bg-gray-800 rounded-xl p-4 border border-gray-700 overflow-visible">
                {/* Chart Container */}
                <div className="relative h-full flex items-end justify-between gap-2">
                    {revenueData.map((data, index) => {
                        const height = (data.revenue / maxRevenue) * maxHeight;
                        const isHighest = data.revenue === maxRevenue;

                        return (
                            <div key={data.month} className="flex flex-col items-center group flex-1 relative">
                                {/* Tooltip on hover */}
                                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 bg-gray-700 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-all whitespace-nowrap z-50 shadow-lg pointer-events-none">
                                    <div className="font-bold">{formatCurrency(data.revenue)}</div>
                                    <div className="text-gray-300">{data.orders} pesanan</div>
                                    <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-2 border-r-2 border-t-2 border-transparent border-t-gray-700"></div>
                                </div>

                                {/* Bar Chart dengan gradient warna-warni */}
                                <div
                                    className={`w-full rounded-t-lg transition-all duration-500 hover:scale-105 cursor-pointer relative bg-gradient-to-t ${getBarColor(index, isHighest)} shadow-lg hover:shadow-xl`}
                                    style={{ height: `${height}px`, minHeight: '8px' }}
                                >
                                    {/* Efek glow untuk bar tertinggi */}
                                    {isHighest && (
                                        <div className="absolute inset-0 bg-orange-400 rounded-t-lg opacity-20 animate-pulse"></div>
                                    )}
                                </div>

                                {/* Month Label dengan style yang lebih menarik */}
                                <div className="mt-3 text-xs font-bold text-gray-300 group-hover:text-orange-400 transition-colors">
                                    {data.month}
                                </div>

                                {/* Revenue Amount dengan format yang lebih kecil */}
                                <div className="text-xs text-gray-500 group-hover:text-gray-300 transition-colors mt-1">
                                    {formatCurrency(data.revenue).replace('Rp', '').replace('.000', 'K')}
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Grid Lines dengan opacity yang lebih halus */}
                <div className="absolute inset-4 pointer-events-none">
                    <div className="h-full flex flex-col justify-between">
                        {[0, 1, 2, 3, 4].map((i) => (
                            <div key={i} className="border-t border-gray-600 opacity-10"></div>
                        ))}
                    </div>
                </div>

                {/* Y-axis labels dengan posisi yang lebih baik */}
                <div className="absolute left-2 top-4 bottom-4 flex flex-col justify-between text-xs">
                    <span className="text-gray-400 font-medium">{formatCurrency(maxRevenue).replace('Rp', '').replace('.000', 'K')}</span>
                    <span className="text-gray-500">{formatCurrency(maxRevenue * 0.75).replace('Rp', '').replace('.000', 'K')}</span>
                    <span className="text-gray-500">{formatCurrency(maxRevenue * 0.5).replace('Rp', '').replace('.000', 'K')}</span>
                    <span className="text-gray-500">{formatCurrency(maxRevenue * 0.25).replace('Rp', '').replace('.000', 'K')}</span>
                    <span className="text-gray-500">0</span>
                </div>
            </div>

            {/* Summary Stats dengan desain yang lebih menarik */}
            <div className="grid grid-cols-3 gap-3 mt-6">
                <div className="bg-gradient-to-br from-gray-800 to-gray-700 rounded-xl p-4 text-center border border-gray-600 hover:border-green-500/50 transition-all">
                    <div className="flex items-center justify-center gap-2 mb-2">
                        <TrendingUp className="w-4 h-4 text-green-400" />
                        <p className="text-xs text-gray-400 font-medium">Tertinggi</p>
                    </div>
                    <p className="font-bold text-green-400 text-lg">
                        {formatCurrency(Math.max(...revenueData.map(d => d.revenue)))}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                        {revenueData.find(d => d.revenue === Math.max(...revenueData.map(d => d.revenue)))?.month}
                    </p>
                </div>
                <div className="bg-gradient-to-br from-gray-800 to-gray-700 rounded-xl p-4 text-center border border-gray-600 hover:border-blue-500/50 transition-all">
                    <div className="flex items-center justify-center gap-2 mb-2">
                        <BarChart3 className="w-4 h-4 text-blue-400" />
                        <p className="text-xs text-gray-400 font-medium">Pertumbuhan</p>
                    </div>
                    <p className="font-bold text-blue-400 text-lg">
                        +{revenueData.length > 1 ? (((revenueData[revenueData.length - 1].revenue - revenueData[0].revenue) / revenueData[0].revenue) * 100).toFixed(1) : 0}%
                    </p>
                    <p className="text-xs text-gray-500 mt-1">Bulan ini</p>
                </div>
                <div className="bg-gradient-to-br from-gray-800 to-gray-700 rounded-xl p-4 text-center border border-gray-600 hover:border-purple-500/50 transition-all">
                    <div className="flex items-center justify-center gap-2 mb-2">
                        <DollarSign className="w-4 h-4 text-purple-400" />
                        <p className="text-xs text-gray-400 font-medium">Rata-rata</p>
                    </div>
                    <p className="font-bold text-purple-400 text-lg">
                        {formatCurrency(revenueData.reduce((sum, d) => sum + d.revenue, 0) / revenueData.length)}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">Per Bulan</p>
                </div>
            </div>
        </div>
    );
}

// Komponen utama Admin Page
function AdminDashboard() {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedPeriod, setSelectedPeriod] = useState('month');
    const [showAddPartModal, setShowAddPartModal] = useState(false);
    const [showAddCustomerModal, setShowAddCustomerModal] = useState(false);
    const [showAddServiceModal, setShowAddServiceModal] = useState(false);
    const [adminUsername, setAdminUsername] = useState('Administrator');
    const [showConsultationModal, setShowConsultationModal] = useState(false);
    const [selectedConsultation, setSelectedConsultation] = useState<ConsultationData | null>(null);
    const [consultationAnswer, setConsultationAnswer] = useState('');
    const router = useRouter();

    const [stats] = useState<AdminStats>({
        totalRevenue: 45678000,
        totalOrders: 234,
        totalCustomers: 89,
        totalParts: 156,
        monthlyGrowth: 12.5,
        dailyOrders: 8
    });

    const [inventory, setInventory] = useState<PartStock[]>([]);

    // Load inventory from localStorage on component mount
    useEffect(() => {
        const loadInventory = () => {
            try {
                const savedInventory = localStorage.getItem('inventory');
                if (savedInventory) {
                    setInventory(JSON.parse(savedInventory));
                } else {
                    // Default inventory if not exists
                    // const defaultInventory = [
                    //     { id: 1, name: 'Oli Mesin Yamalube 10W-40', brand: 'Yamaha', category: 'Oli', stock: 5, minStock: 10, price: 95000, lastRestocked: '2024-11-15' },
                    //     { id: 2, name: 'Filter Oli Original Honda', brand: 'Honda', category: 'Filter', stock: 3, minStock: 15, price: 45000, lastRestocked: '2024-11-20' },
                    //     { id: 3, name: 'Busi NGK Iridium Racing', brand: 'Universal', category: 'Busi', stock: 8, minStock: 20, price: 85000, lastRestocked: '2024-11-10' },
                    //     { id: 4, name: 'Kampas Rem Depan Suzuki', brand: 'Suzuki', category: 'Rem', stock: 2, minStock: 8, price: 180000, lastRestocked: '2024-10-25' },
                    // ];
                    // setInventory(defaultInventory);
                    // localStorage.setItem('inventory', JSON.stringify(defaultInventory));
                    console.log('inventory kosong');
                }
            } catch (error) {
                console.error('Error loading inventory:', error);
            }
        };

        loadInventory();
    }, []);

    const [recentOrders] = useState<OrderData[]>([
        { id: 'INV-001237', customerName: 'Ahmad Wijaya', service: 'Service Rutin', total: 285000, status: 'completed', date: '08 Des 2024', paymentMethod: 'Cash' },
        { id: 'INV-001238', customerName: 'Siti Nurhaliza', service: 'Tune Up', total: 335000, status: 'completed', date: '08 Des 2024', paymentMethod: 'QRIS' },
        { id: 'INV-001239', customerName: 'Budi Santoso', service: 'Ganti Ban', total: 1150000, status: 'pending', date: '07 Des 2024', paymentMethod: 'Cash' },
        { id: 'INV-001240', customerName: 'Linda Sari', service: 'Service Rutin', total: 190000, status: 'completed', date: '07 Des 2024', paymentMethod: 'QRIS' },
    ]);

    const lowStockParts = inventory.filter(part => part.stock <= part.minStock);

    const [newPart, setNewPart] = useState<NewPart>({
        name: '', brand: '', category: '', stock: 0, minStock: 0, price: 0
    });

    const [newService, setNewService] = useState<NewService>({
        name: '', description: '', price: 0, duration: '', includes: []
    });

    const [newCustomer, setNewCustomer] = useState<NewCustomer>({
        name: '', phone: '', vehicle: '', plate: ''
    });

    const [consultations, setConsultations] = useState<ConsultationData[]>([]);

    const [customers, setCustomers] = useState<CustomerData[]>([
        { id: 1, name: 'Ahmad Wijaya', phone: '081234567890', vehicle: 'Yamaha NMAX 2022', totalSpent: 1250000, lastVisit: '2024-12-08', status: 'active' },
        { id: 2, name: 'Siti Nurhaliza', phone: '081298765432', vehicle: 'Honda Beat 2021', totalSpent: 890000, lastVisit: '2024-12-07', status: 'active' },
        { id: 3, name: 'Budi Santoso', phone: '081345678901', vehicle: 'Suzuki Satria 2020', totalSpent: 2100000, lastVisit: '2024-12-05', status: 'active' },
        { id: 4, name: 'Linda Sari', phone: '081456789012', vehicle: 'Honda Vario 2021', totalSpent: 650000, lastVisit: '2024-12-06', status: 'inactive' },
    ]);

    // Load consultations from localStorage
    useEffect(() => {
        const loadConsultations = () => {
            try {
                const savedConsultations = localStorage.getItem('consultations');
                if (savedConsultations) {
                    const parsedConsultations = JSON.parse(savedConsultations);
                    setConsultations(parsedConsultations);
                } else {
                    // Default consultations if none exist
                    setConsultations([
                        { id: 1, customer: 'Budi Santoso', question: 'Motor saya sering brebet pas hujan, kenapa ya?', status: 'answered', mechanic: 'Joko Prabowo', answer: 'Kemungkinan besar ada masalah di sistem pengapian. Bisa jadi busi basah atau kabel busi bocor.', date: '2024-12-09' },
                        { id: 2, customer: 'Linda Sari', question: 'Berapa biaya bore up 150cc untuk Vixion?', status: 'pending', date: '2024-12-09' },
                        { id: 3, customer: 'Eko Prasetyo', question: 'Apakah bisa custom motor jadi cafe racer?', status: 'answered', mechanic: 'Rudi Hermawan', answer: 'Bisa banget! Range biaya mulai dari 5-15 juta.', date: '2024-12-08' },
                    ]);
                }
            } catch (error) {
                console.error('Error loading consultations:', error);
                setConsultations([
                    { id: 1, customer: 'Budi Santoso', question: 'Motor saya sering brebet pas hujan, kenapa ya?', status: 'answered', mechanic: 'Joko Prabowo', answer: 'Kemungkinan besar ada masalah di sistem pengapian. Bisa jadi busi basah atau kabel busi bocor.', date: '2024-12-09' },
                    { id: 2, customer: 'Linda Sari', question: 'Berapa biaya bore up 150cc untuk Vixion?', status: 'pending', date: '2024-12-09' },
                    { id: 3, customer: 'Eko Prasetyo', question: 'Apakah bisa custom motor jadi cafe racer?', status: 'answered', mechanic: 'Rudi Hermawan', answer: 'Bisa banget! Range biaya mulai dari 5-15 juta.', date: '2024-12-08' },
                ]);
            }
        };

        loadConsultations();

        // Listen for storage changes (when admin updates from other tabs)
        const handleStorageChange = (e: StorageEvent) => {
            if (e.key === 'consultations' && e.newValue) {
                setConsultations(JSON.parse(e.newValue));
            }
        };

        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('adminLoggedIn');
        router.push('/admin/login');
    };

    // Helper function to get appropriate icon for category
    const getCategoryIcon = (category: string) => {
        const iconMap: { [key: string]: string } = {
            'Oli': '🛢️',
            'Filter': '🔧',
            'Busi': '⚡',
            'Rem': '🛑',
            'Ban': '⚫',
            'Aki': '🔋',
            'Rantai': '⛓️',
            'V-Belt': '🔗'
        };
        return iconMap[category] || '🔧'; // Default icon
    };

    const handleAddPart = () => {
        if (!newPart.name || !newPart.brand || !newPart.category) {
            alert('Mohon lengkapi semua field!');
            return;
        }

        const part: PartStock = {
            id: Date.now(), // Use timestamp for unique ID
            ...newPart,
            lastRestocked: new Date().toISOString().split('T')[0]
        };

        const updatedInventory = [...inventory, part];
        setInventory(updatedInventory);

        // Save to localStorage for synchronization
        try {
            localStorage.setItem('inventory', JSON.stringify(updatedInventory));

            // Sync with main page catalog - convert inventory to catalog format
            const savedMainParts = localStorage.getItem('spareParts');
            let mainParts = savedMainParts ? JSON.parse(savedMainParts) : [];

            // Find and update existing part or add new one
            const existingPartIndex = mainParts.findIndex((p: any) => p.name === part.name && p.brand === part.brand);

            const sparePartFormat = {
                id: part.id,
                name: part.name,
                brand: part.brand,
                type: 'Universal', // Default type
                category: part.category,
                stock: part.stock,
                price: part.price,
                estimatedTime: '30 menit', // Default time
                image: getCategoryIcon(part.category) // Dynamic icon based on category
            };

            if (existingPartIndex >= 0) {
                // Update existing part
                mainParts[existingPartIndex] = sparePartFormat;
            } else {
                // Add new part
                mainParts = [...mainParts, sparePartFormat];
            }

            localStorage.setItem('spareParts', JSON.stringify(mainParts));

            // Trigger storage event for other tabs with proper event data
            const storageEvent = new StorageEvent('storage', {
                key: 'inventory',
                newValue: JSON.stringify(updatedInventory),
                oldValue: JSON.stringify(inventory),
                storageArea: localStorage
            });
            window.dispatchEvent(storageEvent);

            // Also trigger spareParts event
            const sparePartsEvent = new StorageEvent('storage', {
                key: 'spareParts',
                newValue: JSON.stringify(mainParts),
                oldValue: savedMainParts,
                storageArea: localStorage
            });
            window.dispatchEvent(sparePartsEvent);

        } catch (error) {
            console.error('Error saving to localStorage:', error);
        }

        setNewPart({ name: '', brand: '', category: '', stock: 0, minStock: 0, price: 0 });
        setShowAddPartModal(false);
        alert('Suku cadang berhasil ditambahkan dan disinkronkan dengan katalog!');
    };

    const handleAddCustomer = () => {
        if (!newCustomer.name || !newCustomer.phone || !newCustomer.vehicle) {
            alert('Mohon lengkapi semua field!');
            return;
        }

        const customer: CustomerData = {
            id: Date.now(), // Use timestamp for unique ID
            ...newCustomer,
            totalSpent: 0,
            lastVisit: new Date().toISOString().split('T')[0],
            status: 'active'
        };

        const updatedCustomers = [...customers, customer];
        setCustomers(updatedCustomers);

        // Save to localStorage for synchronization
        try {
            localStorage.setItem('customers', JSON.stringify(updatedCustomers));
            // Trigger storage event for other tabs
            window.dispatchEvent(new Event('storage'));
        } catch (error) {
            console.error('Error saving customers to localStorage:', error);
        }

        setNewCustomer({ name: '', phone: '', vehicle: '', plate: '' });
        setShowAddCustomerModal(false);
        alert('Pelanggan berhasil ditambahkan!');
    };

    const handleAnswerConsultation = () => {
        if (!consultationAnswer.trim()) {
            alert('Mohon isi jawaban konsultasi!');
            return;
        }

        if (!selectedConsultation) return;

        // Update consultation with answer
        const updatedConsultations = consultations.map(consultation =>
            consultation.id === selectedConsultation.id
                ? {
                    ...consultation,
                    status: 'answered' as const,
                    answer: consultationAnswer,
                    mechanic: 'Admin Bengkel'
                }
                : consultation
        );

        setConsultations(updatedConsultations);

        // Save to localStorage
        try {
            localStorage.setItem('consultations', JSON.stringify(updatedConsultations));
            // Trigger storage event for other tabs
            window.dispatchEvent(new Event('storage'));
        } catch (error) {
            console.error('Error saving consultations:', error);
        }

        alert('Jawaban konsultasi berhasil dikirim!');
        setConsultationAnswer('');
        setShowConsultationModal(false);
        setSelectedConsultation(null);
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'completed':
                return 'bg-green-500/20 text-green-300 border border-green-500/30';
            case 'pending':
                return 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30';
            case 'cancelled':
                return 'bg-red-500/20 text-red-300 border border-red-500/30';
            default:
                return 'bg-gray-500/20 text-gray-300 border border-gray-500/30';
        }
    };

    const getStockStatus = (stock: number, minStock: number) => {
        if (stock <= 0) return { color: 'bg-red-500/20 text-red-300', text: 'Habis' };
        if (stock <= minStock) return { color: 'bg-yellow-500/20 text-yellow-300', text: 'Stok Rendah' };
        return { color: 'bg-green-500/20 text-green-300', text: 'Tersedia' };
    };

    return (
        <div className="min-h-screen bg-gray-950 text-gray-100">
            {/* Header */}
            <header className="bg-gray-900 border-b border-gray-800 sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 py-3">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-1.5 rounded-lg">
                                <Settings className="w-5 h-5" />
                            </div>
                            <div>
                                <h1 className="text-lg font-bold">Admin Dashboard</h1>
                                <p className="text-xs text-gray-400">Workshop Manager Pro</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="text-right">
                                <p className="text-sm font-medium">{adminUsername}</p>
                                <p className="text-xs text-gray-400">Administrator</p>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-1.5 px-2 py-1.5 bg-gray-800 hover:bg-gray-700 rounded-lg text-xs transition-all"
                            >
                                <LogOut className="w-3 h-3" />
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            <div className="max-w-7xl mx-auto px-4 py-4">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
                    <div className="bg-gray-900 border border-gray-800 rounded-xl p-3 hover:border-gray-700 transition-all">
                        <div className="flex items-center justify-between mb-2">
                            <DollarSign className="w-6 h-6 text-green-400" />
                            <span className="text-lg font-bold">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(stats.totalRevenue)}</span>
                        </div>
                        <p className="text-gray-400 text-xs">Total Pendapatan</p>
                        <p className="text-xs text-green-400 mt-0.5">+{stats.monthlyGrowth}% dari bulan lalu</p>
                    </div>

                    <div className="bg-gray-900 border border-gray-800 rounded-xl p-3 hover:border-gray-700 transition-all">
                        <div className="flex items-center justify-between mb-2">
                            <Package className="w-6 h-6 text-blue-400" />
                            <span className="text-lg font-bold">{stats.totalOrders}</span>
                        </div>
                        <p className="text-gray-400 text-xs">Total Pesanan</p>
                        <p className="text-xs text-blue-400 mt-0.5">{stats.dailyOrders} hari ini</p>
                    </div>

                    <div className="bg-gray-900 border border-gray-800 rounded-xl p-3 hover:border-gray-700 transition-all">
                        <div className="flex items-center justify-between mb-2">
                            <Users className="w-6 h-6 text-purple-400" />
                            <span className="text-lg font-bold">{stats.totalCustomers}</span>
                        </div>
                        <p className="text-gray-400 text-xs">Total Pelanggan</p>
                        <p className="text-xs text-purple-400 mt-0.5">12 baru bulan ini</p>
                    </div>

                    <div className="bg-gray-900 border border-gray-800 rounded-xl p-3 hover:border-gray-700 transition-all">
                        <div className="flex items-center justify-between mb-2">
                            <Package className="w-6 h-6 text-yellow-400" />
                            <span className="text-lg font-bold">{stats.totalParts}</span>
                        </div>
                        <p className="text-gray-400 text-xs">Total Suku Cadang</p>
                        <p className="text-xs text-yellow-400 mt-0.5">{lowStockParts.length} stok rendah</p>
                    </div>
                </div>

                {/* Revenue Chart */}
                <div className="mb-4">
                    <RevenueChart />
                </div>

                {/* Navigation Tabs */}
                <div className="bg-gray-900 border border-gray-800 rounded-xl mt-6">
                    <div className="flex border-b border-gray-800 overflow-x-auto">
                        <button
                            onClick={() => setActiveTab('dashboard')}
                            className={`px-6 py-3 font-medium transition-all whitespace-nowrap ${activeTab === 'dashboard' ? 'text-orange-400 border-b-2 border-orange-400' : 'text-gray-400 hover:text-gray-300'
                                }`}
                        >
                            <BarChart3 className="w-5 h-5 inline mr-2" />
                            Dashboard
                        </button>
                        <button
                            onClick={() => setActiveTab('inventory')}
                            className={`px-6 py-3 font-medium transition-all whitespace-nowrap ${activeTab === 'inventory' ? 'text-orange-400 border-b-2 border-orange-400' : 'text-gray-400 hover:text-gray-300'
                                }`}
                        >
                            <Package className="w-5 h-5 inline mr-2" />
                            Inventori
                        </button>
                        <button
                            onClick={() => setActiveTab('orders')}
                            className={`px-6 py-3 font-medium transition-all whitespace-nowrap ${activeTab === 'orders' ? 'text-orange-400 border-b-2 border-orange-400' : 'text-gray-400 hover:text-gray-300'
                                }`}
                        >
                            <FileText className="w-5 h-5 inline mr-2" />
                            Pesanan
                        </button>
                        <button
                            onClick={() => setActiveTab('customers')}
                            className={`px-6 py-3 font-medium transition-all whitespace-nowrap ${activeTab === 'customers' ? 'text-orange-400 border-b-2 border-orange-400' : 'text-gray-400 hover:text-gray-300'
                                }`}
                        >
                            <Users className="w-5 h-5 inline mr-2" />
                            Pelanggan
                        </button>
                        <button
                            onClick={() => setActiveTab('consultations')}
                            className={`px-6 py-3 font-medium transition-all whitespace-nowrap ${activeTab === 'consultations' ? 'text-orange-400 border-b-2 border-orange-400' : 'text-gray-400 hover:text-gray-300'
                                }`}
                        >
                            <MessageSquare className="w-5 h-5 inline mr-2" />
                            Konsultasi
                        </button>
                    </div>

                    <div className="p-6">
                        {/* Dashboard Tab */}
                        {activeTab === 'dashboard' && (
                            <div className="space-y-6">
                                {/* Recent Orders */}
                                <div>
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="text-xl font-bold">Pesanan Terbaru</h3>
                                        <button className="text-orange-400 hover:text-orange-300 text-sm font-medium">
                                            Lihat Semua
                                        </button>
                                    </div>
                                    <div className="space-y-3">
                                        {recentOrders.map((order) => (
                                            <div key={order.id} className="bg-gray-800 border border-gray-700 rounded-lg p-4 hover:border-gray-600 transition-all">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-3 mb-2">
                                                            <span className="font-bold text-gray-100">{order.id}</span>
                                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                                                                {order.status === 'completed' ? 'Selesai' : order.status === 'pending' ? 'Menunggu' : 'Dibatalkan'}
                                                            </span>
                                                        </div>
                                                        <p className="text-gray-300 font-medium">{order.customerName}</p>
                                                        <p className="text-sm text-gray-400">{order.service} • {order.date}</p>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="font-bold text-lg text-green-400">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(order.total)}</p>
                                                        <p className="text-xs text-gray-500">{order.paymentMethod}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Low Stock Alert */}
                                <div>
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="text-xl font-bold">Peringatan Stok Rendah</h3>
                                        <button className="text-orange-400 hover:text-orange-300 text-sm font-medium">
                                            <RefreshCw className="w-4 h-4 inline mr-1" />
                                            Refresh
                                        </button>
                                    </div>
                                    {lowStockParts.length > 0 ? (
                                        <div className="space-y-3">
                                            {lowStockParts.map((part) => {
                                                const stockStatus = getStockStatus(part.stock, part.minStock);
                                                return (
                                                    <div key={part.id} className="bg-gray-800 border border-gray-700 rounded-lg p-4 hover:border-yellow-500/50 transition-all">
                                                        <div className="flex items-center justify-between">
                                                            <div className="flex-1">
                                                                <div className="flex items-center gap-3 mb-2">
                                                                    <AlertTriangle className="w-5 h-5 text-yellow-400" />
                                                                    <span className="font-bold text-gray-100">{part.name}</span>
                                                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${stockStatus.color}`}>
                                                                        {stockStatus.text}
                                                                    </span>
                                                                </div>
                                                                <p className="text-sm text-gray-400">{part.brand} • {part.category}</p>
                                                                <p className="text-xs text-gray-500 mt-1">Stok: {part.stock} / Minimum: {part.minStock}</p>
                                                            </div>
                                                            <div className="text-right">
                                                                <p className="font-bold text-lg text-yellow-400">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(part.price)}</p>
                                                                <p className="text-xs text-gray-500">Terakhir restock: {part.lastRestocked}</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    ) : (
                                        <div className="bg-gray-800 border border-gray-700 rounded-lg p-8 text-center">
                                            <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-3" />
                                            <p className="text-gray-300">Tidak ada peringatan stok rendah</p>
                                            <p className="text-sm text-gray-500 mt-1">Semua suku cadang memiliki stok yang cukup</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Inventory Tab */}
                        {activeTab === 'inventory' && (
                            <div>
                                <div className="flex items-center justify-between mb-6">
                                    <h2 className="text-2xl font-bold">Manajemen Inventori</h2>
                                    <button
                                        onClick={() => setShowAddPartModal(true)}
                                        className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-all"
                                    >
                                        <Plus className="w-5 h-5" />
                                        Tambah Suku Cadang
                                    </button>
                                </div>

                                <div className="mb-4">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                                        <input
                                            type="text"
                                            placeholder="Cari suku cadang..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-10 pr-4 py-3 text-gray-100 placeholder-gray-500 focus:outline-none focus:border-orange-500"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {inventory.map((part) => {
                                        const stockStatus = getStockStatus(part.stock, part.minStock);
                                        return (
                                            <div key={part.id} className="bg-gray-800 border border-gray-700 rounded-xl p-5 hover:border-gray-600 transition-all">
                                                <div className="flex items-start justify-between mb-3">
                                                    <div>
                                                        <h3 className="font-bold text-gray-100">{part.name}</h3>
                                                        <p className="text-sm text-gray-400">{part.brand} • {part.category}</p>
                                                    </div>
                                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${stockStatus.color}`}>
                                                        {stockStatus.text}
                                                    </span>
                                                </div>

                                                <div className="space-y-2 mb-4">
                                                    <div className="flex justify-between text-sm">
                                                        <span className="text-gray-400">Stok:</span>
                                                        <span className={part.stock <= 0 ? 'text-red-400' : part.stock <= part.minStock ? 'text-yellow-400' : 'text-green-400'}>
                                                            {part.stock} unit
                                                        </span>
                                                    </div>
                                                    <div className="flex justify-between text-sm">
                                                        <span className="text-gray-400">Minimum:</span>
                                                        <span className="text-gray-300">{part.minStock} unit</span>
                                                    </div>
                                                    <div className="flex justify-between text-sm">
                                                        <span className="text-gray-400">Harga:</span>
                                                        <span className="text-green-400 font-medium">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(part.price)}</span>
                                                    </div>
                                                    <div className="flex justify-between text-sm">
                                                        <span className="text-gray-400">Terakhir restock:</span>
                                                        <span className="text-gray-300">{part.lastRestocked}</span>
                                                    </div>
                                                </div>

                                                <div className="flex gap-2">
                                                    <button className="flex-1 px-3 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2">
                                                        <Edit className="w-4 h-4" />
                                                        Edit
                                                    </button>
                                                    <button className="flex-1 px-3 py-2 bg-orange-600 hover:bg-orange-700 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2">
                                                        <Plus className="w-4 h-4" />
                                                        Restock
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Orders Tab */}
                        {activeTab === 'orders' && (
                            <div>
                                <div className="flex items-center justify-between mb-6">
                                    <h2 className="text-2xl font-bold">Manajemen Pesanan</h2>
                                    <div className="flex gap-3">
                                        <select
                                            value={selectedPeriod}
                                            onChange={(e) => setSelectedPeriod(e.target.value)}
                                            className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-orange-500"
                                        >
                                            <option value="today">Hari Ini</option>
                                            <option value="week">Minggu Ini</option>
                                            <option value="month">Bulan Ini</option>
                                            <option value="year">Tahun Ini</option>
                                        </select>
                                        <button className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-all">
                                            <Download className="w-5 h-5" />
                                            Export
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    {recentOrders.map((order) => (
                                        <div key={order.id} className="bg-gray-800 border border-gray-700 rounded-xl p-6 hover:border-gray-600 transition-all">
                                            <div className="flex items-center justify-between mb-4">
                                                <div className="flex items-center gap-3">
                                                    <span className="font-bold text-xl text-gray-100">{order.id}</span>
                                                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                                                        {order.status === 'completed' ? 'Selesai' : order.status === 'pending' ? 'Menunggu' : 'Dibatalkan'}
                                                    </span>
                                                </div>
                                                <div className="flex gap-2">
                                                    <button className="p-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-all">
                                                        <Eye className="w-4 h-4" />
                                                    </button>
                                                    <button className="p-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-all">
                                                        <Download className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                <div>
                                                    <p className="text-sm text-gray-400 mb-1">Pelanggan</p>
                                                    <p className="font-medium text-gray-100">{order.customerName}</p>
                                                </div>
                                                <div>
                                                    <p className="text-sm text-gray-400 mb-1">Layanan</p>
                                                    <p className="font-medium text-gray-100">{order.service}</p>
                                                </div>
                                                <div>
                                                    <p className="text-sm text-gray-400 mb-1">Tanggal</p>
                                                    <p className="font-medium text-gray-100">{order.date}</p>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 pt-4 border-t border-gray-700">
                                                <div>
                                                    <p className="text-sm text-gray-400 mb-1">Total</p>
                                                    <p className="font-bold text-xl text-green-400">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(order.total)}</p>
                                                </div>
                                                <div>
                                                    <p className="text-sm text-gray-400 mb-1">Metode Pembayaran</p>
                                                    <p className="font-medium text-gray-100">{order.paymentMethod}</p>
                                                </div>
                                                <div className="flex items-end">
                                                    <button className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 px-4 py-2 rounded-lg font-medium transition-all text-white">
                                                        Detail Pesanan
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Customers Tab */}
                        {activeTab === 'customers' && (
                            <div>
                                <div className="flex items-center justify-between mb-6">
                                    <h2 className="text-2xl font-bold">Manajemen Pelanggan</h2>
                                    <button
                                        onClick={() => setShowAddCustomerModal(true)}
                                        className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-all"
                                    >
                                        <Plus className="w-5 h-5" />
                                        Tambah Pelanggan
                                    </button>
                                </div>

                                <div className="mb-4">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                                        <input
                                            type="text"
                                            placeholder="Cari pelanggan..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-10 pr-4 py-3 text-gray-100 placeholder-gray-500 focus:outline-none focus:border-orange-500"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {customers.map((customer) => (
                                        <div key={customer.id} className="bg-gray-800 border border-gray-700 rounded-xl p-5 hover:border-gray-600 transition-all">
                                            <div className="flex items-start justify-between mb-4">
                                                <div className="flex items-start gap-3">
                                                    <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full flex items-center justify-center text-lg font-bold">
                                                        {customer.name.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <h3 className="font-bold text-gray-100">{customer.name}</h3>
                                                        <p className="text-sm text-gray-400">{customer.phone}</p>
                                                    </div>
                                                </div>
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${customer.status === 'active'
                                                    ? 'bg-green-500/20 text-green-300 border border-green-500/30'
                                                    : 'bg-gray-500/20 text-gray-300 border border-gray-500/30'
                                                    }`}>
                                                    {customer.status === 'active' ? 'Aktif' : 'Nonaktif'}
                                                </span>
                                            </div>

                                            <div className="space-y-2 mb-4">
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-gray-400">Kendaraan:</span>
                                                    <span className="text-gray-300">{customer.vehicle}</span>
                                                </div>
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-gray-400">Total Pengeluaran:</span>
                                                    <span className="text-green-400 font-medium">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(customer.totalSpent)}</span>
                                                </div>
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-gray-400">Kunjungan Terakhir:</span>
                                                    <span className="text-gray-300">{customer.lastVisit}</span>
                                                </div>
                                            </div>

                                            <div className="flex gap-2">
                                                <button className="flex-1 px-3 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 text-white">
                                                    <History className="w-4 h-4" />
                                                    Riwayat
                                                </button>
                                                <button className="flex-1 px-3 py-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 text-white">
                                                    <Edit className="w-4 h-4" />
                                                    Edit
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Consultations Tab */}
                        {activeTab === 'consultations' && (
                            <div>
                                <div className="flex items-center justify-between mb-6">
                                    <h2 className="text-2xl font-bold">Manajemen Konsultasi</h2>
                                    <div className="flex gap-3">
                                        <span className="px-3 py-2 bg-yellow-500/20 text-yellow-300 rounded-lg text-sm font-medium border border-yellow-500/30">
                                            {consultations.filter(c => c.status === 'pending').length} Menunggu
                                        </span>
                                        <span className="px-3 py-2 bg-green-500/20 text-green-300 rounded-lg text-sm font-medium border border-green-500/30">
                                            {consultations.filter(c => c.status === 'answered').length} Terjawab
                                        </span>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    {consultations.map((consultation) => (
                                        <div key={consultation.id} className="bg-gray-800 border border-gray-700 rounded-xl p-6 hover:border-gray-600 transition-all">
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
                                                <span className={`px-3 py-1 rounded-full text-sm font-medium ${consultation.status === 'answered'
                                                    ? 'bg-green-500/20 text-green-300 border border-green-500/30'
                                                    : 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30'
                                                    }`}>
                                                    {consultation.status === 'answered' ? 'Terjawab' : 'Menunggu'}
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

                                            {consultation.status === 'pending' && (
                                                <div className="mt-4 flex gap-3">
                                                    <button
                                                        onClick={() => {
                                                            setSelectedConsultation(consultation);
                                                            setShowConsultationModal(true);
                                                        }}
                                                        className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 px-4 py-2 rounded-lg font-medium transition-all text-white"
                                                    >
                                                        Jawab Konsultasi
                                                    </button>
                                                    <button className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg font-medium transition-all text-white">
                                                        Tunda
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Modal Tambah Suku Cadang */}
            {showAddPartModal && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
                    <div className="bg-gray-900 border border-gray-800 rounded-xl max-w-md w-full p-6">
                        <h2 className="text-xl font-bold mb-4">Tambah Suku Cadang Baru</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">Nama Suku Cadang</label>
                                <input
                                    type="text"
                                    value={newPart.name}
                                    onChange={(e) => setNewPart({ ...newPart, name: e.target.value })}
                                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:border-orange-500"
                                    placeholder="Masukkan nama suku cadang..."
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">Merek</label>
                                <input
                                    type="text"
                                    value={newPart.brand}
                                    onChange={(e) => setNewPart({ ...newPart, brand: e.target.value })}
                                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:border-orange-500"
                                    placeholder="Masukkan merek..."
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">Kategori</label>
                                <select
                                    value={newPart.category}
                                    onChange={(e) => setNewPart({ ...newPart, category: e.target.value })}
                                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:border-orange-500"
                                >
                                    <option value="">Pilih Kategori</option>
                                    <option value="Oli">Oli</option>
                                    <option value="Filter">Filter</option>
                                    <option value="Busi">Busi</option>
                                    <option value="Rem">Rem</option>
                                    <option value="Ban">Ban</option>
                                    <option value="Aki">Aki</option>
                                    <option value="Rantai">Rantai</option>
                                    <option value="V-Belt">V-Belt</option>
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-2">Stok</label>
                                    <input
                                        type="number"
                                        value={newPart.stock}
                                        onChange={(e) => setNewPart({ ...newPart, stock: parseInt(e.target.value) || 0 })}
                                        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:border-orange-500"
                                        placeholder="0"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-2">Stok Minimum</label>
                                    <input
                                        type="number"
                                        value={newPart.minStock}
                                        onChange={(e) => setNewPart({ ...newPart, minStock: parseInt(e.target.value) || 0 })}
                                        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:border-orange-500"
                                        placeholder="0"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">Harga</label>
                                <input
                                    type="number"
                                    value={newPart.price}
                                    onChange={(e) => setNewPart({ ...newPart, price: parseInt(e.target.value) || 0 })}
                                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:border-orange-500"
                                    placeholder="0"
                                />
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button
                                    onClick={() => setShowAddPartModal(false)}
                                    className="flex-1 bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded-lg font-medium transition-all"
                                >
                                    Batal
                                </button>
                                <button
                                    onClick={handleAddPart}
                                    className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 px-4 py-2 rounded-lg font-medium transition-all"
                                >
                                    Tambah
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Tambah Pelanggan */}
            {showAddCustomerModal && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
                    <div className="bg-gray-900 border border-gray-800 rounded-xl max-w-md w-full p-6">
                        <h2 className="text-xl font-bold mb-4">Tambah Pelanggan Baru</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">Nama Lengkap</label>
                                <input
                                    type="text"
                                    value={newCustomer.name}
                                    onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
                                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:border-orange-500"
                                    placeholder="Masukkan nama lengkap..."
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">Nomor Telepon</label>
                                <input
                                    type="text"
                                    value={newCustomer.phone}
                                    onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })}
                                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:border-orange-500"
                                    placeholder="Masukkan nomor telepon..."
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">Kendaraan</label>
                                <input
                                    type="text"
                                    value={newCustomer.vehicle}
                                    onChange={(e) => setNewCustomer({ ...newCustomer, vehicle: e.target.value })}
                                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:border-orange-500"
                                    placeholder="Contoh: Yamaha NMAX 2022"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">Plat Nomor</label>
                                <input
                                    type="text"
                                    value={newCustomer.plate}
                                    onChange={(e) => setNewCustomer({ ...newCustomer, plate: e.target.value })}
                                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:border-orange-500"
                                    placeholder="Contoh: B 1234 XYZ"
                                />
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button
                                    onClick={() => setShowAddCustomerModal(false)}
                                    className="flex-1 bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded-lg font-medium transition-all"
                                >
                                    Batal
                                </button>
                                <button
                                    onClick={handleAddCustomer}
                                    className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 px-4 py-2 rounded-lg font-medium transition-all"
                                >
                                    Tambah
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Jawab Konsultasi */}
            {showConsultationModal && selectedConsultation && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
                    <div className="bg-gray-900 border border-gray-800 rounded-xl max-w-2xl w-full p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-bold">Jawab Konsultasi</h2>
                            <button
                                onClick={() => setShowConsultationModal(false)}
                                className="text-gray-400 hover:text-gray-300"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <p className="text-sm text-gray-400 mb-2">Dari:</p>
                                <p className="font-medium text-gray-100">{selectedConsultation.customer}</p>
                            </div>

                            <div>
                                <p className="text-sm text-gray-400 mb-2">Pertanyaan:</p>
                                <div className="bg-gray-800 rounded-lg p-4">
                                    <p className="text-gray-100">{selectedConsultation.question}</p>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">Jawaban Anda</label>
                                <textarea
                                    value={consultationAnswer}
                                    onChange={(e) => setConsultationAnswer(e.target.value)}
                                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-orange-500 h-32 resize-none"
                                    placeholder="Tulis jawaban konsultasi di sini..."
                                />
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button
                                    onClick={() => setShowConsultationModal(false)}
                                    className="flex-1 bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded-lg font-medium transition-all"
                                >
                                    Batal
                                </button>
                                <button
                                    onClick={handleAnswerConsultation}
                                    className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 px-4 py-2 rounded-lg font-medium transition-all"
                                >
                                    Kirim Jawaban
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default function AdminPage() {
    const [isLoading, setIsLoading] = useState(true);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const router = useRouter();

    useEffect(() => {
        const checkLoginStatus = () => {
            const adminLoggedIn = localStorage.getItem('adminLoggedIn');
            if (adminLoggedIn === 'true') {
                setIsLoggedIn(true);
            } else {
                router.push('/admin/login');
            }
            setIsLoading(false);
        };

        checkLoginStatus();
    }, [router]);

    if (isLoading) {
        return <LoadingScreen />;
    }

    if (!isLoggedIn) {
        return null;
    }

    return <AdminDashboard />;
}