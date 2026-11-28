import { useNavigate } from "react-router-dom";

export default function DemoLimitModal({ isOpen, onClose, message }) {
  const navigate = useNavigate();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
      <div className="bg-gray-800 border border-gray-700 max-w-md w-full rounded-2xl p-6 shadow-2xl text-center relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-200 transition-colors"
          aria-label="Close"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="w-14 h-14 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>

        <h3 className="text-xl font-bold text-white mb-2">Enjoying PdfMind?</h3>
        <p className="text-gray-300 text-sm mb-6 leading-relaxed">
          {message || "You've reached the free demo limit (1 PDF and 2 questions). Create a free account or sign in to continue chatting with unlimited documents!"}
        </p>

        <div className="space-y-3">
          <button
            onClick={() => {
              onClose();
              navigate("/register");
            }}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium py-3 rounded-xl transition-all shadow-lg shadow-blue-600/30 text-sm"
          >
            Create Free Account
          </button>
          <button
            onClick={() => {
              onClose();
              navigate("/login");
            }}
            className="w-full bg-gray-700 hover:bg-gray-600 text-gray-200 font-medium py-3 rounded-xl transition-all text-sm border border-gray-600"
          >
            Sign In to Existing Account
          </button>
        </div>
      </div>
    </div>
  );
}
