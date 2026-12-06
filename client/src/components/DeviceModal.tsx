import React, { useState, useEffect } from 'react';
import { X, Laptop, Smartphone, Trash2, CheckCircle } from 'lucide-react';
import { ActiveDevice } from '../types';
import { fetchDevices, logoutDevice } from '../services/api';

interface DeviceModalProps {
  isOpen: boolean;
  onClose: () => void;
  devicesList?: ActiveDevice[];
  onSlotFreed?: () => void;
}

export const DeviceModal: React.FC<DeviceModalProps> = ({
  isOpen,
  onClose,
  devicesList,
  onSlotFreed,
}) => {
  const [devices, setDevices] = useState<ActiveDevice[]>(devicesList || []);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (devicesList && devicesList.length > 0) {
        setDevices(devicesList);
      } else {
        loadDevices();
      }
    }
  }, [isOpen, devicesList]);

  const loadDevices = async () => {
    setLoading(true);
    const res = await fetchDevices();
    setDevices(res.devices || []);
    setLoading(false);
  };

  if (!isOpen) return null;

  const handleLogout = async (deviceId: string) => {
    setLoading(true);
    const ok = await logoutDevice(deviceId);
    if (ok) {
      setStatusMsg('Device signed out. Slot is now free.');
      setDevices((prev) => prev.filter((d) => d.device_id !== deviceId));
      if (onSlotFreed) onSlotFreed();
    } else {
      setStatusMsg('Failed to sign out device.');
    }
    setLoading(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xl flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="ios-glass-sheet rounded-[28px] w-full max-w-lg p-6 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-white/55 hover:text-white bg-white/[0.06] hover:bg-white/[0.12] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3.5 mb-5 pr-8">
          <div className="w-10 h-10 rounded-2xl bg-white/[0.09] ring-1 ring-white/15 flex items-center justify-center text-white">
            <Laptop className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white tracking-[-0.02em]">Active Devices</h3>
            <p className="text-xs text-[#a1a1aa]">Up to 5 simultaneous devices per licence.</p>
          </div>
        </div>

        {statusMsg && (
          <div className="mb-4 p-3 rounded-xl bg-white/[0.07] border border-white/15 text-white text-xs flex items-center gap-2">
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}

        <div className="space-y-2 max-h-72 overflow-y-auto my-3 pr-1 custom-scrollbar">
          {devices.map((d) => {
            const isMobile = d.device_name.toLowerCase().includes('phone') || d.device_name.toLowerCase().includes('android');
            return (
              <div
                key={d.device_id}
                className="flex items-center justify-between p-3 rounded-2xl bg-white/[0.03] border border-white/[0.08]"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white/[0.07] flex items-center justify-center text-white/75">
                    {isMobile ? <Smartphone className="w-4 h-4" /> : <Laptop className="w-4 h-4" />}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold text-white">{d.device_name}</span>
                    <span className="text-[11px] text-[#71717a]">
                      Last active: {new Date(d.last_active_at).toLocaleString()}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => handleLogout(d.device_id)}
                  disabled={loading}
                  className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 text-red-400 text-xs font-semibold rounded-full flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Sign out</span>
                </button>
              </div>
            );
          })}

          {devices.length === 0 && (
            <div className="py-8 text-center text-sm text-[#71717a]">
              No active devices found.
            </div>
          )}
        </div>

        <button
          onClick={onClose}
          className="w-full mt-4 py-2.5 bg-[#d4f458] hover:bg-[#c6e845] text-[#0b0b0f] font-bold text-xs rounded-full transition-colors cursor-pointer"
        >
          Done
        </button>
      </div>
    </div>
  );
};
