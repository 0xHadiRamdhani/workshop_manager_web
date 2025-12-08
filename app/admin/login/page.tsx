'use client';

import React, { useState } from 'react';
import { Lock, User, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function AdminLogin() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        // Validasi basic
        if (!username || !password) {
            setError('Mohon lengkapi username dan password');
            setIsLoading(false);
            return;
        }

        // Simulasi login admin (hardcoded untuk demo)
        setTimeout(() => {
            if (username === 'admin' && password === 'adminbanimasum') {
                // Simpan status login di localStorage
                localStorage.setItem('adminLoggedIn', 'true');
                localStorage.setItem('adminUsername', username);
                router.push('/admin');
            } else {
                setError('Username atau password salah');
            }
            setIsLoading(false);
        }, 1000);
    };

    return (
        <div className="min-h-screen bg-gray-950 text-gray-100 flex items-center justify-center">
            <div className="max-w-md w-full mx-4">
                {/* Header */}
                <div className="text-center mb-8">
                    <Link href="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-gray-300 mb-4">
                        <ArrowLeft className="w-4 h-4" />
                        Kembali ke Beranda
                    </Link>
                    <div className="flex justify-center mb-4">
                        <div className="bg-gradient-to-br from-orange-500 to-red-600 p-3 rounded-xl">
                            <Lock className="w-8 h-8" />
                        </div>
                    </div>
                    <h1 className="text-2xl font-bold mb-2">Admin Login</h1>
                    <p className="text-gray-400">Masuk ke panel administrasi Workshop Manager</p>
                </div>

                {/* Login Form */}
                <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
                    <form onSubmit={handleLogin} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">
                                Username
                            </label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                                <input
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-10 pr-4 py-3 text-gray-100 placeholder-gray-500 focus:outline-none focus:border-orange-500"
                                    placeholder="Masukkan username"
                                    disabled={isLoading}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">
                                Password
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-10 pr-12 py-3 text-gray-100 placeholder-gray-500 focus:outline-none focus:border-orange-500"
                                    placeholder="Masukkan password"
                                    disabled={isLoading}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-300"
                                >
                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <div className="p-3 bg-red-500/20 border border-red-500/30 rounded-lg">
                                <p className="text-sm text-red-300">{error}</p>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 disabled:opacity-50 disabled:cursor-not-allowed py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2 text-white"
                        >
                            {isLoading ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    Memproses...
                                </>
                            ) : (
                                <>
                                    <Lock className="w-5 h-5" />
                                    Login Admin
                                </>
                            )}
                        </button>
                    </form>

                    {/* Security Notice */}
                    <div className="mt-6 p-4 bg-blue-500/10 rounded-lg border border-blue-500/30">
                        <h3 className="text-sm font-medium text-blue-300 mb-2">Keamanan:</h3>
                        <p className="text-xs text-blue-400">
                            Pastikan Anda memiliki akses admin yang sah sebelum login.
                        </p>
                    </div>
                </div>

                {/* Footer */}
                <div className="text-center mt-6 text-gray-500 text-sm">
                    <p>Workshop Manager Pro © 2024</p>
                    <p>SMK Bani Ma'sum</p>
                </div>
            </div>
        </div>
    );
}