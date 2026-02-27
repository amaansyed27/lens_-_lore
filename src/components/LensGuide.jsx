import React, { useState, useRef, useCallback } from 'react';
import { Camera, Upload, Image, Sun, Aperture, Lightbulb, AlertCircle, Palette, Video, X } from 'lucide-react';
import { analyzePhoto } from '../services/gemini';
import Polo from './Polo';

export default function LensGuide() {
    const [previewUrl, setPreviewUrl] = useState(null);
    const [analyzing, setAnalyzing] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);
    const [dragActive, setDragActive] = useState(false);
    const [showFilterPreview, setShowFilterPreview] = useState(false);
    const [cameraActive, setCameraActive] = useState(false);
    const fileInputRef = useRef(null);
    const cameraInputRef = useRef(null);
    const videoRef = useRef(null);
    const streamRef = useRef(null);

    const processImage = useCallback(async (file) => {
        const reader = new FileReader();
        reader.onload = async (e) => {
            setPreviewUrl(e.target.result);
            setAnalyzing(true);
            setResult(null);
            setError(null);
            setShowFilterPreview(false);

            try {
                const base64Data = e.target.result.split(',')[1];
                const analysis = await analyzePhoto(base64Data, file.type);
                setResult(analysis);
            } catch (err) {
                console.error('Photo analysis failed:', err);
                setError(err.message || 'Failed to analyze photo.');
            }
            setAnalyzing(false);
        };
        reader.readAsDataURL(file);
    }, []);

    const handleFile = (file) => {
        if (file && file.type.startsWith('image/')) {
            stopCamera();
            processImage(file);
        }
    };

    const handleDrop = (e) => { e.preventDefault(); setDragActive(false); handleFile(e.dataTransfer.files[0]); };
    const handleDragOver = (e) => { e.preventDefault(); setDragActive(true); };
    const handleDragLeave = () => setDragActive(false);
    const handleFileInput = (e) => handleFile(e.target.files[0]);

    const startCamera = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
            });
            streamRef.current = stream;
            setCameraActive(true);
            setTimeout(() => {
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    videoRef.current.play().catch(() => { });
                }
            }, 100);
        } catch (err) {
            console.error('Camera access denied:', err);
            cameraInputRef.current?.click();
        }
    };

    const stopCamera = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
        setCameraActive(false);
    };

    const capturePhoto = () => {
        if (!videoRef.current) return;
        const canvas = document.createElement('canvas');
        canvas.width = videoRef.current.videoWidth || 1280;
        canvas.height = videoRef.current.videoHeight || 720;
        canvas.getContext('2d').drawImage(videoRef.current, 0, 0);
        canvas.toBlob((blob) => {
            if (blob) {
                stopCamera();
                processImage(new File([blob], 'camera.jpg', { type: 'image/jpeg' }));
            }
        }, 'image/jpeg', 0.9);
    };

    const reset = () => {
        setPreviewUrl(null); setResult(null); setAnalyzing(false);
        setError(null); setShowFilterPreview(false); stopCamera();
    };

    return (
        <div className="p-4 lg:p-6 max-w-3xl mx-auto">
            {/* Header */}
            <div className="flex items-center gap-2.5 mb-4">
                <div className="bg-accent-orange border-2 border-ink p-2 shadow-brutal-sm">
                    <Camera size={16} />
                </div>
                <div>
                    <h3 className="text-lg font-black">The Lens Guide</h3>
                    <p className="text-xs text-ink/40">Powered by Gemini Vision</p>
                </div>
            </div>

            {/* Camera View */}
            {cameraActive && (
                <div className="border-2 border-ink overflow-hidden mb-4 relative bg-ink shadow-brutal-sm">
                    <video ref={videoRef} autoPlay playsInline muted className="w-full h-56 lg:h-64 object-cover" />
                    <div className="absolute bottom-0 left-0 right-0 p-3 flex items-center justify-center gap-4 bg-gradient-to-t from-ink/70 to-transparent">
                        <button onClick={stopCamera} className="px-4 py-2 bg-paper border-2 border-ink text-sm font-bold">Cancel</button>
                        <button onClick={capturePhoto} className="w-14 h-14 rounded-full border-4 border-paper bg-accent-orange flex items-center justify-center">
                            <Camera size={22} className="text-ink" />
                        </button>
                        <div className="w-16" />
                    </div>
                </div>
            )}

            {/* Upload area */}
            {!previewUrl && !cameraActive && (
                <div className="space-y-3">
                    <div
                        onDrop={handleDrop}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onClick={() => fileInputRef.current?.click()}
                        className={`border-2 border-ink border-dashed p-8 lg:p-10 flex flex-col items-center justify-center cursor-pointer transition-all shadow-brutal-sm ${dragActive ? 'bg-accent-orange/10' : 'hover:bg-accent-yellow/5'
                            }`}
                    >
                        <Upload size={28} className="text-ink/30 mb-3" />
                        <p className="text-sm font-bold mb-1">Drop your travel photo here</p>
                        <p className="text-xs text-ink/30">or click to browse — JPG, PNG, WebP</p>
                        <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileInput} className="hidden" />
                    </div>

                    <button onClick={startCamera} className="w-full py-2.5 border-2 border-ink bg-accent-orange text-sm font-bold flex items-center justify-center gap-2 shadow-brutal-sm hover:shadow-none transition-shadow">
                        <Video size={16} /> Open Camera
                    </button>
                    <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" onChange={handleFileInput} className="hidden" />
                </div>
            )}

            {/* Results */}
            {previewUrl && (
                <div className="space-y-4">
                    {/* Image */}
                    <div className="border-2 border-ink overflow-hidden relative shadow-brutal-sm">
                        <img src={previewUrl} alt="Travel photo" className="w-full h-48 lg:h-56 object-cover" />
                        {showFilterPreview && result?.filterVibe && (
                            <div className="absolute inset-0 pointer-events-none transition-opacity duration-500" style={{ backgroundColor: result.filterVibe.overlay }} />
                        )}
                        <button onClick={reset} className="absolute top-2 right-2 w-7 h-7 bg-paper/90 border-2 border-ink flex items-center justify-center">
                            <X size={13} />
                        </button>
                    </div>

                    {/* Loading */}
                    {analyzing && (
                        <div className="border-2 border-ink p-8 flex flex-col items-center gap-3 shadow-brutal-sm">
                            <Polo size={40} />
                            <p className="text-sm font-bold animate-pulse">Polo is analyzing your photo…</p>
                        </div>
                    )}

                    {/* Error */}
                    {error && (
                        <div className="border-2 border-ink p-4 bg-accent-orange/10">
                            <div className="flex items-center gap-2 mb-1.5">
                                <AlertCircle size={14} className="text-accent-orange" />
                                <span className="text-sm font-bold">Analysis Failed</span>
                            </div>
                            <p className="text-xs text-ink/60">{error}</p>
                        </div>
                    )}

                    {/* Analysis Results */}
                    {result && (
                        <div className="space-y-3">
                            {/* Historical Fact */}
                            <div className="border-2 border-ink p-4 shadow-brutal-sm">
                                <div className="flex items-center gap-2 mb-2">
                                    <div className="bg-accent-yellow border-2 border-ink p-1.5">
                                        <Lightbulb size={12} />
                                    </div>
                                    <span className="text-xs font-black uppercase tracking-wider text-ink/50">🏛️ Historical Context</span>
                                </div>
                                <p className="text-sm leading-relaxed text-ink/80">{result.historicalFact}</p>
                            </div>

                            {/* Filter Vibe */}
                            {result.filterVibe && (
                                <div className="border-2 border-accent-orange p-4 shadow-brutal-sm">
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center gap-2">
                                            <div className="bg-accent-orange border-2 border-ink p-1.5">
                                                <Palette size={12} />
                                            </div>
                                            <span className="text-xs font-black uppercase tracking-wider text-ink/50">🎨 Filter Vibe</span>
                                        </div>
                                        <button
                                            onClick={() => setShowFilterPreview(!showFilterPreview)}
                                            className={`text-xs font-bold px-3 py-1 border-2 border-ink transition-all ${showFilterPreview ? 'bg-accent-orange' : 'bg-paper hover:bg-accent-orange/20'
                                                }`}
                                        >
                                            {showFilterPreview ? '✨ ON' : 'Preview'}
                                        </button>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 border-2 border-ink flex-shrink-0" style={{ backgroundColor: result.filterVibe.overlay }} />
                                        <div>
                                            <p className="text-sm font-bold">{result.filterVibe.name}</p>
                                            <p className="text-xs text-ink/50 mt-0.5">{result.filterVibe.description}</p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Camera Settings + Framing — side by side on desktop */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                                <div className="border-2 border-ink p-4 shadow-brutal-sm">
                                    <div className="flex items-center gap-2 mb-3">
                                        <div className="bg-accent-mint border-2 border-ink p-1.5">
                                            <Aperture size={12} />
                                        </div>
                                        <span className="text-xs font-black uppercase tracking-wider text-ink/50">📸 Settings</span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        {[
                                            ['ISO', result.cameraSettings.iso],
                                            ['Aperture', result.cameraSettings.aperture],
                                            ['Shutter', result.cameraSettings.shutter],
                                            ['Focal', result.cameraSettings.focalLength],
                                        ].map(([label, value]) => (
                                            <div key={label} className="border border-ink/20 p-2 text-center">
                                                <p className="text-[10px] uppercase font-bold text-ink/30">{label}</p>
                                                <p className="text-base font-black">{value}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="border-2 border-ink p-4 shadow-brutal-sm">
                                    <div className="flex items-center gap-2 mb-3">
                                        <div className="bg-accent-orange border-2 border-ink p-1.5">
                                            <Camera size={12} />
                                        </div>
                                        <span className="text-xs font-black uppercase tracking-wider text-ink/50">🖼️ Framing</span>
                                    </div>
                                    <p className="text-sm leading-relaxed text-ink/70">{result.framingAdvice}</p>
                                    <div className="mt-3 flex items-center gap-2 px-2 py-1.5 bg-accent-yellow/10 border border-ink/10">
                                        <Sun size={12} className="text-accent-orange" />
                                        <span className="text-xs font-semibold">{result.lighting}</span>
                                    </div>
                                </div>
                            </div>

                            <button onClick={reset} className="w-full py-2.5 border-2 border-ink bg-accent-mint text-sm font-bold flex items-center justify-center gap-2 shadow-brutal-sm">
                                <Image size={15} /> Analyze Another Photo
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
