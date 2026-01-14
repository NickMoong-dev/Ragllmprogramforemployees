import { useState } from 'react';
import { Activity, TrendingUp, MessageSquare, FileText, Search, Bookmark, Calendar, BarChart3, Award, Target, Clock, Zap } from 'lucide-react';

export default function MyActivity() {
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'all'>('week');

  // 사용자 활동 통계
  const stats = {
    totalChats: 47,
    totalSearches: 23,
    savedItems: 12,
    formsDownloaded: 8,
    reportsGenerated: 5,
    weeklyGrowth: 24,
  };

  // 최근 활동
  const recentActivities = [
    {
      id: '1',
      type: 'chat',
      title: '노령연금 수급 연령 질문',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      icon: MessageSquare,
      color: '#0088CC'
    },
    {
      id: '2',
      type: 'form',
      title: '휴가 신청서 다운로드',
      timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
      icon: FileText,
      color: '#00C73C'
    },
    {
      id: '3',
      type: 'search',
      title: 'RAG 검색: 장애연금 등급',
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
      icon: Search,
      color: '#9B59B6'
    },
    {
      id: '4',
      type: 'save',
      title: '대화 저장: 유족연금 수급권자',
      timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      icon: Bookmark,
      color: '#F39C12'
    },
    {
      id: '5',
      type: 'report',
      title: '월간 보고서 작성',
      timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      icon: FileText,
      color: '#E74C3C'
    },
  ];

  // 자주 사용하는 기능
  const frequentFeatures = [
    { name: 'Chat GPT', count: 32, percentage: 68, color: '#0088CC' },
    { name: 'RAG 검색', count: 23, percentage: 49, color: '#9B59B6' },
    { name: '서식 찾기', count: 15, percentage: 32, color: '#00C73C' },
    { name: '보고서 작성', count: 12, percentage: 26, color: '#F39C12' },
  ];

  // 주간 활동 차트 데이터
  const weeklyData = [
    { day: '월', count: 8 },
    { day: '화', count: 12 },
    { day: '수', count: 6 },
    { day: '목', count: 15 },
    { day: '금', count: 11 },
    { day: '토', count: 3 },
    { day: '일', count: 2 },
  ];

  const maxCount = Math.max(...weeklyData.map(d => d.count));

  const formatTime = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return '방금 전';
    if (diffMins < 60) return `${diffMins}분 전`;
    if (diffHours < 24) return `${diffHours}시간 전`;
    if (diffDays === 1) return '어제';
    if (diffDays < 7) return `${diffDays}일 전`;
    return date.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="flex-1 overflow-y-auto" style={{ backgroundColor: '#f8f9fa' }}>
      {/* 헤더 */}
      <header className="bg-white border-b border-gray-200 px-8 py-6 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <Activity className="w-6 h-6" style={{ color: 'var(--nps-blue)' }} />
          <div className="flex-1">
            <h1 className="text-xl font-semibold" style={{ color: 'var(--nps-blue)' }}>내 활동</h1>
            <p className="text-gray-600 text-sm mt-1">CHAT NPS 사용 현황과 통계를 확인하세요</p>
          </div>
          <div className="flex gap-2">
            {(['week', 'month', 'all'] as const).map((period) => (
              <button
                key={period}
                onClick={() => setSelectedPeriod(period)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  selectedPeriod === period
                    ? 'text-white'
                    : 'text-gray-600 bg-white hover:bg-gray-50'
                }`}
                style={selectedPeriod === period ? { backgroundColor: 'var(--nps-blue)' } : {}}
              >
                {period === 'week' ? '주간' : period === 'month' ? '월간' : '전체'}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="p-8">
        {/* 통계 카드 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {/* 총 대화 */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'rgba(0, 136, 204, 0.1)' }}>
                <MessageSquare className="w-6 h-6" style={{ color: 'var(--nps-blue)' }} />
              </div>
              <div className="flex items-center gap-1 text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
                <TrendingUp className="w-3 h-3" />
                +{stats.weeklyGrowth}%
              </div>
            </div>
            <div className="text-3xl font-bold mb-1" style={{ color: 'var(--nps-blue)' }}>{stats.totalChats}</div>
            <div className="text-sm text-gray-600">총 대화 수</div>
          </div>

          {/* RAG 검색 */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'rgba(155, 89, 182, 0.1)' }}>
                <Search className="w-6 h-6 text-purple-600" />
              </div>
            </div>
            <div className="text-3xl font-bold text-purple-600 mb-1">{stats.totalSearches}</div>
            <div className="text-sm text-gray-600">RAG 검색 횟수</div>
          </div>

          {/* 저장된 항목 */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'rgba(243, 156, 18, 0.1)' }}>
                <Bookmark className="w-6 h-6 text-orange-600" />
              </div>
            </div>
            <div className="text-3xl font-bold text-orange-600 mb-1">{stats.savedItems}</div>
            <div className="text-sm text-gray-600">디스커버리 저장</div>
          </div>

          {/* 서식 다운로드 */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'rgba(0, 199, 60, 0.1)' }}>
                <FileText className="w-6 h-6 text-green-600" />
              </div>
            </div>
            <div className="text-3xl font-bold text-green-600 mb-1">{stats.formsDownloaded}</div>
            <div className="text-sm text-gray-600">서식 다운로드</div>
          </div>

          {/* 보고서 생성 */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'rgba(231, 76, 60, 0.1)' }}>
                <FileText className="w-6 h-6 text-red-600" />
              </div>
            </div>
            <div className="text-3xl font-bold text-red-600 mb-1">{stats.reportsGenerated}</div>
            <div className="text-sm text-gray-600">AI 보고서 생성</div>
          </div>

          {/* 생산성 점수 */}
          <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl shadow-sm p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-lg flex items-center justify-center bg-white/20">
                <Award className="w-6 h-6 text-white" />
              </div>
              <Zap className="w-6 h-6 text-yellow-300" />
            </div>
            <div className="text-3xl font-bold mb-1">92점</div>
            <div className="text-sm opacity-90">생산성 점수</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 주간 활동 차트 */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-base font-semibold text-gray-900 flex items-center gap-2">
                <BarChart3 className="w-5 h-5" style={{ color: 'var(--nps-blue)' }} />
                주간 활동
              </h3>
              <div className="text-sm text-gray-600">
                총 <span className="font-semibold" style={{ color: 'var(--nps-blue)' }}>57회</span>
              </div>
            </div>
            <div className="flex items-end justify-between gap-4 h-64">
              {weeklyData.map((item, idx) => (
                <div key={idx} className="flex-1 flex flex-col items-center gap-2">
                  <div className="flex-1 w-full flex items-end">
                    <div
                      className="w-full rounded-t-lg transition-all hover:opacity-80 cursor-pointer relative group"
                      style={{
                        height: `${(item.count / maxCount) * 100}%`,
                        backgroundColor: 'var(--nps-blue)',
                        minHeight: item.count > 0 ? '10px' : '0'
                      }}
                    >
                      <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-800 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                        {item.count}회
                      </div>
                    </div>
                  </div>
                  <div className="text-sm font-medium text-gray-600">{item.day}</div>
                </div>
              ))}
            </div>
          </div>

          {/* 자주 사용하는 기능 */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <h3 className="text-base font-semibold text-gray-900 mb-6 flex items-center gap-2">
              <Target className="w-5 h-5" style={{ color: 'var(--nps-blue)' }} />
              자주 사용하는 기능
            </h3>
            <div className="space-y-4">
              {frequentFeatures.map((feature, idx) => (
                <div key={idx}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">{feature.name}</span>
                    <span className="text-sm font-semibold" style={{ color: feature.color }}>
                      {feature.count}회
                    </span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${feature.percentage}%`,
                        backgroundColor: feature.color
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 최근 활동 타임라인 */}
        <div className="mt-6 bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <h3 className="text-base font-semibold text-gray-900 mb-6 flex items-center gap-2">
            <Clock className="w-5 h-5" style={{ color: 'var(--nps-blue)' }} />
            최근 활동 타임라인
          </h3>
          <div className="space-y-4">
            {recentActivities.map((activity, idx) => {
              const Icon = activity.icon;
              return (
                <div key={activity.id} className="flex items-start gap-4">
                  <div className="relative">
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: `${activity.color}20` }}
                    >
                      <Icon className="w-5 h-5" style={{ color: activity.color }} />
                    </div>
                    {idx < recentActivities.length - 1 && (
                      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-0.5 h-8 bg-gray-200" />
                    )}
                  </div>
                  <div className="flex-1 pb-6">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="text-sm font-medium text-gray-900">{activity.title}</h4>
                      <span className="text-xs text-gray-500">{formatTime(activity.timestamp)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className="text-xs px-2 py-0.5 rounded-full"
                        style={{ backgroundColor: `${activity.color}20`, color: activity.color }}
                      >
                        {activity.type === 'chat' ? '대화' :
                         activity.type === 'form' ? '서식' :
                         activity.type === 'search' ? '검색' :
                         activity.type === 'save' ? '저장' : '보고서'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 성취 배지 */}
        <div className="mt-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-100 p-6">
          <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Award className="w-5 h-5" style={{ color: 'var(--nps-blue)' }} />
            획득한 배지
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { emoji: '🚀', title: '초보 탈출', desc: '대화 10회 달성' },
              { emoji: '💪', title: '파워 유저', desc: '대화 50회 달성' },
              { emoji: '📚', title: '지식 탐구자', desc: '검색 20회 달성' },
              { emoji: '⭐', title: '주간 MVP', desc: '이번 주 최다 활동' },
            ].map((badge, idx) => (
              <div key={idx} className="bg-white rounded-lg p-4 text-center border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="text-3xl mb-2">{badge.emoji}</div>
                <div className="text-sm font-semibold text-gray-900 mb-1">{badge.title}</div>
                <div className="text-xs text-gray-600">{badge.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
