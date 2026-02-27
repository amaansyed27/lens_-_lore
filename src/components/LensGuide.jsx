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
            // Wait for React to render the video element, then attach stream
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
        const ctx = canvas.getContext('2d');
        ctx.drawImage(videoRef.current, 0, 0);

        canvas.toBlob((blob) => {
            if (blob) {
                const file = new File([blob], 'camera-capture.jpg', { type: 'image/jpeg' });
                stopCamera();
                processImage(file);
            }
        }, 'image/jpeg', 0.9);
    };

    const reset = () => {
        setPreviewUrl(null); setResult(null); setAnalyzing(false);
        setError(null); setShowFilterPreview(false); stopCamera();
    };

    return (
        <div className="p-3 lg:p-5 max-w-3xl mx-auto">
            {/* Header */}
            <div className="flex items-center gap-2 mb-3">
                <div className="bg-accent-orange border-2 border-ink p-1.5">
                    <Camera size={14} />
                </div>
                <div>
                    <h3 className="text-sm font-black">Lens Guide</h3>
                    <p className="text-[10px] text-ink/40">Gemini Vision · Photo Analysis</p>
                </div>
            </div>

            {/* Camera View */}
            {cameraActive && (
                <div className="border-2 border-ink overflow-hidden mb-3 relative bg-ink">
                    <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="w-full h-52 object-cover"
                    />
                    <div className="absolute bottom-0 left-0 right-0 p-3 flex items-center justify-center gap-3 bg-gradient-to-t from-ink/70 to-transparent">
                        <button onClick={stopCamera} className="px-3 py-1.5 bg-paper/90 border border-ink text-xs font-bold">
                            Cancel
                        </button>
                        <button
                            onClick={capturePhoto}
                            className="w-12 h-12 rounded-full border-3 border-paper bg-accent-orange flex items-center justify-center"
                        >
                            <Camera size={18} className="text-ink" />
                        </button>
                    </div>
                </div>
            )}

            {/* Upload area */}
            {!previewUrl && !cameraActive && (
                <div className="space-y-2">
                    <div
                        onDrop={handleDrop}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onClick={() => fileInputRef.current?.click()}
                        className={`border-2 border-ink border-dashed p-6 flex flex-col items-center justify-center cursor-pointer transition-all ${dragActive ? 'bg-accent-orange/10' : 'hover:bg-accent-yellow/5'
                            }`}
                    >
                        <Upload size={22} className="text-ink/30 mb-2" />
                        <p className="text-xs font-bold">Drop a photo or click to browse</p>
                        <p className="text-[10px] text-ink/30">JPG, PNG, WebP</p>
                        <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileInput} className="hidden" />
                    </div>

                    <button onClick={startCamera} className="w-full py-2 border-2 border-ink bg-accent-orange text-xs font-bold flex items-center justify-center gap-2">
                        <Video size={14} /> Open Camera
                    </button>
                    <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" onChange={handleFileInput} className="hidden" />
                </div>
            )}

            {/* Preview + Results */}
            {previewUrl && (
                <div className="space-y-3">
                    {/* Image */}
                    <div className="border-2 border-ink overflow-hidden relative">
                        <img src={previewUrl} alt="Travel photo" className="w-full h-44 object-cover" />
                        {showFilterPreview && result?.filterVibe && (
                            <div className="absolute inset-0 pointer-events-none" style={{ backgroundColor: result.filterVibe.overlay }} />
                        )}
                        <button onClick={reset} className="absolute top-1.5 right-1.5 w-6 h-6 bg-paper/80 border border-ink flex items-center justify-center">
                            <X size={12} />
                        </button>
                    </div>

                    {/* Loading */}
                    {analyzing && (
                        <div className="border-2 border-ink p-6 flex flex-col items-center gap-2">
                            <Polo size={32} />
                            <p className="text-[10px] font-bold animate-pulse">Analyzing with Gemini…</p>
                        </div>
                    )}

                    {/* Error */}
                    {error && (
                        <div className="border-2 border-ink p-3 bg-accent-orange/10">
                            <div className="flex items-center gap-1.5 mb-1">
                                <AlertCircle size={12} className="text-accent-orange" />
                                <span className="text-xs font-bold">Failed</span>
                            </div>
                            <p className="text-[10px] text-ink/60">{error}</p>
                        </div>
                    )}

                    {/* Results */}
                    {result && (
                        <div className="space-y-2">
                            {/* Historical Fact */}
                            <div className="border-2 border-ink p-3">
                                <div className="flex items-center gap-1.5 mb-1.5">
                                    <Lightbulb size={12} className="text-accent-yellow" />
                                    <span className="text-[10px] font-black uppercase tracking-wider text-ink/50">History</span>
                                </div>
                                <p className="text-xs leading-relaxed text-ink/80">{result.historicalFact}</p>
                            </div>

                            {/* Filter Vibe */}
                            {result.filterVibe && (
                                <div className="border-2 border-accent-orange p-3">
                                    <div className="flex items-center justify-between mb-1.5">
                                        <div className="flex items-center gap-1.5">
                                            <Palette size={12} className="text-accent-orange" />
                                            <span className="text-[10px] font-black uppercase tracking-wider text-ink/50">Filter Vibe</span>
                                        </div>
                                        <button
                                            onClick={() => setShowFilterPreview(!showFilterPreview)}
                                            className={`text-[10px] font-bold px-2 py-0.5 border border-ink ${showFilterPreview ? 'bg-accent-orange' : 'bg-paper'
                                                }`}
                                        >
                                            {showFilterPreview ? 'ON' : 'Preview'}
                                        </button>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 border border-ink flex-shrink-0" style={{ backgroundColor: result.filterVibe.overlay }} />
                                        <div>
                                            <p className="text-xs font-bold">{result.filterVibe.name}</p>
                                            <p className="text-[10px] text-ink/50">{result.filterVibe.description}</p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Camera Settings + Framing */}
                            <div className="grid grid-cols-2 gap-2">
                                <div className="border-2 border-ink p-2.5">
                                    <div className="flex items-center gap-1 mb-2">
                                        <Aperture size={10} className="text-accent-mint" />
                                        <span className="text-[9px] font-black uppercase tracking-wider text-ink/50">Settings</span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-1">
                                        {[
                                            ['ISO', result.cameraSettings.iso],
                                            ['f/', result.cameraSettings.aperture],
                                            ['Spd', result.cameraSettings.shutter],
                                            ['mm', result.cameraSettings.focalLength],
                                        ].map(([label, value]) => (
                                            <div key={label} className="text-center py-1 border border-ink/10">
                                                <p className="text-[8px] text-ink/30 uppercase">{label}</p>
                                                <p className="text-xs font-black">{value}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="border-2 border-ink p-2.5">
                                    <div className="flex items-center gap-1 mb-2">
                                        <Camera size={10} className="text-accent-orange" />
                                        <span className="text-[9px] font-black uppercase tracking-wider text-ink/50">Framing</span>
                                    </div>
                                    <p className="text-[10px] leading-snug text-ink/70">{result.framingAdvice}</p>
                                    <div className="mt-1.5 flex items-center gap-1 text-[9px] text-ink/40">
                                        <Sun size={9} />
                                        {result.lighting}
                                    </div>
                                </div>
                            </div>

                            {/* Reset */}
                            <button onClick={reset} className="w-full py-2 border-2 border-ink bg-accent-mint text-xs font-bold flex items-center justify-center gap-1.5">
                                <Image size={12} /> Analyze Another
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
