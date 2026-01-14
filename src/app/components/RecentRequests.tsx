import { useState } from 'react';
import { TrendingUp, Users, Clock, MessageSquare, Filter, Calendar, BarChart, Download } from 'lucide-react';

export default function RecentRequests() {
  const [timeFilter, setTimeFilter] = useState<'day' | 'week' | 'month'>('week');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const topQueries = [
    { query: '노령연금 수급 조건', count: 342, trend: '+12%', category: '연금급여' },
    { query: '조기노령연금 감액률', count: 289, trend: '+8%', category: '연금급여' },
    { query: '가입기간 확인', count: 256, trend: '+15%', category: '가입관리' },
    { query: '국민연금법 제61조', count: 234, trend: '+5%', category: '법령' },
    { query: '유족연금 수급권자', count: 198, trend: '+22%', category: '연금급여' },
    { query: '사업장가입자 자격', count: 187, trend: '-3%', category: '가입관리' },
    { query: '기금운용 실적', count: 165, trend: '+18%', category: '기금운용' },
    { query: '연금 예상액 계산', count: 156, trend: '+9%', category: '연금급여' },
  ];

  const requestsByTime = [
    { hour: '09:00', count: 45 },
    { hour: '10:00', count: 78 },
    { hour: '11:00', count: 92 },
    { hour: '12:00', count: 38 },
    { hour: '13:00', count: 52 },
    { hour: '14:00', count: 88 },
    { hour: '15:00', count: 95 },
    { hour: '16:00', count: 82 },
    { hour: '17:00', count: 68 },
  ];

  const categoryStats = [
    { name: '연금급여', count: 1245, percentage: 42 },
    { name: '가입관리', count: 856, percentage: 29 },
    { name: '법령', count: 523, percentage: 18 },
    { name: '기금운용', count: 324, percentage: 11 },
  ];

  const recentUsers = [
    { name: '김철수', department: '급여운영팀', queries: 24, lastActive: '5분 전' },
    { name: '이영희', department: '가입관리팀', queries: 18, lastActive: '12분 전' },
    { name: '박민수', department: '법무팀', queries: 15, lastActive: '23분 전' },
    { name: '정수진', department: '기금운용팀', queries: 12, lastActive: '35분 전' },
    { name: '강동원', department: '고객지원팀', queries: 11, lastActive: '41분 전' },
  ];

  return (
    <div className="flex-1 overflow-y-auto" style={{ backgroundColor: '#f8f9fa' }}>
      {/* 헤더 */}
      <header className="bg-white border-b border-gray-200 px-8 py-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <TrendingUp className="w-6 h-6" style={{ color: 'var(--nps-blue)' }} />
            <div>
              <h1 className="text-xl font-semibold" style={{ color: 'var(--nps-blue)' }}>최근 요청 분석</h1>
              <p className="text-gray-600 text-sm mt-1">사용자 요청 패턴을 분석하고 맞춤 기능을 제공합니다</p>
            </div>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 text-white rounded-lg hover:opacity-90 transition-all font-semibold" style={{ backgroundColor: 'var(--nps-light-green)' }}>
            <Download className="w-4 h-4" />
            리포트 다운로드
          </button>
        </div>
      </header>

      <div className="p-8">
        {/* 필터 */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-8">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-700 font-medium">필터:</span>
            </div>
            <div className="flex gap-2">
              {['day', 'week', 'month'].map((filter) => (
                <button
                  key={filter}
                  onClick={() => setTimeFilter(filter as any)}
                  className={`px-4 py-1.5 rounded-lg text-sm transition-all font-medium ${
                    timeFilter === filter
                      ? 'text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                  style={timeFilter === filter ? { backgroundColor: 'var(--nps-blue)' } : {}}
                >
                  {filter === 'day' ? '오늘' : filter === 'week' ? '이번 주' : '이번 달'}
                </button>
              ))}
            </div>
            <div className="flex gap-2 ml-4">
              <button
                onClick={() => setCategoryFilter('all')}
                className={`px-4 py-1.5 rounded-lg text-sm transition-all font-medium ${
                  categoryFilter === 'all'
                    ? 'text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                style={categoryFilter === 'all' ? { backgroundColor: 'var(--nps-blue)' } : {}}
              >
                전체
              </button>
              {categoryStats.map((cat) => (
                <button
                  key={cat.name}
                  onClick={() => setCategoryFilter(cat.name)}
                  className={`px-4 py-1.5 rounded-lg text-sm transition-all font-medium ${
                    categoryFilter === cat.name
                      ? 'text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                  style={categoryFilter === cat.name ? { backgroundColor: 'var(--nps-blue)' } : {}}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-8">
          {/* 왼쪽: 인기 질문 */}
          <div className="col-span-2">
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 mb-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-base font-semibold" style={{ color: 'var(--nps-blue)' }}>인기 질문 TOP 8</h2>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <TrendingUp className="w-4 h-4" />
                  <span>전주 대비 증가율</span>
                </div>
              </div>

              <div className="space-y-4">
                {topQueries.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-lg transition-colors"
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <div className="text-xl text-gray-400 font-semibold min-w-[2rem]">
                        #{index + 1}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-sm font-medium text-gray-900">{item.query}</h3>
                          <span className="text-xs px-2 py-1 rounded font-medium" style={{ backgroundColor: 'rgba(0, 24, 111, 0.1)', color: 'var(--nps-blue)' }}>
                            {item.category}
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="h-2 rounded-full"
                            style={{ width: `${(item.count / 342) * 100}%`, backgroundColor: 'var(--nps-blue)' }}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="text-right ml-6">
                      <div className="text-base font-semibold text-gray-900 mb-1">{item.count}회</div>
                      <div className={`text-sm font-medium ${
                        item.trend.startsWith('+') ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {item.trend}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 시간대별 요청 */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
              <div className="flex items-center gap-2 mb-6">
                <Clock className="w-5 h-5" style={{ color: 'var(--nps-blue)' }} />
                <h2 className="text-base font-semibold" style={{ color: 'var(--nps-blue)' }}>시간대별 요청 분포</h2>
              </div>
              <div className="flex items-end justify-between gap-2 h-48">
                {requestsByTime.map((item, index) => (
                  <div key={index} className="flex-1 flex flex-col items-center">
                    <div
                      className="w-full rounded-t hover:opacity-80 transition-all cursor-pointer relative group"
                      style={{ height: `${(item.count / 95) * 100}%`, backgroundColor: 'var(--nps-blue)' }}
                    >
                      <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-900 text-white text-xs px-2 py-1 rounded font-semibold">
                        {item.count}
                      </div>
                    </div>
                    <div className="text-xs text-gray-600 mt-2 font-medium">{item.hour}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 오른쪽: 통계 및 사용자 */}
          <div className="col-span-1">
            {/* 카테고리별 통계 */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 mb-6">
              <div className="flex items-center gap-2 mb-6">
                <BarChart className="w-5 h-5" style={{ color: 'var(--nps-blue)' }} />
                <h2 className="text-sm font-semibold" style={{ color: 'var(--nps-blue)' }}>카테고리별 분포</h2>
              </div>
              <div className="space-y-4">
                {categoryStats.map((category, index) => (
                  <div key={index}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-700 font-medium">{category.name}</span>
                      <span className="text-sm text-gray-900 font-semibold">{category.count}회</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="h-2 rounded-full"
                        style={{ width: `${category.percentage}%`, backgroundColor: 'var(--nps-blue)' }}
                      />
                    </div>
                    <div className="text-xs text-gray-500 mt-1 text-right font-medium">
                      {category.percentage}%
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 활성 사용자 */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
              <div className="flex items-center gap-2 mb-6">
                <Users className="w-5 h-5" style={{ color: 'var(--nps-blue)' }} />
                <h2 className="text-sm font-semibold" style={{ color: 'var(--nps-blue)' }}>활성 사용자</h2>
              </div>
              <div className="space-y-3">
                {recentUsers.map((user, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors"
                  >
                    <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 font-semibold" style={{ backgroundColor: 'rgba(0, 24, 111, 0.1)', color: 'var(--nps-blue)' }}>
                      <span className="text-sm">{user.name[0]}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-900">{user.name}</div>
                      <div className="text-xs text-gray-500">{user.department}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold" style={{ color: 'var(--nps-blue)' }}>{user.queries}회</div>
                      <div className="text-xs text-gray-500">{user.lastActive}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}