import { useState, useEffect } from "react";
import { useAuthStore } from "../stores/authStore";
import { useNavigate } from "react-router-dom";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showCredentials, setShowCredentials] = useState(false);

  const { login, isLoading, error, clearError, user } = useAuthStore();
  const navigate = useNavigate();

  // Redirect se già autenticato
  useEffect(() => {
    if (user) {
      if (user.ruolo === "SuperAdmin") {
        navigate("/superadmin");
      } else if (user.ruolo === "AdminRistorante") {
        navigate("/admin");
      }
    }
  }, [user, navigate]);

  // Pulisci errore quando si cambia input
  useEffect(() => {
    if (error) {
      clearError();
    }
  }, [email, password]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      return;
    }

    try {
      await login({ email, password });
    } catch (err) {
      // Errore gestito nello store
    }
  };

  const fillCredentials = (userType: "superadmin" | "admin") => {
    if (userType === "superadmin") {
      setEmail("admin@system.com");
      setPassword("admin123");
    } else {
      setEmail("mario@pizzeria.com");
      setPassword("mario123");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 via-purple-600 to-blue-700 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            🍕 Bar Gestionale
          </h1>
          <p className="text-gray-600">Accedi al tuo pannello di gestione</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              placeholder="mario@pizzeria.com"
              required
              disabled={isLoading}
            />
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              placeholder="••••••••"
              required
              disabled={isLoading}
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              <div className="flex items-center">
                <span className="text-red-500 mr-2">⚠️</span>
                {error}
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading || !email || !password}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center"
          >
            {isLoading ? (
              <>
                <svg
                  className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Accesso in corso...
              </>
            ) : (
              "Accedi"
            )}
          </button>
        </form>

        {/* Debug Credentials */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <button
            onClick={() => setShowCredentials(!showCredentials)}
            className="text-sm text-gray-500 hover:text-gray-700 w-full text-center"
          >
            🔍 {showCredentials ? "Nascondi" : "Mostra"} credenziali di test
          </button>

          {showCredentials && (
            <div className="mt-4 space-y-3">
              <div className="bg-gray-50 p-3 rounded-lg text-sm">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium text-gray-700">
                    👤 Super Admin
                  </span>
                  <button
                    onClick={() => fillCredentials("superadmin")}
                    className="text-xs bg-gray-200 hover:bg-gray-300 px-2 py-1 rounded"
                  >
                    Usa
                  </button>
                </div>
                <div className="text-gray-600">
                  Email: admin@system.com
                  <br />
                  Password: admin123
                </div>
              </div>

              <div className="bg-gray-50 p-3 rounded-lg text-sm">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium text-gray-700">
                    👨‍🍳 Admin Pizzeria
                  </span>
                  <button
                    onClick={() => fillCredentials("admin")}
                    className="text-xs bg-gray-200 hover:bg-gray-300 px-2 py-1 rounded"
                  >
                    Usa
                  </button>
                </div>
                <div className="text-gray-600">
                  Email: mario@pizzeria.com
                  <br />
                  Password: mario123
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
