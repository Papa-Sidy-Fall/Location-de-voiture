import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { apiRequest, toQueryString } from '../../lib/api';
import { clearAuthSession } from '../../lib/auth';
import { formatPriceFCFA } from '../../lib/format';
import type { AdminListing, AdminStats, AdminUser } from '../../types/api';

const defaultStats: AdminStats = {
  totalAnnonces: 0,
  pending: 0,
  approved: 0,
  rejected: 0,
  totalUsers: 0,
  newToday: 0,
};

export default function AdminPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'annonces' | 'users'>('dashboard');
  const [selectedAnnonces, setSelectedAnnonces] = useState<number[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [annonces, setAnnonces] = useState<AdminListing[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [stats, setStats] = useState<AdminStats>(defaultStats);
  const [isLoadingListings, setIsLoadingListings] = useState(false);

  useEffect(() => {
    const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
    const userRole = localStorage.getItem('userRole');

    if (!isAuthenticated || userRole !== 'admin') {
      navigate('/login');
      return;
    }

    void loadDashboardData();
  }, [navigate]);

  useEffect(() => {
    void loadListings();
  }, [searchQuery, statusFilter]);

  const loadDashboardData = async () => {
    try {
      const [statsData, usersData] = await Promise.all([
        apiRequest<AdminStats>('/admin/stats'),
        apiRequest<AdminUser[]>('/admin/users'),
      ]);

      setStats(statsData);
      setUsers(usersData);
    } catch (error) {
      console.error('Erreur chargement dashboard admin:', error);
    }
  };

  const loadListings = async () => {
    setIsLoadingListings(true);

    try {
      const query = toQueryString({
        status: statusFilter,
        search: searchQuery || undefined,
      });

      const listings = await apiRequest<AdminListing[]>(`/admin/listings${query}`);
      setAnnonces(listings);
      setSelectedAnnonces([]);
    } catch (error) {
      console.error('Erreur chargement annonces admin:', error);
      setAnnonces([]);
    } finally {
      setIsLoadingListings(false);
    }
  };

  const handleLogout = () => {
    clearAuthSession();
    navigate('/');
  };

  const handleSelectAnnonce = (id: number) => {
    setSelectedAnnonces(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedAnnonces.length === annonces.length) {
      setSelectedAnnonces([]);
    } else {
      setSelectedAnnonces(annonces.map(a => a.id));
    }
  };

  const updateStatus = async (
    id: number,
    status: 'pending' | 'approved' | 'rejected',
    refreshAfter = true,
  ) => {
    try {
      await apiRequest(`/admin/listings/${id}/status`, {
        method: 'PATCH',
        body: { status },
      });

      if (refreshAfter) {
        await Promise.all([loadListings(), loadDashboardData()]);
      }
    } catch (error) {
      console.error('Erreur mise à jour statut:', error);
    }
  };

  const handleApprove = async (id: number) => {
    await updateStatus(id, 'approved');
  };

  const handleReject = async (id: number) => {
    await updateStatus(id, 'rejected');
  };

  const handleDelete = async (id: number) => {
    try {
      await apiRequest(`/admin/listings/${id}`, {
        method: 'DELETE',
      });
      await Promise.all([loadListings(), loadDashboardData()]);
    } catch (error) {
      console.error('Erreur suppression annonce:', error);
    }
  };

  const handleBulkApprove = async () => {
    await Promise.all(selectedAnnonces.map((id) => updateStatus(id, 'approved', false)));
    await Promise.all([loadListings(), loadDashboardData()]);
  };

  const handleBulkReject = async () => {
    await Promise.all(selectedAnnonces.map((id) => updateStatus(id, 'rejected', false)));
    await Promise.all([loadListings(), loadDashboardData()]);
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      pending: 'bg-amber-100 text-amber-700',
      approved: 'bg-green-100 text-green-700',
      rejected: 'bg-red-100 text-red-700'
    };
    const labels: Record<string, string> = {
      pending: 'En attente',
      approved: 'Approuvée',
      rejected: 'Rejetée'
    };
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${styles[status] ?? 'bg-gray-100 text-gray-700'}`}>
        {labels[status] ?? status}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-3">
              <img src="https://public.readdy.ai/ai/img_res/fa503083-8e3e-4cba-98b1-9e8e7477b597.png" alt="Logo" className="h-12 w-auto" />
            </Link>

            <div className="hidden md:flex items-center gap-8">
              <Link to="/" className="text-gray-700 hover:text-amber-500 font-medium transition-colors">Accueil</Link>
              <Link to="/maisons" className="text-gray-700 hover:text-amber-500 font-medium transition-colors">Locations</Link>
              <Link to="/admin" className="text-emerald-500 font-medium">Administration</Link>
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-gray-700 hover:text-red-500 transition-colors cursor-pointer"
            >
              <i className="ri-logout-box-line text-xl"></i>
              <span className="font-medium">Déconnexion</span>
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex gap-2 mb-8 bg-white rounded-xl p-1 shadow-sm">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex-1 px-6 py-3 rounded-lg font-semibold transition-all whitespace-nowrap ${
              activeTab === 'dashboard'
                ? 'bg-amber-500 text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <i className="ri-dashboard-line mr-2"></i>
            Tableau de Bord
          </button>
          <button
            onClick={() => setActiveTab('annonces')}
            className={`flex-1 px-6 py-3 rounded-lg font-semibold transition-all whitespace-nowrap ${
              activeTab === 'annonces'
                ? 'bg-amber-500 text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <i className="ri-home-4-line mr-2"></i>
            Annonces
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`flex-1 px-6 py-3 rounded-lg font-semibold transition-all whitespace-nowrap ${
              activeTab === 'users'
                ? 'bg-amber-500 text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <i className="ri-user-line mr-2"></i>
            Utilisateurs
          </button>
        </div>

        {activeTab === 'dashboard' && (
          <div className="space-y-8 animate-fadeIn">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="bg-white rounded-2xl p-6 shadow-sm border-l-4 border-amber-500">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                    <i className="ri-home-4-line text-2xl text-amber-600"></i>
                  </div>
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-1">{stats.totalAnnonces}</h3>
                <p className="text-gray-600">Total des Annonces</p>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-sm border-l-4 border-orange-500">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                    <i className="ri-time-line text-2xl text-orange-600"></i>
                  </div>
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-1">{stats.pending}</h3>
                <p className="text-gray-600">En Attente</p>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-sm border-l-4 border-green-500">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                    <i className="ri-checkbox-circle-line text-2xl text-green-600"></i>
                  </div>
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-1">{stats.approved}</h3>
                <p className="text-gray-600">Approuvées</p>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-sm border-l-4 border-red-500">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                    <i className="ri-close-circle-line text-2xl text-red-600"></i>
                  </div>
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-1">{stats.rejected}</h3>
                <p className="text-gray-600">Rejetées</p>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-sm border-l-4 border-emerald-500">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                    <i className="ri-user-line text-2xl text-emerald-600"></i>
                  </div>
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-1">{stats.totalUsers}</h3>
                <p className="text-gray-600">Utilisateurs</p>
              </div>

              <div className="bg-amber-500 rounded-2xl p-6 shadow-lg text-white">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                    <i className="ri-calendar-line text-2xl text-white"></i>
                  </div>
                </div>
                <h3 className="text-3xl font-bold mb-1">{stats.newToday}</h3>
                <p className="text-white/90">Nouvelles annonces aujourd'hui</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'annonces' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <i className="ri-search-line absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl"></i>
                  <input
                    type="text"
                    placeholder="Rechercher une annonce..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-amber-500 transition-colors"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-amber-500 transition-colors cursor-pointer"
                >
                  <option value="all">Tous les statuts</option>
                  <option value="pending">En attente</option>
                  <option value="approved">Approuvées</option>
                  <option value="rejected">Rejetées</option>
                </select>
              </div>

              {selectedAnnonces.length > 0 && (
                <div className="mt-4 flex items-center gap-4 p-4 bg-amber-50 rounded-xl">
                  <p className="text-gray-900 font-medium">
                    {selectedAnnonces.length} annonce(s) sélectionnée(s)
                  </p>
                  <button
                    onClick={handleBulkApprove}
                    className="px-4 py-2 bg-green-500 text-white rounded-lg font-semibold hover:bg-green-600 transition-colors whitespace-nowrap"
                  >
                    <i className="ri-checkbox-circle-line mr-2"></i>
                    Approuver
                  </button>
                  <button
                    onClick={handleBulkReject}
                    className="px-4 py-2 bg-red-500 text-white rounded-lg font-semibold hover:bg-red-600 transition-colors whitespace-nowrap"
                  >
                    <i className="ri-close-circle-line mr-2"></i>
                    Rejeter
                  </button>
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-4 text-left">
                        <input
                          type="checkbox"
                          checked={annonces.length > 0 && selectedAnnonces.length === annonces.length}
                          onChange={handleSelectAll}
                          className="w-5 h-5 rounded border-gray-300 text-amber-500 focus:ring-amber-500 cursor-pointer"
                        />
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Annonce</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Propriétaire</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Contact</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Prix</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Statut</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Date</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {annonces.map((annonce) => (
                      <tr key={annonce.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <input
                            type="checkbox"
                            checked={selectedAnnonces.includes(annonce.id)}
                            onChange={() => handleSelectAnnonce(annonce.id)}
                            className="w-5 h-5 rounded border-gray-300 text-amber-500 focus:ring-amber-500 cursor-pointer"
                          />
                        </td>
                        <td className="px-6 py-4">
                          <div>
                            <p className="font-semibold text-gray-900">{annonce.title}</p>
                            <p className="text-sm text-gray-600">{annonce.location}</p>
                            <span className="inline-block mt-1 px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                              {annonce.type}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-medium text-gray-900">{annonce.owner}</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm text-gray-600">{annonce.email}</p>
                          <p className="text-sm text-gray-600">{annonce.phone}</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-semibold text-gray-900">{formatPriceFCFA(annonce.price)} FCFA</p>
                        </td>
                        <td className="px-6 py-4">
                          {getStatusBadge(annonce.status)}
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm text-gray-600">{annonce.date}</p>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            {annonce.status === 'pending' && (
                              <>
                                <button
                                  onClick={() => handleApprove(annonce.id)}
                                  className="w-8 h-8 bg-green-100 text-green-600 rounded-lg hover:bg-green-200 transition-colors flex items-center justify-center cursor-pointer"
                                  title="Approuver"
                                >
                                  <i className="ri-check-line"></i>
                                </button>
                                <button
                                  onClick={() => handleReject(annonce.id)}
                                  className="w-8 h-8 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors flex items-center justify-center cursor-pointer"
                                  title="Rejeter"
                                >
                                  <i className="ri-close-line"></i>
                                </button>
                              </>
                            )}
                            <button
                              onClick={() => handleDelete(annonce.id)}
                              className="w-8 h-8 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors flex items-center justify-center cursor-pointer"
                              title="Supprimer"
                            >
                              <i className="ri-delete-bin-line"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {!isLoadingListings && annonces.length === 0 && (
                      <tr>
                        <td colSpan={8} className="px-6 py-8 text-center text-gray-500">
                          Aucune annonce trouvée.
                        </td>
                      </tr>
                    )}
                    {isLoadingListings && (
                      <tr>
                        <td colSpan={8} className="px-6 py-8 text-center text-gray-500">
                          Chargement des annonces...
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="relative">
                <i className="ri-search-line absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl"></i>
                <input
                  type="text"
                  placeholder="Rechercher un utilisateur..."
                  className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-amber-500 transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {users.map((user) => (
                <div key={user.id} className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-lg transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-16 h-16 bg-amber-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
                      {user.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      user.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                    }`}>
                      {user.status === 'active' ? 'Actif' : 'Inactif'}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-gray-900 mb-1">{user.name}</h3>
                  <p className="text-sm text-gray-600 mb-4">{user.role}</p>

                  <div className="space-y-2 mb-4">
                    <p className="text-sm text-gray-600 flex items-center gap-2">
                      <i className="ri-mail-line"></i>
                      {user.email}
                    </p>
                    <p className="text-sm text-gray-600 flex items-center gap-2">
                      <i className="ri-phone-line"></i>
                      {user.phone}
                    </p>
                    <p className="text-sm text-gray-600 flex items-center gap-2">
                      <i className="ri-home-4-line"></i>
                      {user.annonces} annonce(s)
                    </p>
                    <p className="text-sm text-gray-600 flex items-center gap-2">
                      <i className="ri-calendar-line"></i>
                      Inscrit le {user.joinDate}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button className="flex-1 px-4 py-2 bg-amber-500 text-white rounded-lg font-semibold hover:bg-amber-600 transition-colors whitespace-nowrap">
                      Voir Profil
                    </button>
                    <button className="w-10 h-10 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors flex items-center justify-center cursor-pointer">
                      <i className="ri-more-2-fill"></i>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
