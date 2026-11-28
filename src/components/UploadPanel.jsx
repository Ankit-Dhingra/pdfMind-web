import { useRef, useState } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";
import { useToast } from "../context/ToastContext";
import { useAuth } from "../context/AuthContext";

export default function UploadPanel({ onUploadSuccess, onLimitReached }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [dragOver, setDragOver] = useState(false);

  const handleFile = async (file) => {
    if (!file || file.type !== "application/pdf") {
      setError("Only PDF files are allowed");
      return;
    }

    setError("");
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("pdf", file);

      const res = await api.post("/chats/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const { chatId } = res.data.data;
      onUploadSuccess();
      showToast("PDF uploaded successfully", "success");
      navigate(`/chat/${chatId}`);
    } catch (err) {
      if (err.response?.status === 403) {
        onLimitReached?.(err.response?.data?.message);
      } else {
        showToast(err.response?.data?.message || "Upload failed");
      }
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  return (
    <div className="flex-1 flex items-center justify-center bg-gray-800">
      <div className="text-center max-w-md w-full px-6">
        <div className="mb-6">
          <div className="w-16 h-16 bg-blue-600/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h2 className="text-white text-xl font-semibold">Upload a PDF</h2>
          <p className="text-gray-400 text-sm mt-2">Upload any PDF and start asking questions about it</p>
          {user?.isGuest && (
            <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-medium">
              <span>⚡ Demo Mode:</span>
              <span>1 PDF upload limit</span>
            </div>
          )}
        </div>

        {/* Drop Zone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-8 cursor-pointer transition-colors ${
            dragOver
              ? "border-blue-400 bg-blue-500/10"
              : "border-gray-600 hover:border-gray-500 hover:bg-gray-700/30"
          }`}
        >
          {uploading ? (
            <div className="flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-gray-400 text-sm">Processing PDF...</p>
              <p className="text-gray-600 text-xs">Extracting and embedding chunks</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <svg className="w-8 h-8 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              <p className="text-gray-300 text-sm font-medium">Drop PDF here or click to browse</p>
              <p className="text-gray-600 text-xs">Max size: 10MB</p>
            </div>
          )}
        </div>

        {error && (
          <p className="mt-3 text-red-400 text-sm">{error}</p>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => handleFile(e.target.files[0])}
        />
      </div>
    </div>
  );
}
