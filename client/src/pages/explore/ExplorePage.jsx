import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, MapPin, Clapperboard, Users, SlidersHorizontal, Calendar } from 'lucide-react';
import connectionService from '../../services/connectionService';
import Avatar from '../../components/common/Avatar';
import { RoleBadge } from '../../components/common/Badge';
import ConnectionButton from '../../components/connections/ConnectionButton';
import { Spinner } from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import { USER_TYPES, SRI_LANKA_CITIES } from '../../utils/constants';
import { formatDate } from '../../utils/formatters';

export default function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [type, setType] = useState('all'); // all | people | casting
  const [userType, setUserType] = useState('');
  const [location, setLocation] = useState('');
  const [skills, setSkills] = useState('');
  const [experience, setExperience] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['search', { q, type, userType, location, skills, experience }],
    queryFn: () =>
      connectionService.search({ q, type, userType, location, skills, experience }),
  });

  const people = data?.people || [];
  const castings = data?.castings || [];

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (q.trim()) {
      setSearchParams({ q: q.trim() });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900">Explore Cast Hub</h1>
        <p className="text-sm text-slate-500">
          Discover actors, actresses, models, production teams, and open casting calls across Sri Lanka.
        </p>
      </div>

      {/* Search & Filters */}
      <form
        onSubmit={handleSearchSubmit}
        className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-4 shadow-xs"
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by name, username, production company, skill, or casting title..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/15 focus:border-navy-900"
            />
          </div>
          <div className="flex gap-2">
            {['all', 'people', 'casting'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setType(tab)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold capitalize transition ${
                  type === tab
                    ? 'bg-navy-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab === 'all' ? 'All' : tab === 'people' ? 'People' : 'Castings'}
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1 flex items-center gap-1">
              <SlidersHorizontal className="w-3 h-3" /> User Type
            </label>
            <select
              value={userType}
              onChange={(e) => setUserType(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:border-navy-900"
            >
              <option value="">All Roles</option>
              <option value={USER_TYPES.ACTOR_ACTRESS}>Actor / Actress</option>
              <option value={USER_TYPES.MODEL}>Model</option>
              <option value={USER_TYPES.PRODUCTION_TEAM}>Production Team</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Location</label>
            <input
              list="explore-cities"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g., Colombo"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-navy-900"
            />
            <datalist id="explore-cities">
              {SRI_LANKA_CITIES.map((city) => (
                <option key={city} value={city} />
              ))}
            </datalist>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Skills</label>
            <input
              type="text"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              placeholder="e.g., Drama, Runway"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-navy-900"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Experience</label>
            <input
              type="text"
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              placeholder="e.g., Teledrama, Commercial"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-navy-900"
            />
          </div>
        </div>
      </form>

      {isLoading ? (
        <div className="py-16 flex justify-center">
          <Spinner size="lg" />
        </div>
      ) : (
        <div className="space-y-8">
          {/* People Results */}
          {(type === 'all' || type === 'people') && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-navy-900 flex items-center gap-2">
                  <Users className="w-4 h-4 text-amber-600" />
                  People ({people.length})
                </h2>
              </div>

              {people.length === 0 ? (
                <EmptyState
                  icon={Users}
                  title="No matching profiles"
                  description="Try adjusting your search keywords or filters."
                />
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {people.map(({ user, profile }) => (
                    <div
                      key={user._id}
                      className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-4 hover:shadow-sm transition"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start gap-3">
                          <Link to={`/profile/${user._id}`}>
                            <Avatar
                              src={profile?.profilePicture?.url}
                              name={user.fullName}
                              size="md"
                            />
                          </Link>
                          <div className="min-w-0">
                            <Link
                              to={`/profile/${user._id}`}
                              className="block text-sm font-bold text-navy-900 hover:underline truncate"
                            >
                              {user.fullName}
                            </Link>
                            <p className="text-xs text-slate-500 truncate">@{profile?.username}</p>
                            <div className="mt-1">
                              <RoleBadge userType={user.userType} />
                            </div>
                          </div>
                        </div>

                        {profile?.bio && (
                          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                            {profile.bio}
                          </p>
                        )}

                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          {profile?.location && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {profile.location}
                            </span>
                          )}
                          {profile?.companyName && (
                            <span className="font-medium text-navy-800">{profile.companyName}</span>
                          )}
                        </div>

                        {profile?.skills?.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {profile.skills.slice(0, 4).map((skill) => (
                              <span
                                key={skill}
                                className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-medium"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                        <Link
                          to={`/profile/${user._id}`}
                          className="text-xs font-semibold text-navy-900 hover:text-amber-600"
                        >
                          View Profile
                        </Link>
                        <ConnectionButton targetUserId={user._id} compact />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Casting Results */}
          {(type === 'all' || type === 'casting') && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-navy-900 flex items-center gap-2">
                  <Clapperboard className="w-4 h-4 text-amber-600" />
                  Casting Opportunities ({castings.length})
                </h2>
                <Link to="/casting" className="text-xs font-semibold text-amber-600 hover:underline">
                  View all castings
                </Link>
              </div>

              {castings.length === 0 ? (
                <EmptyState
                  icon={Clapperboard}
                  title="No matching casting opportunities"
                  description="Check back soon or try a broader search."
                />
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  {castings.map((item) => (
                    <Link
                      key={item._id}
                      to={`/casting/${item._id}`}
                      className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-navy-900/40 hover:shadow-sm transition space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-bold text-navy-900">{item.title}</h3>
                          <p className="text-xs font-medium text-amber-700">{item.productionName}</p>
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
                          Open
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 line-clamp-2">{item.description}</p>
                      <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500 pt-1">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {item.location}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> Deadline: {formatDate(item.applicationDeadline)}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
