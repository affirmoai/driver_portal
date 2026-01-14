'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Html5Qrcode, Html5QrcodeScannerState } from 'html5-qrcode';
import api from '@/lib/api';
import { XMarkIcon, CheckCircleIcon, ExclamationCircleIcon } from '@heroicons/react/24/solid';

interface ScanResult {
    success: boolean;
    message: string;
    van_id?: string;
    fuel_card?: string;
    package_count?: number;
    auto_checked_in: boolean;
}

export default function ScanPage() {
    const router = useRouter();
    const scannerRef = useRef<Html5Qrcode | null>(null);
    const [isScanning, setIsScanning] = useState(false);
    const [scanResult, setScanResult] = useState<ScanResult | null>(null);
    const [error, setError] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);

    const stopScanner = useCallback(async () => {
        if (scannerRef.current) {
            try {
                const state = scannerRef.current.getState();
                if (state === Html5QrcodeScannerState.SCANNING) {
                    await scannerRef.current.stop();
                }
            } catch (err) {
                console.error('Error stopping scanner:', err);
            }
        }
    }, []);

    const startScanner = useCallback(async () => {
        setError('');
        setScanResult(null);

        try {
            if (!scannerRef.current) {
                scannerRef.current = new Html5Qrcode('qr-reader');
            }

            await scannerRef.current.start(
                { facingMode: 'environment' },
                {
                    fps: 10,
                    qrbox: { width: 250, height: 250 },
                },
                async (decodedText) => {
                    // Stop scanning immediately
                    await stopScanner();
                    setIsScanning(false);
                    setIsProcessing(true);

                    try {
                        // Send QR data to backend
                        const result = await api.scanQR(decodedText);
                        setScanResult(result);
                    } catch (err: unknown) {
                        setError(err instanceof Error ? err.message : 'Scan processing failed');
                    } finally {
                        setIsProcessing(false);
                    }
                },
                (errorMessage) => {
                    // Ignore decoding errors (these happen on every frame without a QR code)
                    console.debug('QR scan attempt:', errorMessage);
                }
            );

            setIsScanning(true);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Failed to start camera');
            setIsScanning(false);
        }
    }, [stopScanner]);

    useEffect(() => {
        startScanner();

        return () => {
            stopScanner();
        };
    }, [startScanner, stopScanner]);

    const handleRetry = () => {
        setScanResult(null);
        setError('');
        startScanner();
    };

    const handleClose = () => {
        router.back();
    };

    return (
        <div className="min-h-screen bg-black flex flex-col">
            {/* Header */}
            <header className="absolute top-0 left-0 right-0 z-50 flex items-center justify-between p-4">
                <button
                    onClick={handleClose}
                    className="p-2 bg-black/50 rounded-full text-white backdrop-blur-sm"
                >
                    <XMarkIcon className="w-6 h-6" />
                </button>
                <h1 className="text-white font-semibold">Scan QR Code</h1>
                <div className="w-10"></div>
            </header>

            {/* Scanner Area */}
            <div className="flex-1 flex items-center justify-center relative">
                {/* QR Reader Container */}
                <div id="qr-reader" className="w-full max-w-sm"></div>

                {/* Scanning Overlay */}
                {isScanning && !scanResult && !error && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div className="w-64 h-64 border-2 border-teal-400 rounded-2xl relative">
                            <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-teal-400 rounded-tl-xl"></div>
                            <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-teal-400 rounded-tr-xl"></div>
                            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-teal-400 rounded-bl-xl"></div>
                            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-teal-400 rounded-br-xl"></div>
                            {/* Scanning line animation */}
                            <div className="absolute left-2 right-2 h-0.5 bg-teal-400 animate-scan"></div>
                        </div>
                    </div>
                )}

                {/* Processing State */}
                {isProcessing && (
                    <div className="absolute inset-0 bg-black/80 flex items-center justify-center">
                        <div className="text-center">
                            <div className="w-12 h-12 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                            <p className="text-white">Processing scan...</p>
                        </div>
                    </div>
                )}

                {/* Scan Result */}
                {scanResult && (
                    <div className="absolute inset-0 bg-black/90 flex items-center justify-center p-6">
                        <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
                            <div className="text-center mb-4">
                                {scanResult.success ? (
                                    <CheckCircleIcon className="w-16 h-16 text-green-500 mx-auto mb-3" />
                                ) : (
                                    <ExclamationCircleIcon className="w-16 h-16 text-red-500 mx-auto mb-3" />
                                )}
                                <h2 className="text-xl font-bold text-gray-900 mb-2">
                                    {scanResult.success ? 'Scan Successful!' : 'Scan Failed'}
                                </h2>
                                <p className="text-gray-600">{scanResult.message}</p>
                            </div>

                            {scanResult.success && (
                                <div className="bg-gray-50 rounded-xl p-4 mb-4 space-y-2">
                                    {scanResult.van_id && (
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Van ID</span>
                                            <span className="font-semibold">{scanResult.van_id}</span>
                                        </div>
                                    )}
                                    {scanResult.fuel_card && (
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Fuel Card</span>
                                            <span className="font-semibold">{scanResult.fuel_card}</span>
                                        </div>
                                    )}
                                    {scanResult.package_count !== undefined && (
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Packages</span>
                                            <span className="font-semibold">{scanResult.package_count}</span>
                                        </div>
                                    )}
                                    {scanResult.auto_checked_in && (
                                        <div className="mt-2 p-2 bg-green-50 rounded-lg text-green-700 text-sm text-center">
                                            ✓ You are now checked in!
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className="flex gap-3">
                                <button
                                    onClick={handleRetry}
                                    className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-xl transition-colors"
                                >
                                    Scan Again
                                </button>
                                <button
                                    onClick={() => router.push('/today')}
                                    className="flex-1 py-3 bg-teal-600 hover:bg-teal-700 text-white font-medium rounded-xl transition-colors"
                                >
                                    Done
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Error State */}
                {error && !scanResult && (
                    <div className="absolute inset-0 bg-black/90 flex items-center justify-center p-6">
                        <div className="bg-white rounded-2xl p-6 w-full max-w-sm text-center">
                            <ExclamationCircleIcon className="w-16 h-16 text-red-500 mx-auto mb-3" />
                            <h2 className="text-xl font-bold text-gray-900 mb-2">Error</h2>
                            <p className="text-gray-600 mb-4">{error}</p>
                            <button
                                onClick={handleRetry}
                                className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white font-medium rounded-xl transition-colors"
                            >
                                Try Again
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Instructions */}
            {isScanning && !scanResult && !error && (
                <div className="absolute bottom-8 left-0 right-0 text-center">
                    <p className="text-white/80 text-sm">
                        Point your camera at the QR code on your van or equipment
                    </p>
                </div>
            )}

            {/* Custom styles for scanning animation */}
            <style jsx>{`
        @keyframes scan {
          0% {
            top: 0;
          }
          50% {
            top: calc(100% - 2px);
          }
          100% {
            top: 0;
          }
        }
        .animate-scan {
          animation: scan 2s ease-in-out infinite;
        }
      `}</style>
        </div>
    );
}
