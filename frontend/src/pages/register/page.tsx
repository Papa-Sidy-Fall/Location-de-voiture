import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../../lib/api';
import { setAuthSession } from '../../lib/auth';
import type { AuthPayload } from '../../types/api';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    
    if (formData.password !== formData.confirmPassword) {
      alert('Les mots de passe ne correspondent pas');
      return;
    }

    if (formData.password.length < 6) {
      alert('Le mot de passe doit contenir au moins 6 caractères');
      return;
    }

    setIsLoading(true);

    try {
      const payload = await apiRequest<AuthPayload>('/auth/register', {
        method: 'POST',
        body: formData,
      });

      setAuthSession(payload);
      navigate('/');
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Erreur lors de la création du compte');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignup = () => {
    setErrorMessage('Connexion Google non implémentée côté backend.');
  };

  const handleFacebookSignup = () => {
    setErrorMessage('Connexion Facebook non implémentée côté backend.');
  };

  return (
    <div className="min-h-screen bg-amber-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden animate-scaleIn">
          {/* Header */}
          <div className="bg-amber-500 px-8 py-8 text-center">
            <Link to="/" className="inline-block mb-4">
              <img src="https://public.readdy.ai/ai/img_res/fa503083-8e3e-4cba-98b1-9e8e7477b597.png" alt="Logo" className="h-12 brightness-0 invert" />
            </Link>
            <h1 className="text-3xl font-bold text-white mb-2">Créer un Compte</h1>
            <p className="text-white/90">Rejoignez notre communauté</p>
          </div>

          {/* Form */}
          <div className="p-8">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Nom Complet
                </label>
                <input
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="Votre nom complet"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-amber-500 transition-colors text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="votre@email.com"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-amber-500 transition-colors text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Téléphone
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+221 XX XXX XX XX"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-amber-500 transition-colors text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Mot de Passe
                </label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Minimum 6 caractères"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-amber-500 transition-colors text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Confirmer le Mot de Passe
                </label>
                <input
                  type="password"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  placeholder="Confirmez votre mot de passe"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-amber-500 transition-colors text-sm"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-amber-500 text-white py-4 rounded-xl font-semibold hover:bg-amber-600 transition-all whitespace-nowrap cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Création en cours...' : 'Créer mon Compte'}
              </button>

              {errorMessage && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {errorMessage}
                </div>
              )}
            </form>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-gray-500">Ou</span>
              </div>
            </div>

            {/* Social Login */}
            <div className="space-y-3 mb-6">
              <button 
                onClick={handleGoogleSignup}
                className="w-full flex items-center justify-center gap-3 px-6 py-3 border-2 border-gray-200 rounded-xl hover:bg-gray-50 transition-colors whitespace-nowrap cursor-pointer"
              >
                <i className="ri-google-fill text-xl text-red-500"></i>
                <span className="font-medium text-gray-700">Continuer avec Google</span>
              </button>
              <button 
                onClick={handleFacebookSignup}
                className="w-full flex items-center justify-center gap-3 px-6 py-3 border-2 border-gray-200 rounded-xl hover:bg-gray-50 transition-colors whitespace-nowrap cursor-pointer"
              >
                <i className="ri-facebook-fill text-xl text-blue-600"></i>
                <span className="font-medium text-gray-700">Continuer avec Facebook</span>
              </button>
            </div>

            <p className="text-center text-gray-600 mt-6">
              Vous avez déjà un compte ?{' '}
              <Link to="/login" className="text-amber-500 font-semibold hover:text-amber-600 transition-colors">
                Se connecter
              </Link>
            </p>
          </div>
        </div>

        <div className="text-center mt-6">
          <Link to="/" className="text-gray-600 hover:text-gray-900 transition-colors flex items-center justify-center gap-2">
            <i className="ri-arrow-left-line"></i>
            Retour à l'accueil
          </Link>
        </div>
      </div>
    </div>
  );
}
