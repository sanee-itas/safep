'use client';

import { useState, useRef, useEffect } from 'react';
import { Eye, QrCode, Hash, PenLine, Check, X, AlertTriangle, Camera, Loader2 } from 'lucide-react';
import { GlassCard } from './GlassCard';
import { createClient } from '@/integrations/supabase/client';
import type { QueueItem } from '@/lib/mock-data';

interface VerificationModalProps {
  item: QueueItem & { _sessionId?: string };
  onConfirm: (method: string) => void;
  onCancel: () => void;
}

export function VerificationModal({ item, onConfirm, onCancel }: VerificationModalProps) {
  const supabase = createClient();
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
  const [codeInput, setCodeInput] = useState('');
  const [codeError, setCodeError] = useState('');
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState('');
  const [scanSuccess, setScanSuccess] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const readerRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Stop camera when method changes away from qr or modal closes
  useEffect(() => {
    if (selectedMethod !== 'qr') stopCamera();
  }, [selectedMethod]);

  useEffect(() => () => stopCamera(), []);

  const stopCamera = () => {
    readerRef.current?.reset?.();
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    setScanning(false);
  };

  const startQRScan = async () => {
    setScanError('');
    setScanSuccess(false);
    setScanning(true);

    try {
      const { BrowserQRCodeReader } = await import('@zxing/browser');
      const codeReader = new BrowserQRCodeReader();
      readerRef.current = codeReader;

      // Get camera stream
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;

      codeReader.decodeFromStream(stream, videoRef.current!, async (result, err) => {
        if (!result) return;
        stopCamera();

        try {
          const payload = JSON.parse(result.getText());

          // Verify against DB
          const sessionId = payload.sessionId ?? (item as any)._sessionId;
          if (!sessionId) { setScanError('Invalid QR — no session ID'); return; }

          const { data: session } = await supabase
            .from('pickup_sessions')
            .select('id, verification_code, guardian_id, student_id')
            .eq('id', sessionId)
            .single();

          if (!session) { setScanError('Session not found'); return; }
          if (session.verification_code !== payload.code) { setScanError('QR code mismatch — not valid'); return; }

          setScanSuccess(true);
          setTimeout(() => onConfirm('qr'), 800);
        } catch {
          setScanError('Invalid QR code format');
        }
      });
    } catch (err: any) {
      setScanning(false);
      setScanError(err?.message?.includes('Permission') ? 'Camera permission denied' : 'Could not start camera');
    }
  };

  const handleConfirm = () => {
    if (selectedMethod === 'code') {
      if (codeInput.toUpperCase() !== item.verificationCode) {
        setCodeError('Incorrect code — try again');
        return;
      }
    }
    onConfirm(selectedMethod ?? 'visual');
  };

  const methods = [
    { id: 'qr', icon: QrCode, label: 'QR Scan', desc: 'Scan guardian\'s QR code with camera' },
    { id: 'code', icon: Hash, label: 'Security Code', desc: 'Ask guardian for their 6-digit code' },
    { id: 'visual', icon: Eye, label: 'Visual Recognition', desc: 'I visually confirmed the guardian' },
    { id: 'override', icon: PenLine, label: 'Manual Override', desc: 'Override with reason (logged)' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
      <GlassCard className="p-5 w-full max-w-[400px]">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-lg text-foreground">Verify Pickup</h3>
          <button onClick={onCancel} className="w-8 h-8 rounded-full bg-foreground/10 flex items-center justify-center">
            <X size={16} className="text-foreground/60" />
          </button>
        </div>

        {/* Student info */}
        <div className="flex items-center gap-3 mb-4 p-3 rounded-xl bg-foreground/5">
          <div className="w-10 h-10 rounded-full bg-brand/20 flex items-center justify-center text-xs font-semibold text-brand-light">
            {item.student.split(' ').map(w => w[0]).join('')}
          </div>
          <div>
            <p className="font-medium text-foreground text-sm">{item.student}</p>
            <p className="text-muted-foreground text-xs">Guardian: {item.guardian}</p>
            {item.lane_name && (
              <p className="text-brand text-xs font-medium mt-0.5">Lane: {item.lane_name}</p>
            )}
          </div>
        </div>

        {item.isRestricted && (
          <div className="flex items-center gap-2 p-2 rounded-lg bg-red-500/10 border border-red-500/20 mb-4">
            <AlertTriangle size={14} className="text-destructive" />
            <span className="text-destructive text-xs font-medium">Restricted guardian — verify carefully</span>
          </div>
        )}

        {/* Method selector */}
        <div className="space-y-2 mb-4">
          {methods.map(m => (
            <button key={m.id} onClick={() => { setSelectedMethod(m.id); setCodeError(''); setScanError(''); }}
              className={`w-full p-3 rounded-xl text-left flex items-center gap-3 transition-all ${
                selectedMethod === m.id ? 'bg-brand/20 border border-brand/30' : 'bg-foreground/5 border border-transparent hover:bg-foreground/8'
              }`}>
              <m.icon size={18} className={selectedMethod === m.id ? 'text-brand-light' : 'text-foreground/50'} />
              <div>
                <p className={`text-sm font-medium ${selectedMethod === m.id ? 'text-foreground' : 'text-foreground/70'}`}>{m.label}</p>
                <p className="text-muted-foreground text-[10px]">{m.desc}</p>
              </div>
            </button>
          ))}
        </div>

        {/* QR scanner */}
        {selectedMethod === 'qr' && (
          <div className="mb-4">
            {!scanning && !scanSuccess && (
              <button onClick={startQRScan}
                className="w-full py-3 rounded-xl bg-brand/15 border border-brand/30 text-brand text-sm font-medium flex items-center justify-center gap-2 hover:bg-brand/25 transition-colors">
                <Camera size={16} /> Open Camera to Scan
              </button>
            )}
            {scanning && (
              <div className="relative rounded-xl overflow-hidden bg-black aspect-video">
                <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-40 h-40 border-2 border-brand rounded-xl opacity-70" />
                </div>
                <div className="absolute bottom-2 left-0 right-0 text-center">
                  <span className="text-white text-xs bg-black/50 px-2 py-1 rounded-full">Point at guardian's QR code</span>
                </div>
                <button onClick={stopCamera}
                  className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 flex items-center justify-center text-white">
                  <X size={14} />
                </button>
              </div>
            )}
            {scanSuccess && (
              <div className="flex items-center justify-center gap-2 py-3 text-brand-light">
                <Check size={18} /> <span className="text-sm font-medium">QR verified!</span>
              </div>
            )}
            {scanError && <p className="text-destructive text-xs text-center mt-2">{scanError}</p>}
          </div>
        )}

        {/* Code input */}
        {selectedMethod === 'code' && (
          <div className="mb-4">
            <input
              type="text"
              value={codeInput}
              onChange={e => { setCodeInput(e.target.value.toUpperCase()); setCodeError(''); }}
              placeholder="Enter 6-digit code"
              className="w-full h-12 px-4 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-center text-xl font-mono tracking-widest uppercase focus:outline-none focus:border-brand"
              maxLength={6}
              autoFocus
            />
            {codeError && <p className="text-destructive text-xs text-center mt-1">{codeError}</p>}
            <p className="text-muted-foreground text-[10px] text-center mt-1">
              Ask the guardian to show their code from the SafePickup app or email
            </p>
          </div>
        )}

        {/* Actions */}
        {selectedMethod !== 'qr' && (
          <div className="flex gap-2">
            <button onClick={onCancel} className="flex-1 py-3 rounded-xl border border-foreground/15 text-foreground/70 text-sm">
              Cancel
            </button>
            <button onClick={handleConfirm} disabled={!selectedMethod}
              className="flex-1 py-3 rounded-xl bg-brand text-foreground font-semibold text-sm disabled:opacity-40 flex items-center justify-center gap-2">
              <Check size={16} /> Complete Pickup
            </button>
          </div>
        )}
        {selectedMethod === 'qr' && !scanSuccess && (
          <button onClick={onCancel} className="w-full py-3 rounded-xl border border-foreground/15 text-foreground/70 text-sm">
            Cancel
          </button>
        )}
      </GlassCard>
    </div>
  );
}
