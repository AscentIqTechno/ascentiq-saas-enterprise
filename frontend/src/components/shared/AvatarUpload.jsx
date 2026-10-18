import { useRef, useState } from 'react';
import { Camera, Loader2 } from 'lucide-react';
import { uploadApi } from '../../api/uploadApi.js';
import { useAuth } from '../../hooks/useAuth.js';

export default function AvatarUpload({ currentAvatar, name = '', size = 96, onUpdated }) {
  const { updateUser } = useAuth();
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  const initials = name
    .split(' ')
    .map((s) => s[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const pick = () => inputRef.current?.click();

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return setError('Only images allowed');
    if (file.size > 3 * 1024 * 1024) return setError('Max 3 MB');

    setUploading(true);
    setError(null);
    try {
      const res = await uploadApi.uploadAvatar(file);
      const newAvatar = res?.data?.avatar || res?.avatar;
      if (newAvatar) {
        updateUser?.({ avatar: newAvatar });
        onUpdated?.(newAvatar);
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleDelete = async () => {
    if (!currentAvatar) return;
    setUploading(true);
    try {
      await uploadApi.deleteAvatar();
      updateUser?.({ avatar: '' });
      onUpdated?.('');
    } catch (err) {
      setError(err?.response?.data?.message || 'Delete failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex items-start gap-4">
      <div
        className="relative rounded-full overflow-hidden bg-background-alt flex items-center justify-center cursor-pointer group ring-2 ring-white shadow-sm"
        style={{ width: size, height: size }}
        onClick={pick}
      >
        {currentAvatar ? (
          <img src={currentAvatar} alt="avatar" className="w-full h-full object-cover" />
        ) : (
          <span className="text-xl font-bold text-theme-muted">{initials || '?'}</span>
        )}
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
          {uploading ? (
            <Loader2 className="w-6 h-6 text-white animate-spin" />
          ) : (
            <Camera className="w-6 h-6 text-white" />
          )}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFile}
        />
      </div>
      <div className="flex flex-col gap-1.5 pt-2">
        <button
          type="button"
          onClick={pick}
          disabled={uploading}
          className="text-xs font-semibold text-theme-text hover:text-blue-600 disabled:opacity-50 text-left"
        >
          {uploading ? 'Uploading…' : 'Change photo'}
        </button>
        {currentAvatar && (
          <button
            type="button"
            onClick={handleDelete}
            disabled={uploading}
            className="text-xs font-medium text-red-500 hover:text-red-700 disabled:opacity-50 text-left"
          >
            Remove
          </button>
        )}
        {error && <div className="text-xs text-red-600 max-w-xs">{error}</div>}
      </div>
    </div>
  );
}
