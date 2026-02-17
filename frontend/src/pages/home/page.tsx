import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useFavorites } from '../../hooks/useFavorites';
import PublishModal from '../../components/feature/PublishModal';
import { apiRequest, toQueryString } from '../../lib/api';
import { clearAuthSession, getAuthUserEmail } from '../../lib/auth';
import { formatPriceFCFA } from '../../lib/format';
import type { ApiProperty, PropertiesListPayload } from '../../types/api';

export default function HomePage() {
  const { toggleFavorite, isFavorite } = useFavorites();
  const [scrolled, setScrolled] = useState(false);
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [viewerEmail, setViewerEmail] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [featuredProperties, setFeaturedProperties] = useState<ApiProperty[]>([]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    // Vérifier l'authentification
    const authStatus = localStorage.getItem('isAuthenticated') === 'true';
    const role = localStorage.getItem('userRole') || '';
    setIsAuthenticated(authStatus);
    setUserRole(role);
    setViewerEmail(getAuthUserEmail());
  }, []);

  useEffect(() => {
    const fetchFeaturedProperties = async () => {
      try {
        const query = toQueryString({
          status: 'approved',
          viewerEmail: viewerEmail || undefined,
          page: 1,
          limit: 6,
        });
        const payload = await apiRequest<PropertiesListPayload>(`/properties${query}`);
        setFeaturedProperties(payload.items);
      } catch (error) {
        console.error('Erreur chargement des propriétés en vedette:', error);
      }
    };

    void fetchFeaturedProperties();
  }, [viewerEmail, reloadKey]);

  const handleFavoriteClick = (e: React.MouseEvent, id: number) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(id);
  };

  const handleLogout = () => {
    clearAuthSession();
    setIsAuthenticated(false);
    setUserRole('');
    setViewerEmail('');
  };

  const handlePropertyPublished = () => {
    setReloadKey((value) => value + 1);
  };

  const getStatusBadge = (status: ApiProperty['status']) => {
    if (status === 'approved') {
      return null;
    }

    if (status === 'pending') {
      return {
        label: 'En attente',
        className: 'bg-amber-500 text-white',
      };
    }

    return {
      label: 'Rejetée',
      className: 'bg-red-500 text-white',
    };
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white shadow-md' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2 sm:gap-3">
              <img src="https://public.readdy.ai/ai/img_res/fa503083-8e3e-4cba-98b1-9e8e7477b597.png" alt="Logo" className="h-10 sm:h-12 w-auto" />
            </Link>
            
            {/* Desktop Menu */}
            <div className="hidden lg:flex items-center gap-8">
              <Link to="/" className={`font-medium transition-colors ${scrolled ? 'text-gray-900' : 'text-white'} hover:text-amber-500`}>Accueil</Link>
              <Link to="/maisons" className={`font-medium transition-colors ${scrolled ? 'text-gray-900' : 'text-white'} hover:text-amber-500`}>Locations</Link>
              <a href="#quartiers" className={`font-medium transition-colors ${scrolled ? 'text-gray-900' : 'text-white'} hover:text-amber-500`}>Quartiers</a>
              <a href="#contact" className={`font-medium transition-colors ${scrolled ? 'text-gray-900' : 'text-white'} hover:text-amber-500`}>Contact</a>
            </div>

            {/* Desktop Auth Buttons */}
            <div className="hidden lg:flex items-center gap-4">
              {isAuthenticated ? (
                <>
                  <button 
                    onClick={() => setIsPublishModalOpen(true)}
                    className="bg-amber-500 text-gray-900 px-4 xl:px-6 py-2 xl:py-3 rounded-full font-semibold hover:bg-amber-600 transition-colors whitespace-nowrap cursor-pointer text-sm xl:text-base"
                  >
                    Publier
                  </button>
                  
                  {userRole === 'admin' && (
                    <Link 
                      to="/admin"
                      className="bg-emerald-500 text-white px-4 xl:px-6 py-2 xl:py-3 rounded-full font-semibold hover:bg-emerald-600 transition-colors whitespace-nowrap cursor-pointer flex items-center gap-2 text-sm xl:text-base"
                    >
                      <i className="ri-dashboard-line"></i>
                      Admin
                    </Link>
                  )}
                  
                  <button
                    onClick={handleLogout}
                    className={`${scrolled ? 'text-gray-900' : 'text-white'} hover:text-amber-500 transition-colors cursor-pointer`}
                  >
                    <i className="ri-logout-box-line text-2xl"></i>
                  </button>
                </>
              ) : (
                <>
                  <Link 
                    to="/login"
                    className={`font-medium transition-colors ${scrolled ? 'text-gray-900' : 'text-white'} hover:text-amber-500 whitespace-nowrap cursor-pointer`}
                  >
                    Connexion
                  </Link>
                  <Link 
                    to="/register"
                    className="bg-amber-500 text-gray-900 px-4 xl:px-6 py-2 xl:py-3 rounded-full font-semibold hover:bg-amber-600 transition-colors whitespace-nowrap cursor-pointer text-sm xl:text-base"
                  >
                    Inscription
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className={`lg:hidden ${scrolled ? 'text-gray-900' : 'text-white'} cursor-pointer`}
            >
              <i className={`${isMobileMenuOpen ? 'ri-close-line' : 'ri-menu-line'} text-3xl`}></i>
            </button>
          </div>

          {/* Mobile Menu */}
          {isMobileMenuOpen && (
            <div className="lg:hidden mt-4 pb-4 border-t border-white/20 pt-4">
              <div className="flex flex-col gap-4">
                <Link to="/" className={`font-medium transition-colors ${scrolled ? 'text-gray-900' : 'text-white'} hover:text-amber-500`}>Accueil</Link>
                <Link to="/maisons" className={`font-medium transition-colors ${scrolled ? 'text-gray-900' : 'text-white'} hover:text-amber-500`}>Locations</Link>
                <a href="#quartiers" className={`font-medium transition-colors ${scrolled ? 'text-gray-900' : 'text-white'} hover:text-amber-500`}>Quartiers</a>
                <a href="#contact" className={`font-medium transition-colors ${scrolled ? 'text-gray-900' : 'text-white'} hover:text-amber-500`}>Contact</a>
                
                <div className="border-t border-white/20 pt-4 flex flex-col gap-3">
                  {isAuthenticated ? (
                    <>
                      <button 
                        onClick={() => {
                          setIsPublishModalOpen(true);
                          setIsMobileMenuOpen(false);
                        }}
                        className="bg-amber-500 text-gray-900 px-6 py-3 rounded-full font-semibold hover:bg-amber-600 transition-colors whitespace-nowrap cursor-pointer text-center"
                      >
                        Publier une Annonce
                      </button>
                      
                      {userRole === 'admin' && (
                        <Link 
                          to="/admin"
                          className="bg-emerald-500 text-white px-6 py-3 rounded-full font-semibold hover:bg-emerald-600 transition-colors whitespace-nowrap cursor-pointer flex items-center justify-center gap-2"
                        >
                          <i className="ri-dashboard-line"></i>
                          Admin
                        </Link>
                      )}
                      
                      <button
                        onClick={handleLogout}
                        className={`${scrolled ? 'text-gray-900' : 'text-white'} hover:text-amber-500 transition-colors cursor-pointer text-left`}
                      >
                        <i className="ri-logout-box-line text-xl mr-2"></i>
                        Déconnexion
                      </button>
                    </>
                  ) : (
                    <>
                      <Link 
                        to="/login"
                        className="bg-white text-gray-900 px-6 py-3 rounded-full font-semibold hover:bg-gray-100 transition-colors whitespace-nowrap cursor-pointer text-center"
                      >
                        Connexion
                      </Link>
                      <Link 
                        to="/register"
                        className="bg-amber-500 text-gray-900 px-6 py-3 rounded-full font-semibold hover:bg-amber-600 transition-colors whitespace-nowrap cursor-pointer text-center"
                      >
                        Inscription
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-16 sm:pt-0">
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1920&h=1080&fit=crop" 
            alt="Villa au Sénégal" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/40"></div>
        </div>

        <div className="relative z-10 text-center px-4 sm:px-6 max-w-5xl mx-auto py-12 sm:py-0">
          <div className="inline-block mb-4 sm:mb-6 px-4 sm:px-6 py-2 border border-white/30 rounded-full backdrop-blur-sm">
            <span className="text-white text-xs sm:text-sm font-medium">Location de Maisons au Sénégal</span>
          </div>
          
          <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-serif font-light text-white mb-4 sm:mb-6 leading-tight px-4">
            TROUVEZ VOTRE MAISON<br />DE RÊVE AU SENEGAL
          </h1>
          
          <p className="text-base sm:text-xl text-white/90 mb-8 sm:mb-12 max-w-2xl mx-auto px-4">
            Des villas modernes aux appartements traditionnels<br className="hidden sm:block" />
            Découvrez les meilleurs biens immobiliers du Sénégal
          </p>

          {/* Search Bar */}
          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl p-3 sm:p-4 max-w-4xl mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="flex items-center gap-3 px-4 py-3 sm:py-2 bg-gray-50 sm:bg-transparent rounded-xl sm:rounded-none">
                <i className="ri-map-pin-line text-xl sm:text-2xl text-amber-500"></i>
                <input 
                  type="text" 
                  placeholder="Quartier ou Ville" 
                  className="flex-1 outline-none text-gray-700 placeholder-gray-400 bg-transparent text-sm sm:text-base"
                />
              </div>
              
              <div className="flex items-center gap-3 px-4 py-3 sm:py-2 bg-gray-50 sm:bg-transparent rounded-xl sm:rounded-none sm:border-l border-gray-200">
                <i className="ri-home-4-line text-xl sm:text-2xl text-amber-500"></i>
                <select className="flex-1 outline-none text-gray-700 bg-transparent cursor-pointer text-sm sm:text-base">
                  <option>Type de Bien</option>
                  <option>Villa</option>
                  <option>Appartement</option>
                  <option>Studio</option>
                </select>
              </div>
              
              <div className="flex items-center gap-3 px-4 py-3 sm:py-2 bg-gray-50 sm:bg-transparent rounded-xl sm:rounded-none sm:border-l border-gray-200">
                <i className="ri-money-dollar-circle-line text-xl sm:text-2xl text-amber-500"></i>
                <input 
                  type="text" 
                  placeholder="Budget Maximum" 
                  className="flex-1 outline-none text-gray-700 placeholder-gray-400 bg-transparent text-sm sm:text-base"
                />
              </div>
              
              <button className="bg-amber-500 hover:bg-amber-600 text-white rounded-xl sm:rounded-2xl px-6 sm:px-8 py-4 font-semibold transition-colors flex items-center justify-center gap-2 whitespace-nowrap">
                <i className="ri-search-line text-lg sm:text-xl"></i>
                Rechercher
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Quartiers Populaires */}
      <section id="quartiers" className="py-12 sm:py-16 lg:py-24 bg-amber-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between mb-8 sm:mb-12 lg:mb-16 gap-6">
            <div>
              <span className="inline-block bg-emerald-100 text-gray-900 px-4 py-2 rounded-lg text-xs sm:text-sm font-medium mb-4">/ EXPLOREZ</span>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif">
                <span className="text-gray-400">Quartiers</span><br />
                <span className="text-gray-900 italic">Populaires de Dakar</span>
              </h2>
            </div>
            <p className="text-gray-600 text-base sm:text-lg max-w-xl leading-relaxed">
              Découvrez les quartiers les plus prisés de Dakar et ses environs. Des Almadies à Mermoz, trouvez le quartier qui correspond à votre style de vie.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {[
              {
                name: 'Les Almadies',
                properties: 24,
                description: 'Quartier moderne en bord de mer avec des villas luxueuses et une vue imprenable sur l\'océan Atlantique.',
                image: 'https://readdy.ai/api/search-image?query=modern%20luxury%20beachfront%20villa%20in%20Almadies%20Dakar%20Senegal%20with%20ocean%20view%20white%20architecture%20palm%20trees%20contemporary%20West%20African%20design%20coastal%20property&width=600&height=800&seq=almadies-quarter-001&orientation=portrait'
              },
              {
                name: 'Plateau',
                properties: 18,
                description: 'Centre historique de Dakar avec son architecture coloniale et ses immeubles élégants au cœur de la ville.',
                image: 'https://readdy.ai/api/search-image?query=historic%20colonial%20architecture%20buildings%20in%20Plateau%20Dakar%20Senegal%20downtown%20urban%20elegant%20apartments%20city%20center%20West%20African%20heritage&width=600&height=800&seq=plateau-quarter-002&orientation=portrait'
              },
              {
                name: 'Mermoz',
                properties: 31,
                description: 'Quartier résidentiel verdoyant et calme, idéal pour les familles avec ses espaces verts et ses commodités.',
                image: 'https://readdy.ai/api/search-image?query=peaceful%20residential%20family%20neighborhood%20in%20Mermoz%20Dakar%20Senegal%20green%20spaces%20modern%20houses%20gardens%20quiet%20suburban%20area%20West%20African%20residential%20zone&width=600&height=800&seq=mermoz-quarter-003&orientation=portrait'
              }
            ].map((quartier, index) => (
              <div key={index} className="group cursor-pointer">
                <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl mb-4 h-64 sm:h-80">
                  <img 
                    src={quartier.image}
                    alt={quartier.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute bottom-4 left-4">
                    <span className="bg-emerald-100 text-gray-900 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium">
                      {quartier.properties} propriétés
                    </span>
                  </div>
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">{quartier.name}</h3>
                <p className="text-sm sm:text-base text-gray-600 leading-relaxed">{quartier.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-12 sm:py-16 lg:py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3 sm:mb-4">Propriétés en Vedette</h2>
            <p className="text-lg sm:text-xl text-gray-600">Découvrez nos meilleures offres du moment</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {featuredProperties.map((property, index) => {
              const statusBadge = getStatusBadge(property.status);

              return (
                <Link
                  key={`property-${property.id}`}
                  to={`/details/${property.id}`}
                  className="group bg-white rounded-xl sm:rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 animate-fadeIn"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="relative h-48 sm:h-64 overflow-hidden">
                    <img
                      src={property.images[0] ?? 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&h=600&fit=crop'}
                      alt={property.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <button
                      onClick={(e) => handleFavoriteClick(e, property.id)}
                      className={`absolute top-3 sm:top-4 right-3 sm:right-4 w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center backdrop-blur-sm transition-all duration-300 ${
                        isFavorite(property.id)
                          ? 'bg-red-500 text-white scale-110'
                          : 'bg-white/90 text-gray-700 hover:bg-white hover:scale-110'
                      }`}
                    >
                      <i className={`${isFavorite(property.id) ? 'ri-heart-fill' : 'ri-heart-line'} text-lg sm:text-xl`}></i>
                    </button>
                    {statusBadge && (
                      <div className={`absolute top-3 sm:top-4 left-3 sm:left-4 px-3 py-1 rounded-full text-xs font-semibold ${statusBadge.className}`}>
                        {statusBadge.label}
                      </div>
                    )}
                  </div>
                  <div className="p-4 sm:p-6">
                    <p className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">{formatPriceFCFA(property.price)} FCFA/mois</p>
                    <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2 group-hover:text-amber-500 transition-colors">
                      {property.title}
                    </h3>
                    <p className="text-sm sm:text-base text-gray-600 flex items-center gap-2 mb-4">
                      <i className="ri-map-pin-line"></i> {property.location}
                    </p>
                    <div className="flex items-center gap-3 sm:gap-4 text-sm sm:text-base text-gray-600">
                      <span className="flex items-center gap-1">
                        <i className="ri-hotel-bed-line"></i> {property.beds}
                      </span>
                      <span className="flex items-center gap-1">
                        <i className="ri-shower-line"></i> {property.baths}
                      </span>
                      <span className="flex items-center gap-1">
                        <i className="ri-ruler-line"></i> {property.area}m²
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="text-center mt-8 sm:mt-12">
            <Link 
              to="/maisons"
              className="inline-block bg-amber-500 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-full font-semibold hover:bg-amber-600 transition-colors whitespace-nowrap text-sm sm:text-base"
            >
              Voir Toutes les Propriétés
            </Link>
          </div>
        </div>
      </section>

      {/* Témoignages */}
      <section className="py-12 sm:py-16 lg:py-24 bg-amber-50 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-10 left-10 w-32 h-32 border-4 border-amber-500 rotate-45"></div>
          <div className="absolute bottom-20 right-20 w-24 h-24 border-4 border-emerald-500 rotate-12"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="text-center mb-8 sm:mb-12 lg:mb-16">
            <div className="flex items-center justify-center gap-2 mb-4">
              <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
              <span className="text-gray-600 font-medium text-xs sm:text-sm">TÉMOIGNAGES</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-3 sm:mb-4 px-4">Ce Que Disent Nos Clients</h2>
            <p className="text-gray-600 text-base sm:text-lg px-4">Des milliers de Sénégalais nous font confiance</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {[
              {
                name: 'Amadou Diallo',
                role: 'Locataire à Mermoz',
                rating: 5,
                title: 'Service exceptionnel',
                text: 'J\'ai trouvé ma maison idéale en moins d\'une semaine. L\'équipe est très professionnelle et à l\'écoute. Je recommande vivement leurs services.',
                avatar: 'AD'
              },
              {
                name: 'Fatou Sall',
                role: 'Propriétaire aux Almadies',
                rating: 5,
                title: 'Plateforme efficace',
                text: 'Grâce à cette plateforme, j\'ai pu louer ma villa rapidement. Le processus est simple et transparent. Excellent travail !',
                avatar: 'FS'
              },
              {
                name: 'Moussa Ndiaye',
                role: 'Locataire au Plateau',
                rating: 5,
                title: 'Très satisfait',
                text: 'Interface intuitive et large choix de propriétés. J\'ai apprécié la visite virtuelle qui m\'a permis de gagner du temps. Merci !',
                avatar: 'MN'
              },
              {
                name: 'Aïssatou Ba',
                role: 'Locataire à Ngor',
                rating: 5,
                title: 'Recommandé',
                text: 'Processus de location fluide et rapide. L\'équipe m\'a accompagnée à chaque étape. Mon appartement est exactement ce que je cherchais.',
                avatar: 'AB'
              },
              {
                name: 'Ibrahima Sarr',
                role: 'Propriétaire à Mermoz',
                rating: 5,
                title: 'Professionnel',
                text: 'Plateforme moderne et efficace. J\'ai pu gérer mes annonces facilement et trouver des locataires sérieux rapidement.',
                avatar: 'IS'
              },
              {
                name: 'Mariama Diop',
                role: 'Locataire aux Almadies',
                rating: 5,
                title: 'Excellente expérience',
                text: 'Service client réactif et professionnel. La recherche de ma villa a été simple grâce aux filtres avancés. Je suis ravie !',
                avatar: 'MD'
              }
            ].map((testimonial, index) => (
              <div 
                key={index} 
                className={`bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-lg hover:shadow-xl transition-shadow ${index >= 3 ? 'opacity-90' : ''}`}
              >
                <div className="flex gap-1 mb-3 sm:mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <i key={i} className="ri-star-fill text-amber-500 text-base sm:text-lg"></i>
                  ))}
                </div>
                <h4 className="text-base sm:text-lg font-bold text-gray-900 mb-2">{testimonial.title}</h4>
                <p className="text-sm sm:text-base text-gray-600 leading-relaxed mb-4 sm:mb-6">{testimonial.text}</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-amber-500 rounded-full flex items-center justify-center text-white font-bold text-sm sm:text-base">
                    {testimonial.avatar}
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 text-sm sm:text-base">{testimonial.name}</p>
                    <p className="text-xs sm:text-sm text-gray-600">{testimonial.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Avantages */}
      <section className="py-12 sm:py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between mb-8 sm:mb-12 lg:mb-16 gap-6">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif">
              <span className="text-gray-400">Pourquoi</span><br />
              <span className="text-gray-900 italic">Nous Choisir</span>
            </h2>
            <p className="text-gray-600 text-base sm:text-lg max-w-xl leading-relaxed">
              Nous offrons une expérience de location immobilière moderne, sécurisée et adaptée aux besoins des Sénégalais.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            <div className="group cursor-pointer">
              <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl h-64 sm:h-96 mb-4 sm:mb-6">
                <img 
                  src="https://images.unsplash.com/photo-1556912173-3bb406ef7e77?w=600&h=800&fit=crop"
                  alt="Recherche Simplifiée"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2 sm:mb-3">Recherche Simplifiée</h3>
              <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                Trouvez votre maison en quelques clics avec nos filtres avancés et notre interface intuitive.
              </p>
            </div>

            <div className="group cursor-pointer">
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6 text-center">Visite Virtuelle 360°</h3>
              <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl h-64 sm:h-80 bg-amber-500 flex items-center justify-center">
                <i className="ri-360-line text-7xl sm:text-9xl text-white"></i>
              </div>
            </div>

            <div className="group cursor-pointer md:col-span-2 lg:col-span-1">
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6 text-center">Paiement Sécurisé</h3>
              <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl h-64 sm:h-80 bg-emerald-500 flex items-center justify-center">
                <i className="ri-shield-check-line text-7xl sm:text-9xl text-white"></i>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative h-64 sm:h-80 lg:h-96 flex items-center justify-center">
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=1920&h=600&fit=crop"
            alt="Famille heureuse"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/50"></div>
        </div>

        <div className="relative z-10 text-center px-4 sm:px-6">
          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-bold text-white mb-3 sm:mb-4 tracking-wider">
            COMMENCEZ VOTRE RECHERCHE
          </h2>
          <p className="text-base sm:text-xl text-white mb-6 sm:mb-8">
            Plus de 500 propriétés disponibles<br />
            Dans tout le Sénégal
          </p>
          <Link 
            to="/maisons"
            className="inline-flex items-center gap-3 sm:gap-4 bg-gray-900 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-full font-semibold hover:bg-gray-800 transition-colors whitespace-nowrap text-sm sm:text-base"
          >
            <span className="w-8 h-8 sm:w-10 sm:h-10 bg-orange-500 rounded-full flex items-center justify-center">
              <i className="ri-home-4-fill text-white text-sm sm:text-base"></i>
            </span>
            PARCOURIR
            <i className="ri-arrow-right-up-line text-lg sm:text-xl"></i>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-emerald-800 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <svg viewBox="0 0 400 400" className="w-full h-full">
            <path d="M100,100 L150,150 L200,100 L250,150 L300,100" stroke="currentColor" strokeWidth="2" fill="none" />
          </svg>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 mb-8 sm:mb-12">
            <div>
              <img src="https://public.readdy.ai/ai/img_res/fa503083-8e3e-4cba-98b1-9e8e7477b597.png" alt="Logo" className="h-10 sm:h-12 mb-4 sm:mb-6 brightness-0 invert" />
              <p className="text-2xl sm:text-3xl font-serif mb-4 sm:mb-6 leading-tight">
                Votre Maison au Sénégal<br />
                Commence Ici
              </p>
              <div className="flex gap-2 sm:gap-3">
                <input 
                  type="email" 
                  placeholder="Votre email" 
                  className="flex-1 bg-transparent border-2 border-white/30 rounded-full px-4 sm:px-6 py-2 sm:py-3 outline-none focus:border-white transition-colors placeholder-white/60 text-sm sm:text-base"
                />
                <button className="w-10 h-10 sm:w-12 sm:h-12 bg-amber-500 rounded-full flex items-center justify-center hover:bg-amber-600 transition-colors flex-shrink-0">
                  <i className="ri-notification-line text-lg sm:text-xl text-gray-900"></i>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-8">
              <div>
                <h4 className="font-bold mb-3 sm:mb-4 text-sm sm:text-base">Locations</h4>
                <ul className="space-y-2 text-white/80 text-sm sm:text-base">
                  <li><a href="#" className="hover:text-white transition-colors">Dakar</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Thiès</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Saint-Louis</a></li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold mb-3 sm:mb-4 text-sm sm:text-base">Types</h4>
                <ul className="space-y-2 text-white/80 text-sm sm:text-base">
                  <li><a href="#" className="hover:text-white transition-colors">Villas</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Appartements</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Studios</a></li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold mb-3 sm:mb-4 text-sm sm:text-base">Ressources</h4>
                <ul className="space-y-2 text-white/80 text-sm sm:text-base">
                  <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Guide</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">FAQ</a></li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold mb-3 sm:mb-4 text-sm sm:text-base">Contact</h4>
                <ul className="space-y-2 text-white/80 text-xs sm:text-sm">
                  <li>contact@maison.sn</li>
                  <li>+221 33 123 45 67</li>
                  <li>Dakar, Sénégal</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="border-t border-white/20 pt-6 sm:pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-6">
            <p className="text-white/80 text-xs sm:text-sm text-center sm:text-left">© 2025 Tous droits réservés</p>
            
            <div className="flex gap-3 sm:gap-4">
              <a href="#" className="w-9 h-9 sm:w-10 sm:h-10 border-2 border-white/30 rounded-lg flex items-center justify-center hover:bg-white/10 transition-colors">
                <i className="ri-facebook-fill text-sm sm:text-base"></i>
              </a>
              <a href="#" className="w-9 h-9 sm:w-10 sm:h-10 border-2 border-white/30 rounded-lg flex items-center justify-center hover:bg-white/10 transition-colors">
                <i className="ri-instagram-line text-sm sm:text-base"></i>
              </a>
              <a href="#" className="w-9 h-9 sm:w-10 sm:h-10 border-2 border-white/30 rounded-lg flex items-center justify-center hover:bg-white/10 transition-colors">
                <i className="ri-whatsapp-line text-sm sm:text-base"></i>
              </a>
              <a href="#" className="w-9 h-9 sm:w-10 sm:h-10 border-2 border-white/30 rounded-lg flex items-center justify-center hover:bg-white/10 transition-colors">
                <i className="ri-linkedin-fill text-sm sm:text-base"></i>
              </a>
            </div>

            <a href="https://readdy.ai/?ref=logo" target="_blank" rel="noopener noreferrer" className="text-white/80 hover:text-white transition-colors text-xs sm:text-sm">
              Powered by Readdy
            </a>
          </div>
        </div>
      </footer>

      {/* Publish Modal */}
      <PublishModal 
        isOpen={isPublishModalOpen} 
        onClose={() => setIsPublishModalOpen(false)}
        onPublished={handlePropertyPublished}
      />
    </div>
  );
}
