import React, { useState, useEffect } from 'react';
import { Trophy, Settings, Zap, Play, Pause, RotateCcw, Award, Users, Calendar, Clock, Target, BarChart3, CheckCircle, AlertCircle } from 'lucide-react';
import { competitionAPI } from '../utils/api';

const CompetitionSetup = () => {
  const [competitions, setCompetitions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedCompetition, setSelectedCompetition] = useState(null);
  const [metrics, setMetrics] = useState({
    activeCompetitions: 0,
    totalParticipants: 0,
    averageScore: 0,
    topPerformers: []
  });

  const [newCompetition, setNewCompetition] = useState({
    name: '',
    description: '',
    startDate: '',
    endDate: '',
    maxParticipants: 100,
    evaluationCriteria: ['accuracy', 'speed', 'efficiency'],
    dataset: '',
    submissionLimit: 10,
    allowTeamParticipation: true
  });

  useEffect(() => {
    loadCompetitions();
    loadMetrics();
  }, []);

  const loadCompetitions = async () => {
    try {
      setLoading(true);
      const response = await competitionAPI.getCompetitions();
      setCompetitions(response.data || []);
    } catch (error) {
      console.error('Failed to load competitions:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadMetrics = async () => {
    try {
      const response = await competitionAPI.getMetrics();
      setMetrics(response.data || metrics);
    } catch (error) {
      console.error('Failed to load metrics:', error);
    }
  };

  const handleCreateCompetition = async () => {
    try {
      await competitionAPI.createCompetition(newCompetition);
      setShowCreateModal(false);
      loadCompetitions();
    } catch (error) {
      console.error('Failed to create competition:', error);
    }
  };

  const handleToggleCompetition = async (competitionId, status) => {
    try {
      await competitionAPI.updateCompetitionStatus(competitionId, status);
      loadCompetitions();
    } catch (error) {
      console.error('Failed to update competition status:', error);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'text-green-400 bg-green-900';
      case 'completed': return 'text-blue-400 bg-blue-900';
      case 'upcoming': return 'text-yellow-400 bg-yellow-900';
      case 'paused': return 'text-gray-400 bg-gray-800';
      default: return 'text-gray-400 bg-gray-800';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Competition Setup</h1>
          <p className="text-gray-400 mt-2">
            Configure OpenAI competition APIs and manage AI model competitions
          </p>
        </div>
        <button
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
          onClick={() => setShowCreateModal(true)}
        >
          <Trophy className="w-4 h-4" />
          Create Competition
        </button>
      </div>

      {/* Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Active Competitions</p>
              <p className="text-2xl font-bold">{metrics.activeCompetitions}</p>
            </div>
            <Trophy className="w-8 h-8 text-yellow-400" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Total Participants</p>
              <p className="text-2xl font-bold">{metrics.totalParticipants}</p>
            </div>
            <Users className="w-8 h-8 text-blue-400" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Average Score</p>
              <p className="text-2xl font-bold">{metrics.averageScore.toFixed(1)}</p>
            </div>
            <Target className="w-8 h-8 text-green-400" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Top Performers</p>
              <p className="text-2xl font-bold">{metrics.topPerformers.length}</p>
            </div>
            <Award className="w-8 h-8 text-purple-400" />
          </div>
        </div>
      </div>

      {/* Competitions Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {competitions.map((competition) => (
          <div key={competition.id} className="card">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-semibold">{competition.name}</h3>
                <p className="text-sm text-gray-400">{competition.description}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-sm ${getStatusColor(competition.status)}`}>
                {competition.status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gray-400" />
                <div>
                  <p className="text-xs text-gray-400">Start Date</p>
                  <p className="text-sm">{formatDate(competition.startDate)}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-gray-400" />
                <div>
                  <p className="text-xs text-gray-400">End Date</p>
                  <p className="text-sm">{formatDate(competition.endDate)}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-gray-400" />
                <div>
                  <p className="text-xs text-gray-400">Participants</p>
                  <p className="text-sm">{competition.participantCount}/{competition.maxParticipants}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-gray-400" />
                <div>
                  <p className="text-xs text-gray-400">Submissions</p>
                  <p className="text-sm">{competition.submissionCount}</p>
                </div>
              </div>
            </div>

            <div className="mb-4">
              <p className="text-sm text-gray-400 mb-2">Evaluation Criteria:</p>
              <div className="flex flex-wrap gap-2">
                {competition.evaluationCriteria.map((criteria) => (
                  <span key={criteria} className="px-2 py-1 bg-gray-700 rounded text-xs">
                    {criteria}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex justify-between items-center">
              <div className="flex gap-2">
                {competition.status === 'active' && (
                  <button
                    className="px-3 py-1 bg-yellow-600 text-white rounded-lg text-sm hover:bg-yellow-700 transition-colors flex items-center gap-1"
                    onClick={() => handleToggleCompetition(competition.id, 'paused')}
                  >
                    <Pause className="w-3 h-3" />
                    Pause
                  </button>
                )}
                {competition.status === 'paused' && (
                  <button
                    className="px-3 py-1 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700 transition-colors flex items-center gap-1"
                    onClick={() => handleToggleCompetition(competition.id, 'active')}
                  >
                    <Play className="w-3 h-3" />
                    Resume
                  </button>
                )}
                <button
                  className="px-3 py-1 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors"
                  onClick={() => setSelectedCompetition(competition)}
                >
                  View Details
                </button>
              </div>
              <div className="flex items-center gap-2">
                {competition.allowTeamParticipation && (
                  <span className="text-xs text-blue-400">Teams Allowed</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Top Performers */}
      {metrics.topPerformers.length > 0 && (
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Top Performers</h2>
          <div className="space-y-3">
            {metrics.topPerformers.map((performer, index) => (
              <div key={performer.id} className="flex items-center gap-4 p-3 bg-gray-800 rounded-lg">
                <div className="flex items-center justify-center w-8 h-8 bg-yellow-600 rounded-full">
                  <span className="font-bold">{index + 1}</span>
                </div>
                <div className="flex-1">
                  <p className="font-medium">{performer.name}</p>
                  <p className="text-sm text-gray-400">{performer.competition}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-green-400">{performer.score.toFixed(2)}</p>
                  <p className="text-xs text-gray-400">Score</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Create Competition Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-900 rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Create Competition</h2>
              <button
                className="text-gray-400 hover:text-white"
                onClick={() => setShowCreateModal(false)}
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Competition Name</label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={newCompetition.name}
                    onChange={(e) => setNewCompetition({...newCompetition, name: e.target.value})}
                    placeholder="Enter competition name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Dataset</label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={newCompetition.dataset}
                    onChange={(e) => setNewCompetition({...newCompetition, dataset: e.target.value})}
                    placeholder="Dataset name or ID"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={newCompetition.description}
                  onChange={(e) => setNewCompetition({...newCompetition, description: e.target.value})}
                  placeholder="Enter competition description"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Start Date</label>
                  <input
                    type="datetime-local"
                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={newCompetition.startDate}
                    onChange={(e) => setNewCompetition({...newCompetition, startDate: e.target.value})}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">End Date</label>
                  <input
                    type="datetime-local"
                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={newCompetition.endDate}
                    onChange={(e) => setNewCompetition({...newCompetition, endDate: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Max Participants</label>
                  <input
                    type="number"
                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={newCompetition.maxParticipants}
                    onChange={(e) => setNewCompetition({...newCompetition, maxParticipants: parseInt(e.target.value)})}
                    min="1"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Submission Limit</label>
                  <input
                    type="number"
                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={newCompetition.submissionLimit}
                    onChange={(e) => setNewCompetition({...newCompetition, submissionLimit: parseInt(e.target.value)})}
                    min="1"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Evaluation Criteria</label>
                <div className="space-y-2">
                  {['accuracy', 'speed', 'efficiency', 'creativity', 'innovation'].map((criteria) => (
                    <label key={criteria} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={newCompetition.evaluationCriteria.includes(criteria)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setNewCompetition({
                              ...newCompetition,
                              evaluationCriteria: [...newCompetition.evaluationCriteria, criteria]
                            });
                          } else {
                            setNewCompetition({
                              ...newCompetition,
                              evaluationCriteria: newCompetition.evaluationCriteria.filter(c => c !== criteria)
                            });
                          }
                        }}
                        className="w-4 h-4 text-blue-500"
                      />
                      <span className="capitalize">{criteria}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="allowTeams"
                  checked={newCompetition.allowTeamParticipation}
                  onChange={(e) => setNewCompetition({...newCompetition, allowTeamParticipation: e.target.checked})}
                  className="w-4 h-4 text-blue-500"
                />
                <label htmlFor="allowTeams" className="text-sm font-medium">
                  Allow Team Participation
                </label>
              </div>

              <div className="flex gap-4">
                <button
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  onClick={handleCreateCompetition}
                >
                  Create Competition
                </button>
                <button
                  className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
                  onClick={() => setShowCreateModal(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Competition Details Modal */}
      {selectedCompetition && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-900 rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">{selectedCompetition.name}</h2>
              <button
                className="text-gray-400 hover:text-white"
                onClick={() => setSelectedCompetition(null)}
              >
                ✕
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <p className="text-gray-300">{selectedCompetition.description}</p>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="card">
                  <h3 className="font-semibold mb-2">Timeline</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Start:</span>
                      <span>{formatDate(selectedCompetition.startDate)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">End:</span>
                      <span>{formatDate(selectedCompetition.endDate)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Duration:</span>
                      <span>{Math.ceil((new Date(selectedCompetition.endDate) - new Date(selectedCompetition.startDate)) / (1000 * 60 * 60 * 24))} days</span>
                    </div>
                  </div>
                </div>

                <div className="card">
                  <h3 className="font-semibold mb-2">Participation</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Participants:</span>
                      <span>{selectedCompetition.participantCount}/{selectedCompetition.maxParticipants}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Submissions:</span>
                      <span>{selectedCompetition.submissionCount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Teams:</span>
                      <span>{selectedCompetition.teamCount || 0}</span>
                    </div>
                  </div>
                </div>

                <div className="card">
                  <h3 className="font-semibold mb-2">Rules</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Submissions:</span>
                      <span>{selectedCompetition.submissionLimit} max</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Teams:</span>
                      <span>{selectedCompetition.allowTeamParticipation ? 'Allowed' : 'Not allowed'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Status:</span>
                      <span className={getStatusColor(selectedCompetition.status).split(' ')[0]}>
                        {selectedCompetition.status}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card">
                <h3 className="font-semibold mb-2">Leaderboard</h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-700">
                        <th className="text-left py-2 px-4">Rank</th>
                        <th className="text-left py-2 px-4">Participant</th>
                        <th className="text-left py-2 px-4">Score</th>
                        <th className="text-left py-2 px-4">Submissions</th>
                        <th className="text-left py-2 px-4">Last Updated</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedCompetition.leaderboard?.map((entry) => (
                        <tr key={entry.id} className="border-b border-gray-700 hover:bg-gray-800">
                          <td className="py-2 px-4">
                            <div className="flex items-center gap-2">
                              <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                                entry.rank === 1 ? 'bg-yellow-600' :
                                entry.rank === 2 ? 'bg-gray-600' :
                                entry.rank === 3 ? 'bg-orange-600' : 'bg-gray-700'
                              }`}>
                                <span className="text-xs font-bold">{entry.rank}</span>
                              </div>
                            </div>
                          </td>
                          <td className="py-2 px-4">{entry.participantName}</td>
                          <td className="py-2 px-4 font-bold text-green-400">{entry.score.toFixed(2)}</td>
                          <td className="py-2 px-4">{entry.submissionCount}</td>
                          <td className="py-2 px-4 text-sm text-gray-400">
                            {formatDate(entry.lastUpdated)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  onClick={() => setSelectedCompetition(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompetitionSetup;