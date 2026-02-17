import { useEffect, useState } from 'react';
import { apiRequest } from '../../lib/api';
import { getAuthUserEmail, getAuthUserFullName, getAuthUserPhone } from '../../lib/auth';
import type { ApiProperty } from '../../types/api';

interface PublishModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPublished?: (property: ApiProperty) => void;
}

const getInitialFormData = () => ({
  propertyType: '',
  title: '',
  description: '',
  imageUrl: '',
  price: '',
  location: '',
  quartier: '',
  bedrooms: '',
  bathrooms: '',
  area: '',
  ownerName: '',
  email: '',
  phone: '',
  features: [] as string[]
});

export default function PublishModal({ isOpen, onClose, onPublished }: PublishModalProps) {
  const [formData, setFormData] = useState({
    ...getInitialFormData(),
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const availableFeatures = [
    'Piscine',
    'Jardin',
    'Garage',
    'Climatisation',
    'Sécurité 24/7',
    'Cuisine équipée',
    'Terrasse',
    'Vue mer'
  ];

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setFormData((prev) => ({
      ...prev,
      ownerName: prev.ownerName || getAuthUserFullName(),
      email: prev.email || getAuthUserEmail(),
      phone: prev.phone || getAuthUserPhone(),
    }));
  }, [isOpen]);

  const handleFeatureToggle = (feature: string) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.includes(feature)
        ? prev.features.filter(f => f !== feature)
        : [...prev.features, feature]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.propertyType || !formData.title || !formData.price || !formData.location || !formData.email || !formData.phone) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      const createdProperty = await apiRequest<ApiProperty>('/properties', {
        method: 'POST',
        body: {
          propertyType: formData.propertyType,
          title: formData.title,
          description: formData.description,
          imageUrl: formData.imageUrl,
          price: Number(formData.price),
          location: formData.location,
          quartier: formData.quartier,
          bedrooms: Number(formData.bedrooms || 0),
          bathrooms: Number(formData.bathrooms || 0),
          area: Number(formData.area || 0),
          ownerName: formData.ownerName,
          email: formData.email,
          phone: formData.phone,
          features: formData.features,
        },
      });

      setSubmitStatus('success');
      onPublished?.(createdProperty);
      setTimeout(() => {
        onClose();
        setFormData(getInitialFormData());
        setSubmitStatus('idle');
      }, 2000);
    } catch (error) {
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden animate-scaleIn">
        {/* Header */}
        <div className="bg-amber-500 px-8 py-6 flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-white mb-1">Publier une Annonce</h2>
            <p className="text-white/90">Partagez votre propriété avec des milliers de locataires</p>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors"
          >
            <i className="ri-close-line text-2xl text-white"></i>
          </button>
        </div>

        {/* Form */}
        <form id="publish-form" data-readdy-form onSubmit={handleSubmit} className="p-8 overflow-y-auto max-h-[calc(90vh-120px)]">
          <div className="space-y-6">
            {/* Type de Bien */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Type de Bien <span className="text-red-500">*</span>
              </label>
              <select
                name="propertyType"
                value={formData.propertyType}
                onChange={(e) => setFormData({ ...formData, propertyType: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-amber-500 transition-colors text-sm"
                required
              >
                <option value="">Sélectionnez un type</option>
                <option value="Villa">Villa</option>
                <option value="Appartement">Appartement</option>
                <option value="Studio">Studio</option>
                <option value="Duplex">Duplex</option>
                <option value="Penthouse">Penthouse</option>
              </select>
            </div>

            {/* Titre */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Titre de l'Annonce <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Ex: Villa moderne avec piscine"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-amber-500 transition-colors text-sm"
                required
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Décrivez votre propriété..."
                maxLength={500}
                rows={4}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-amber-500 transition-colors resize-none text-sm"
              ></textarea>
              <p className="text-xs text-gray-500 mt-1">{formData.description.length}/500 caractères</p>
            </div>

            {/* Image principale */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                URL de l'image principale
              </label>
              <input
                type="url"
                name="imageUrl"
                value={formData.imageUrl}
                onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                placeholder="https://..."
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-amber-500 transition-colors text-sm"
              />
              <p className="text-xs text-gray-500 mt-1">
                Laisse vide pour utiliser l'image par défaut.
              </p>
            </div>

            {/* Prix et Localisation */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Prix Mensuel (FCFA) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="price"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  placeholder="Ex: 450000"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-amber-500 transition-colors text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Ville <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="Ex: Dakar"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-amber-500 transition-colors text-sm"
                  required
                />
              </div>
            </div>

            {/* Quartier */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Quartier
              </label>
              <select
                name="quartier"
                value={formData.quartier}
                onChange={(e) => setFormData({ ...formData, quartier: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-amber-500 transition-colors text-sm"
              >
                <option value="">Sélectionnez un quartier</option>
                <option value="Almadies">Almadies</option>
                <option value="Plateau">Plateau</option>
                <option value="Mermoz">Mermoz</option>
                <option value="Ngor">Ngor</option>
                <option value="Fann">Fann</option>
                <option value="Yoff">Yoff</option>
                <option value="Ouakam">Ouakam</option>
                <option value="Point E">Point E</option>
              </select>
            </div>

            {/* Caractéristiques */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Chambres
                </label>
                <input
                  type="number"
                  name="bedrooms"
                  value={formData.bedrooms}
                  onChange={(e) => setFormData({ ...formData, bedrooms: e.target.value })}
                  placeholder="Ex: 3"
                  min="0"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-amber-500 transition-colors text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Salles de Bain
                </label>
                <input
                  type="number"
                  name="bathrooms"
                  value={formData.bathrooms}
                  onChange={(e) => setFormData({ ...formData, bathrooms: e.target.value })}
                  placeholder="Ex: 2"
                  min="0"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-amber-500 transition-colors text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Surface (m²)
                </label>
                <input
                  type="number"
                  name="area"
                  value={formData.area}
                  onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                  placeholder="Ex: 150"
                  min="0"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-amber-500 transition-colors text-sm"
                />
              </div>
            </div>

            {/* Équipements */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-3">
                Équipements et Commodités
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {availableFeatures.map((feature) => (
                  <button
                    key={feature}
                    type="button"
                    onClick={() => handleFeatureToggle(feature)}
                    className={`px-4 py-2 rounded-lg border-2 transition-all text-sm font-medium whitespace-nowrap ${
                      formData.features.includes(feature)
                        ? 'bg-amber-500 border-amber-500 text-white'
                        : 'bg-white border-gray-200 text-gray-700 hover:border-amber-500'
                    }`}
                  >
                    {feature}
                  </button>
                ))}
              </div>
            </div>

            {/* Informations de Contact */}
            <div className="border-t-2 border-gray-100 pt-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Informations de Contact</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">
                    Nom Complet
                  </label>
                  <input
                    type="text"
                    name="ownerName"
                    value={formData.ownerName}
                    onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                    placeholder="Votre nom"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-amber-500 transition-colors text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="votre@email.com"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-amber-500 transition-colors text-sm"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                      Téléphone <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+221 XX XXX XX XX"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-amber-500 transition-colors text-sm"
                      required
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Status Messages */}
            {submitStatus === 'success' && (
              <div className="bg-green-50 border-2 border-green-500 rounded-xl p-4 flex items-center gap-3">
                <i className="ri-checkbox-circle-fill text-2xl text-green-500"></i>
                <p className="text-green-700 font-medium">Annonce créée. Elle est visible dans vos listes (statut en attente).</p>
              </div>
            )}

            {submitStatus === 'error' && (
              <div className="bg-red-50 border-2 border-red-500 rounded-xl p-4 flex items-center gap-3">
                <i className="ri-error-warning-fill text-2xl text-red-500"></i>
                <p className="text-red-700 font-medium">Une erreur est survenue. Veuillez réessayer.</p>
              </div>
            )}

            {/* Buttons */}
            <div className="flex gap-4 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-6 py-4 border-2 border-gray-200 rounded-xl font-semibold text-gray-700 hover:bg-gray-50 transition-colors whitespace-nowrap"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 px-6 py-4 bg-amber-500 text-white rounded-xl font-semibold hover:bg-amber-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
              >
                {isSubmitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <i className="ri-loader-4-line animate-spin"></i>
                    Envoi en cours...
                  </span>
                ) : (
                  'Publier l\'Annonce'
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
