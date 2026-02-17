import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useFavorites } from '../../hooks/useFavorites';
import PublishModal from '../../components/feature/PublishModal';
import { apiRequest, toQueryString } from '../../lib/api';
import { clearAuthSession, getAuthUserEmail } from '../../lib/auth';
import { formatPriceFCFA } from '../../lib/format';
import type { ApiProperty, PropertiesListPayload } from '../../types/api';

export default function MaisonsPage() {
  const itemsPerPage = 9;
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [properties, setProperties] = useState<ApiProperty[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoadingProperties, setIsLoadingProperties] = useState(true);
  const [filters, setFilters] = useState({
    type: 'all',
    quartier: 'all',
    priceRange: 'all'
  });
  const [appliedFilters, setAppliedFilters] = useState({
    type: 'all',
    quartier: 'all',
    priceRange: 'all'
  });

  const { toggleFavorite, isFavorite } = useFavorites();
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState('');
  const [viewerEmail, setViewerEmail] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    // Vérifier l'authentification
    const authStatus = localStorage.getItem('isAuthenticated') === 'true';
    const role = localStorage.getItem('userRole') || '';
    setIsAuthenticated(authStatus);
    setUserRole(role);
    setViewerEmail(getAuthUserEmail());
  }, []);

  useEffect(() => {
    const loadProperties = async () => {
      setIsLoadingProperties(true);

      try {
        const query = toQueryString({
          page: currentPage,
          limit: itemsPerPage,
          status: 'approved',
          viewerEmail: viewerEmail || undefined,
          type: appliedFilters.type !== 'all' ? appliedFilters.type : undefined,
          quartier: appliedFilters.quartier !== 'all' ? appliedFilters.quartier : undefined,
          priceRange: appliedFilters.priceRange !== 'all' ? appliedFilters.priceRange : undefined,
        });
        const payload = await apiRequest<PropertiesListPayload>(`/properties${query}`);
        setProperties(payload.items);
        setTotalItems(payload.pagination.totalItems);
        setTotalPages(payload.pagination.totalPages);
      } catch (error) {
        console.error('Erreur chargement des propriétés:', error);
        setProperties([]);
        setTotalItems(0);
        setTotalPages(1);
      } finally {
        setIsLoadingProperties(false);
      }
    };

    void loadProperties();
  }, [appliedFilters, currentPage, viewerEmail, reloadKey]);

  const currentProperties = properties;

  const handleApplyFilters = () => {
    setCurrentPage(1);
    setAppliedFilters({ ...filters });
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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
              <Link to="/maisons" className="text-amber-500 font-medium">Locations</Link>
              <a href="/#quartiers" className="text-gray-700 hover:text-amber-500 font-medium transition-colors">Quartiers</a>
              <a href="/#contact" className="text-gray-700 hover:text-amber-500 font-medium transition-colors">Contact</a>
            </div>

            <div className="flex items-center gap-4">
              {isAuthenticated ? (
                <>
                  <button 
                    onClick={() => setIsPublishModalOpen(true)}
                    className="bg-amber-500 text-gray-900 px-6 py-3 rounded-full font-semibold hover:bg-amber-600 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Publier une Annonce
                  </button>
                  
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

      {/* Hero Section */}
      <div className="bg-emerald-700 text-white py-16">
        <div className="max-w-7xl mx-auto px-6">
          <h1 className="text-5xl font-bold mb-4">Trouvez Votre Maison Idéale</h1>
          <p className="text-xl text-white/90">Découvrez les meilleures locations à Dakar et au Sénégal</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl p-6 shadow-sm sticky top-24 space-y-6">
              <div>
                <h3 className="font-bold text-gray-900 mb-4 text-lg">Filtres</h3>
              </div>

              <div>
                <label className="block text-gray-700 font-medium mb-3">Type de Bien</label>
                <select 
                  value={filters.type}
                  onChange={(e) => setFilters({...filters, type: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-amber-500 transition-colors cursor-pointer"
                >
                  <option value="all">Tous les types</option>
                  <option value="villa">Villa</option>
                  <option value="appartement">Appartement</option>
                  <option value="studio">Studio</option>
                  <option value="duplex">Duplex</option>
                  <option value="maison">Maison</option>
                </select>
              </div>

              <div>
                <label className="block text-gray-700 font-medium mb-3">Quartier</label>
                <select 
                  value={filters.quartier}
                  onChange={(e) => setFilters({...filters, quartier: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-amber-500 transition-colors cursor-pointer"
                >
                  <option value="all">Tous les quartiers</option>
                  <option value="almadies">Almadies</option>
                  <option value="plateau">Plateau</option>
                  <option value="mermoz">Mermoz</option>
                  <option value="ngor">Ngor</option>
                  <option value="ouakam">Ouakam</option>
                  <option value="yoff">Yoff</option>
                </select>
              </div>

              <div>
                <label className="block text-gray-700 font-medium mb-3">Fourchette de Prix</label>
                <select 
                  value={filters.priceRange}
                  onChange={(e) => setFilters({...filters, priceRange: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-amber-500 transition-colors cursor-pointer"
                >
                  <option value="all">Tous les prix</option>
                  <option value="0-200000">&lt; 200 000 FCFA</option>
                  <option value="200000-400000">200 000 - 400 000 FCFA</option>
                  <option value="400000-600000">400 000 - 600 000 FCFA</option>
                  <option value="600000+">&gt; 600 000 FCFA</option>
                </select>
              </div>

              <button
                onClick={handleApplyFilters}
                className="w-full bg-amber-500 text-white py-3 rounded-xl font-semibold hover:bg-amber-600 transition-colors whitespace-nowrap"
              >
                Appliquer les Filtres
              </button>
            </div>
          </div>

          {/* Properties Grid */}
          <div className="lg:col-span-3">
            {/* View Toggle */}
            <div className="flex items-center justify-between mb-6">
              <p className="text-gray-600">
                <span className="font-bold text-gray-900">{totalItems}</span> propriétés disponibles
              </p>
              <div className="flex gap-2 bg-white rounded-xl p-1 shadow-sm">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`px-4 py-2 rounded-lg transition-all whitespace-nowrap ${
                    viewMode === 'grid' 
                      ? 'bg-amber-500 text-white' 
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <i className="ri-grid-line"></i> Grille
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`px-4 py-2 rounded-lg transition-all whitespace-nowrap ${
                    viewMode === 'list' 
                      ? 'bg-amber-500 text-white' 
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <i className="ri-list-check"></i> Liste
                </button>
              </div>
            </div>

            {/* Properties */}
            <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6' : 'space-y-6'}>
              {isLoadingProperties && (
                <div className="col-span-full rounded-2xl border border-gray-200 bg-white px-6 py-10 text-center text-gray-600">
                  Chargement des propriétés...
                </div>
              )}
              {currentProperties.map((property, index) => {
                const statusBadge = getStatusBadge(property.status);

                return (
                  <Link
                    key={property.id}
                    to={`/details/${property.id}`}
                    className={`group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 animate-fadeIn ${
                      viewMode === 'list' ? 'flex' : ''
                    }`}
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <div className={`relative overflow-hidden ${viewMode === 'list' ? 'w-80 h-64' : 'h-64'}`}>
                      <img
                        src={property.images[0] ?? 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&h=600&fit=crop'}
                        alt={property.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <button
                        onClick={(e) => handleFavoriteClick(e, property.id)}
                        className={`absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center backdrop-blur-sm transition-all duration-300 ${
                          isFavorite(property.id)
                            ? 'bg-red-500 text-white scale-110'
                            : 'bg-white/90 text-gray-700 hover:bg-white hover:scale-110'
                        }`}
                      >
                        <i className={`${isFavorite(property.id) ? 'ri-heart-fill' : 'ri-heart-line'} text-xl`}></i>
                      </button>
                      {statusBadge && (
                        <div className={`absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-semibold ${statusBadge.className}`}>
                          {statusBadge.label}
                        </div>
                      )}
                      <div className="absolute bottom-4 left-4 bg-amber-500 text-white px-4 py-2 rounded-full font-semibold text-sm">
                        {property.type}
                      </div>
                    </div>
                    <div className={`p-6 ${viewMode === 'list' ? 'flex-1' : ''}`}>
                      <p className="text-2xl font-bold text-gray-900 mb-2">{formatPriceFCFA(property.price)} FCFA/mois</p>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-amber-500 transition-colors">
                        {property.title}
                      </h3>
                      <p className="text-gray-600 flex items-center gap-2 mb-4">
                        <i className="ri-map-pin-line"></i> {property.location}
                      </p>
                      <div className="flex items-center gap-4 text-gray-600">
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

              {!isLoadingProperties && currentProperties.length === 0 && (
                <div className="col-span-full rounded-2xl border border-gray-200 bg-white px-6 py-10 text-center text-gray-600">
                  Aucune propriété ne correspond aux filtres sélectionnés.
                </div>
              )}
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-center gap-2 mt-12">
              <button
                onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all ${
                  currentPage === 1
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-white text-gray-700 hover:bg-amber-500 hover:text-white shadow-sm'
                }`}
              >
                <i className="ri-arrow-left-s-line text-xl"></i>
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => handlePageChange(page)}
                  className={`w-10 h-10 rounded-lg font-semibold transition-all ${
                    currentPage === page
                      ? 'bg-amber-500 text-white shadow-md scale-110'
                      : 'bg-white text-gray-700 hover:bg-amber-100 shadow-sm'
                  }`}
                >
                  {page}
                </button>
              ))}

              <button
                onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all ${
                  currentPage === totalPages
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-white text-gray-700 hover:bg-amber-500 hover:text-white shadow-sm'
                }`}
              >
                <i className="ri-arrow-right-s-line text-xl"></i>
              </button>
            </div>
          </div>
        </div>
      </div>

      <PublishModal
        isOpen={isPublishModalOpen}
        onClose={() => setIsPublishModalOpen(false)}
        onPublished={handlePropertyPublished}
      />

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
