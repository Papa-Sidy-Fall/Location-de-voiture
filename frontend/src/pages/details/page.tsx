import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useFavorites } from '../../hooks/useFavorites';
import { apiRequest } from '../../lib/api';
import { clearAuthSession } from '../../lib/auth';
import { formatPriceFCFA } from '../../lib/format';
import type { ApiProperty } from '../../types/api';

export default function DetailsPage() {
  const { id } = useParams();
  const propertyId = parseInt(id || '1', 10);
  const [selectedImage, setSelectedImage] = useState(0);
  const [showContactModal, setShowContactModal] = useState(false);
  const [showVisitModal, setShowVisitModal] = useState(false);
  const { toggleFavorite, isFavorite } = useFavorites();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState('');
  const [property, setProperty] = useState<ApiProperty | null>(null);
  const [similarProperties, setSimilarProperties] = useState<ApiProperty[]>([]);
  const [isLoadingProperty, setIsLoadingProperty] = useState(true);
  const [pageError, setPageError] = useState('');
  const [visitFormData, setVisitFormData] = useState({
    name: '',
    email: '',
    phone: '',
    date: '',
    time: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [contactFormData, setContactFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });
  const [isContactSubmitting, setIsContactSubmitting] = useState(false);
  const [contactSuccess, setContactSuccess] = useState(false);

  useEffect(() => {
    // Vérifier l'authentification
    const authStatus = localStorage.getItem('isAuthenticated') === 'true';
    const role = localStorage.getItem('userRole') || '';
    setIsAuthenticated(authStatus);
    setUserRole(role);
  }, []);

  useEffect(() => {
    const loadPropertyData = async () => {
      setIsLoadingProperty(true);
      setPageError('');

      try {
        const [propertyData, similarData] = await Promise.all([
          apiRequest<ApiProperty>(`/properties/${propertyId}`),
          apiRequest<ApiProperty[]>(`/properties/${propertyId}/similar`)
        ]);

        setProperty(propertyData);
        setSimilarProperties(similarData);
      } catch (error) {
        setPageError(error instanceof Error ? error.message : 'Impossible de charger cette propriété');
      } finally {
        setIsLoadingProperty(false);
      }
    };

    if (!Number.isNaN(propertyId)) {
      void loadPropertyData();
    } else {
      setPageError('Identifiant de propriété invalide');
      setIsLoadingProperty(false);
    }
  }, [propertyId]);

  useEffect(() => {
    setSelectedImage(0);
  }, [propertyId]);

  const handleWhatsAppShare = () => {
    if (!property) {
      return;
    }

    const propertyUrl = window.location.href;
    const message = `🏠 ${property.title}\n📍 ${property.location}\n💰 ${formatPriceFCFA(property.price)} FCFA/mois\n\n${property.description.substring(0, 150)}...\n\nVoir plus: ${propertyUrl}`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleVisitSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!property) {
      return;
    }

    setIsSubmitting(true);

    try {
      await apiRequest('/visits', {
        method: 'POST',
        body: {
          propertyId: property.id,
          name: visitFormData.name,
          email: visitFormData.email,
          phone: visitFormData.phone,
          date: visitFormData.date,
          time: visitFormData.time,
          message: visitFormData.message,
          property: property.title,
          location: property.location
        },
      });

      setSubmitSuccess(true);
      setVisitFormData({
        name: '',
        email: '',
        phone: '',
        date: '',
        time: '',
        message: ''
      });
      setTimeout(() => {
        setShowVisitModal(false);
        setSubmitSuccess(false);
      }, 2000);
    } catch (error) {
      console.error('Erreur lors de l\'envoi:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!property) {
      return;
    }

    setIsContactSubmitting(true);

    try {
      await apiRequest('/messages', {
        method: 'POST',
        body: {
          propertyId: property.id,
          property: property.title,
          location: property.location,
          ...contactFormData
        }
      });

      setContactSuccess(true);
      setContactFormData({
        name: '',
        email: '',
        phone: '',
        message: ''
      });

      setTimeout(() => {
        setShowContactModal(false);
        setContactSuccess(false);
      }, 2000);
    } catch (error) {
      console.error('Erreur lors de l\'envoi du message:', error);
    } finally {
      setIsContactSubmitting(false);
    }
  };

  const handleLogout = () => {
    clearAuthSession();
    setIsAuthenticated(false);
    setUserRole('');
  };

  if (isLoadingProperty) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-700">
        Chargement de la propriété...
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 text-red-700 px-6 text-center">
        {pageError || 'Propriété introuvable'}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-3">
              <img src="https://public.readdy.ai/ai/img_res/fa503083-8e3e-4cba-98b1-9e8e7477b597.png" alt="Logo" className="h-12 w-auto" />
            </Link>
            
            <div className="hidden md:flex items-center gap-8">
              <Link to="/" className="text-gray-700 hover:text-amber-500 font-medium transition-colors">Accueil</Link>
              <Link to="/maisons" className="text-gray-700 hover:text-amber-500 font-medium transition-colors">Locations</Link>
              <a href="/#quartiers" className="text-gray-700 hover:text-amber-500 font-medium transition-colors">Quartiers</a>
              <a href="/#contact" className="text-gray-700 hover:text-amber-500 font-medium transition-colors">Contact</a>
            </div>

            <div className="flex items-center gap-4">
              {isAuthenticated ? (
                <>
                  {userRole === 'admin' && (
                    <Link 
                      to="/admin"
                      className="bg-emerald-500 text-white px-6 py-3 rounded-full font-semibold hover:bg-emerald-600 transition-colors whitespace-nowrap cursor-pointer flex items-center gap-2"
                    >
                      <i className="ri-dashboard-line"></i>
                      Admin
                    </Link>
                  )}
                  
                  <button
                    onClick={handleLogout}
                    className="text-gray-700 hover:text-amber-500 transition-colors cursor-pointer"
                  >
                    <i className="ri-logout-box-line text-2xl"></i>
                  </button>
                </>
              ) : (
                <>
                  <Link 
                    to="/login"
                    className="text-gray-700 hover:text-amber-500 font-medium transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Connexion
                  </Link>
                  <Link 
                    to="/register"
                    className="bg-amber-500 text-gray-900 px-6 py-3 rounded-full font-semibold hover:bg-amber-600 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Inscription
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Breadcrumb */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Link to="/" className="hover:text-amber-500 transition-colors">Accueil</Link>
            <i className="ri-arrow-right-s-line"></i>
            <Link to="/maisons" className="hover:text-amber-500 transition-colors">Locations</Link>
            <i className="ri-arrow-right-s-line"></i>
            <span className="text-gray-900 font-medium">{property.title}</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Image Gallery */}
            <div className="bg-white rounded-2xl overflow-hidden shadow-sm animate-fadeIn">
              <div className="relative h-[500px]">
                <img 
                  src={property.images[selectedImage] ?? property.images[0]}
                  alt={property.title}
                  className="w-full h-full object-cover"
                />
                <button 
                  onClick={() => toggleFavorite(propertyId)}
                  className={`absolute top-4 right-4 backdrop-blur-sm px-4 py-2 rounded-full flex items-center gap-2 transition-all duration-300 ${
                    isFavorite(propertyId)
                      ? 'bg-red-500 text-white scale-110'
                      : 'bg-white/90 text-gray-700 hover:bg-white hover:scale-105'
                  }`}
                >
                  <i className={`${isFavorite(propertyId) ? 'ri-heart-fill' : 'ri-heart-line'} text-xl`}></i>
                  <span className="font-medium">{isFavorite(propertyId) ? 'Sauvegardé' : 'Sauvegarder'}</span>
                </button>
              </div>
              <div className="grid grid-cols-5 gap-2 p-4">
                {property.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`relative h-24 rounded-lg overflow-hidden transition-all duration-300 ${
                      selectedImage === index ? 'ring-4 ring-amber-500 scale-105' : 'hover:scale-105'
                    }`}
                  >
                    <img 
                      src={image}
                      alt={`Image ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Property Info */}
            <div className="bg-white rounded-2xl p-8 shadow-sm animate-fadeIn" style={{ animationDelay: '100ms' }}>
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h1 className="text-4xl font-bold text-gray-900 mb-2">{property.title}</h1>
                  <p className="text-xl text-gray-600 flex items-center gap-2">
                    <i className="ri-map-pin-line"></i> {property.location}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-4xl font-bold text-amber-500">{formatPriceFCFA(property.price)} FCFA</p>
                  <p className="text-gray-600">par mois</p>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-4 py-6 border-y border-gray-200">
                <div className="text-center">
                  <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-2">
                    <i className="ri-hotel-bed-line text-2xl text-amber-600"></i>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{property.beds}</p>
                  <p className="text-sm text-gray-600">Chambres</p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-2">
                    <i className="ri-shower-line text-2xl text-emerald-600"></i>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{property.baths}</p>
                  <p className="text-sm text-gray-600">Salles de bain</p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                    <i className="ri-ruler-line text-2xl text-blue-600"></i>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{property.area}</p>
                  <p className="text-sm text-gray-600">m²</p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-2">
                    <i className="ri-home-4-line text-2xl text-purple-600"></i>
                  </div>
                  <p className="text-lg font-bold text-gray-900">{property.type}</p>
                  <p className="text-sm text-gray-600">Type</p>
                </div>
              </div>

              <div className="mt-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Description</h2>
                <p className="text-gray-700 leading-relaxed">{property.description}</p>
              </div>
            </div>

            {/* Features */}
            <div className="bg-white rounded-2xl p-8 shadow-sm animate-fadeIn" style={{ animationDelay: '200ms' }}>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Caractéristiques</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {property.features.map((feature, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <i className="ri-checkbox-circle-fill text-emerald-500 text-xl"></i>
                    <span className="text-gray-700">{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Location Map */}
            <div className="bg-white rounded-2xl p-8 shadow-sm animate-fadeIn" style={{ animationDelay: '300ms' }}>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Localisation</h2>
              <div className="w-full h-96 bg-gray-200 rounded-xl overflow-hidden">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3858.4738!2d-17.4676!3d14.7167!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTTCsDQzJzAwLjEiTiAxN8KwMjgnMDMuNCJX!5e0!3m2!1sen!2ssn!4v1234567890"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                ></iframe>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Contact Card */}
            <div className="bg-white rounded-2xl p-6 shadow-sm sticky top-24 animate-fadeIn" style={{ animationDelay: '150ms' }}>
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 bg-amber-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                  {property.owner.avatar}
                </div>
                <div>
                  <p className="font-bold text-gray-900 text-lg">{property.owner.name}</p>
                  <p className="text-gray-600 text-sm">Propriétaire</p>
                </div>
              </div>

              <div className="space-y-3 mb-6">
                <a 
                  href={`tel:${property.owner.phone}`}
                  className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <i className="ri-phone-line text-xl text-emerald-600"></i>
                  <span className="text-gray-700">{property.owner.phone}</span>
                </a>
                <a 
                  href={`mailto:${property.owner.email}`}
                  className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <i className="ri-mail-line text-xl text-emerald-600"></i>
                  <span className="text-gray-700">{property.owner.email}</span>
                </a>
              </div>

              <button 
                onClick={() => setShowContactModal(true)}
                className="w-full bg-amber-500 text-white py-4 rounded-xl font-semibold hover:bg-amber-600 transition-colors mb-3 whitespace-nowrap"
              >
                Envoyer un Message
              </button>
              <button 
                onClick={() => setShowVisitModal(true)}
                className="w-full border-2 border-amber-500 text-gray-900 py-4 rounded-xl font-semibold hover:bg-amber-50 transition-colors whitespace-nowrap"
              >
                Planifier une Visite
              </button>
            </div>

            {/* Share */}
            <div className="bg-white rounded-2xl p-6 shadow-sm animate-fadeIn" style={{ animationDelay: '250ms' }}>
              <h3 className="font-bold text-gray-900 mb-4">Partager cette propriété</h3>
              <div className="flex gap-3">
                <button 
                  onClick={() => {
                    const propertyUrl = window.location.href;
                    const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(propertyUrl)}`;
                    window.open(facebookUrl, '_blank', 'width=600,height=400');
                  }}
                  className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                >
                  <i className="ri-facebook-fill text-xl"></i>
                  Facebook
                </button>
                <button 
                  onClick={handleWhatsAppShare}
                  className="flex-1 bg-emerald-600 text-white py-3 rounded-lg hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                >
                  <i className="ri-whatsapp-line text-xl"></i>
                  WhatsApp
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Similar Properties */}
        <div className="mt-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Propriétés Similaires</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {similarProperties.map((similar, index) => (
              <Link 
                key={similar.id}
                to={`/details/${similar.id}`}
                className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 animate-fadeIn"
                style={{ animationDelay: `${400 + index * 100}ms` }}
              >
                <div className="relative h-64 overflow-hidden">
                  <img 
                    src={similar.images[0] ?? 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&h=600&fit=crop'}
                    alt={similar.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                </div>
                <div className="p-6">
                  <p className="text-2xl font-bold text-gray-900 mb-2">{formatPriceFCFA(similar.price)} FCFA/mois</p>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">{similar.title}</h3>
                  <p className="text-gray-600 flex items-center gap-1">
                    <i className="ri-map-pin-line"></i> {similar.location}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Contact Modal */}
      {showContactModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6 animate-fadeIn">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full animate-scaleIn">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-900">Envoyer un Message</h3>
              <button 
                onClick={() => {
                  setShowContactModal(false);
                  setContactSuccess(false);
                }}
                className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors"
              >
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>
            {contactSuccess ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="ri-check-line text-3xl text-emerald-600"></i>
                </div>
                <h4 className="text-xl font-bold text-gray-900 mb-2">Message envoyé !</h4>
                <p className="text-gray-600">Le propriétaire vous répondra bientôt.</p>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div>
                  <label className="block text-gray-700 font-medium mb-2">Votre Nom</label>
                  <input
                    type="text"
                    required
                    value={contactFormData.name}
                    onChange={(e) => setContactFormData({ ...contactFormData, name: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-amber-500 transition-colors"
                    placeholder="Entrez votre nom"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-medium mb-2">Votre Email</label>
                  <input
                    type="email"
                    required
                    value={contactFormData.email}
                    onChange={(e) => setContactFormData({ ...contactFormData, email: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-amber-500 transition-colors"
                    placeholder="votre@email.com"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-medium mb-2">Votre Téléphone</label>
                  <input
                    type="tel"
                    required
                    value={contactFormData.phone}
                    onChange={(e) => setContactFormData({ ...contactFormData, phone: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-amber-500 transition-colors"
                    placeholder="+221 XX XXX XX XX"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-medium mb-2">Message</label>
                  <textarea
                    rows={4}
                    required
                    value={contactFormData.message}
                    onChange={(e) => setContactFormData({ ...contactFormData, message: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-amber-500 transition-colors resize-none"
                    placeholder="Bonjour, je suis intéressé par cette propriété..."
                  ></textarea>
                </div>
                <button
                  type="submit"
                  disabled={isContactSubmitting}
                  className="w-full bg-amber-500 text-white py-4 rounded-xl font-semibold hover:bg-amber-600 transition-colors whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isContactSubmitting ? 'Envoi en cours...' : 'Envoyer le Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Visit Modal */}
      {showVisitModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6 animate-fadeIn">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full animate-scaleIn">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-900">Planifier une Visite</h3>
              <button 
                onClick={() => {
                  setShowVisitModal(false);
                  setSubmitSuccess(false);
                }}
                className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors"
              >
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>

            {submitSuccess ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="ri-check-line text-3xl text-emerald-600"></i>
                </div>
                <h4 className="text-xl font-bold text-gray-900 mb-2">Demande Envoyée !</h4>
                <p className="text-gray-600">Nous vous recontacterons bientôt pour confirmer votre visite.</p>
              </div>
            ) : (
              <form onSubmit={handleVisitSubmit} className="space-y-4" data-readdy-form id="visit-form">
                <div>
                  <label className="block text-gray-700 font-medium mb-2">Votre Nom *</label>
                  <input 
                    type="text"
                    name="name"
                    required
                    value={visitFormData.name}
                    onChange={(e) => setVisitFormData({...visitFormData, name: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-amber-500 transition-colors"
                    placeholder="Entrez votre nom"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-medium mb-2">Votre Email *</label>
                  <input 
                    type="email"
                    name="email"
                    required
                    value={visitFormData.email}
                    onChange={(e) => setVisitFormData({...visitFormData, email: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-amber-500 transition-colors"
                    placeholder="votre@email.com"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-medium mb-2">Votre Téléphone *</label>
                  <input 
                    type="tel"
                    name="phone"
                    required
                    value={visitFormData.phone}
                    onChange={(e) => setVisitFormData({...visitFormData, phone: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-amber-500 transition-colors"
                    placeholder="+221 XX XXX XX XX"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">Date *</label>
                    <input 
                      type="date"
                      name="date"
                      required
                      value={visitFormData.date}
                      onChange={(e) => setVisitFormData({...visitFormData, date: e.target.value})}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-amber-500 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-medium mb-2">Heure *</label>
                    <input 
                      type="time"
                      name="time"
                      required
                      value={visitFormData.time}
                      onChange={(e) => setVisitFormData({...visitFormData, time: e.target.value})}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-amber-500 transition-colors"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-gray-700 font-medium mb-2">Message (optionnel)</label>
                  <textarea 
                    name="message"
                    rows={3}
                    maxLength={500}
                    value={visitFormData.message}
                    onChange={(e) => setVisitFormData({...visitFormData, message: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-amber-500 transition-colors resize-none"
                    placeholder="Des questions ou demandes particulières ?"
                  ></textarea>
                  <p className="text-sm text-gray-500 mt-1">{visitFormData.message.length}/500 caractères</p>
                </div>
                <input type="hidden" name="property" value={property.title} />
                <input type="hidden" name="location" value={property.location} />
                <button 
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-amber-500 text-white py-4 rounded-xl font-semibold hover:bg-amber-600 transition-colors whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Envoi en cours...' : 'Confirmer la Visite'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-emerald-800 text-white">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <img src="https://public.readdy.ai/ai/img_res/fa503083-8e3e-4cba-98b1-9e8e7477b597.png" alt="Logo" className="h-12 mb-4 brightness-0 invert" />
              <p className="text-white/80">Votre maison au Sénégal commence ici</p>
            </div>
            <div>
              <h4 className="font-bold mb-4">Locations</h4>
              <ul className="space-y-2 text-white/80">
                <li><a href="#" className="hover:text-white transition-colors">Dakar</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Thiès</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Saint-Louis</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Types</h4>
              <ul className="space-y-2 text-white/80">
                <li><a href="#" className="hover:text-white transition-colors">Villas</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Appartements</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Studios</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Contact</h4>
              <ul className="space-y-2 text-white/80">
                <li>contact@maison.sn</li>
                <li>+221 33 123 45 67</li>
                <li>Dakar, Sénégal</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/20 pt-6 flex items-center justify-between">
            <p className="text-white/80">© 2025 Tous droits réservés</p>
            <a href="https://readdy.ai/?ref=logo" target="_blank" rel="noopener noreferrer" className="text-white/80 hover:text-white transition-colors">
              Powered by Readdy
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
