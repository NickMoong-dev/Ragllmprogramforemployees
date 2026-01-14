import { MessageSquare, FileText, Search, TrendingUp, Users, Clock, Sparkles, BookOpen, Share2, Star, ThumbsUp, User, ArrowRight } from 'lucide-react';

type PageType = 'dashboard' | 'chat' | 'report' | 'search' | 'recent';

interface DashboardProps {
  onNavigate: (page: PageType) => void;
}

export default function Dashboard({ onNavigate }: DashboardProps) {
  const quickActions = [
    { 
      icon: MessageSquare, 
      label: 'AI 챗봇 상담', 
      description: 'AI 기반 문서 질의응답',
      color: 'var(--nps-blue)',
      page: 'chat' as PageType
    },
    { 
      icon: FileText, 
      label: '보고서 작성', 
      description: 'AI 자동 보고서 생성',
      color: 'var(--nps-light-green)',
      page: 'report' as PageType
    },
    { 
      icon: Search, 
      label: '검색 & 법률', 
      description: '통합 검색 및 법률 자문',
      color: 'var(--nps-orange)',
      page: 'search' as PageType
    },
  ];

  // 나의 최근 질문
  const myRecentQuestions = [
    { 
      question: '노령연금 수급 개시 연령은?',
      answer: '출생연도별로 60세~65세 차등 적용됩니다.',
      time: '2시간 전',
      satisfaction: 'good'
    },
    { 
      question: '조기노령연금 감액율 계산 방법',
      answer: '조기 수령 연도당 6%씩 감액되며 최대 30% 감액...',
      time: '1일 전',
      satisfaction: 'good'
    },
    { 
      question: '유족연금 수급권자 범위는?',
      answer: '배우자, 자녀, 부모, 손자녀, 조부모 순으로...',
      time: '2일 전',
      satisfaction: 'good'
    },
  ];

  // 오늘의 추천 질문
  const recommendedQuestions = [
    '2026년 기준 연금액 산정 방식은?',
    '사업장가입자 자격 상실 시 처리 절차는?',
    '반환일시금 청구 요건과 절차는?',
    '국민연금 예상 연금액 계산 방법은?',
  ];

  // 팀 인기 질문 (협업)
  const teamPopularQuestions = [
    { question: '국민연금법 제61조 해석', count: 47, department: '급여팀' },
    { question: '조기노령연금 신청 절차', count: 38, department: '상담팀' },
    { question: '장애연금 등급 판정 기준', count: 32, department: '심사팀' },
    { question: '유족연금 수급권 순위', count: 28, department: '급여팀' },
    { question: '기금운용 수익률 보고', count: 24, department: '기금팀' },
  ];

  // 부서별 활동 (협업)
  const departmentActivities = [
    { department: '급여팀', user: '김철수', action: '노령연금 수급조건 검색', time: '5분 전' },
    { department: '상담팀', user: '이영희', action: '연금액 계산 문의', time: '12분 전' },
    { department: '심사팀', user: '박민수', action: '장애연금 법령 검색', time: '18분 전' },
    { department: '기금팀', user: '정수진', action: '기금운용 보고서 작성', time: '25분 전' },
  ];

  // 공유된 문서 (협업)
  const sharedDocuments = [
    { name: '2026년 연금급여 업무 가이드', sharedBy: '급여팀', views: 156, date: '2026-01-10' },
    { name: '법령 개정 사항 정리', sharedBy: '법무팀', views: 142, date: '2026-01-09' },
    { name: '민원 응대 매뉴얼', sharedBy: '상담팀', views: 128, date: '2026-01-08' },
  ];

  return (
    <div className="flex-1 overflow-y-auto" style={{ backgroundColor: '#f8f9fa' }}>
      {/* 헤더 */}
      <header className="bg-white border-b border-gray-200 px-8 py-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold mb-1" style={{ color: 'var(--nps-blue)' }}>안녕하세요, 홍길동님 👋</h1>
            <p className="text-sm text-gray-600">오늘도 효율적인 업무를 위해 AI가 도와드리겠습니다</p>
          </div>
          <div className="text-sm text-gray-500">
            {new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}
          </div>
        </div>
      </header>

      <div className="p-8">
        {/* 빠른 실행 - 크게 강조 */}
        <div className="mb-8">
          <h2 className="text-base font-semibold mb-4 flex items-center gap-2" style={{ color: 'var(--nps-blue)' }}>
            <Sparkles className="w-5 h-5" />
            빠른 실행
          </h2>
          <div className="grid grid-cols-3 gap-6">
            {quickActions.map((action, index) => {
              const Icon = action.icon;
              return (
                <button
                  key={index}
                  onClick={() => onNavigate(action.page)}
                  className="bg-white p-8 rounded-xl border border-gray-100 shadow-sm hover:shadow-lg transition-all text-left group"
                >
                  <div className="w-16 h-16 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform" style={{ backgroundColor: action.color }}>
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-base font-semibold mb-2" style={{ color: 'var(--nps-blue)' }}>{action.label}</h3>
                  <p className="text-sm text-gray-600">{action.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* 개인 영역 */}
        <div className="grid grid-cols-2 gap-6 mb-8">
          {/* 나의 최근 질문 */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold flex items-center gap-2" style={{ color: 'var(--nps-blue)' }}>
                <User className="w-5 h-5" />
                나의 최근 질문
              </h2>
              <button 
                onClick={() => onNavigate('recent')}
                className="text-sm hover:underline flex items-center gap-1"
                style={{ color: 'var(--nps-blue)' }}
              >
                전체 보기
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            <div className="space-y-3">
              {myRecentQuestions.map((item, index) => (
                <div key={index} className="p-4 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer border border-gray-100">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-sm font-semibold text-gray-900 flex-1">{item.question}</h3>
                    <ThumbsUp className="w-4 h-4 flex-shrink-0 ml-2" style={{ color: 'var(--nps-light-green)' }} />
                  </div>
                  <p className="text-xs text-gray-600 mb-2 line-clamp-1">{item.answer}</p>
                  <div className="text-xs text-gray-500">{item.time}</div>
                </div>
              ))}
            </div>
          </div>

          {/* 오늘의 추천 질문 */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5" style={{ color: 'var(--nps-orange)' }} />
              <h2 className="text-base font-semibold" style={{ color: 'var(--nps-blue)' }}>오늘의 추천 질문</h2>
            </div>
            <p className="text-xs text-gray-600 mb-4">AI가 업무에 도움될 질문을 추천합니다</p>
            <div className="space-y-2">
              {recommendedQuestions.map((question, index) => (
                <button
                  key={index}
                  onClick={() => onNavigate('chat')}
                  className="w-full text-left px-4 py-3 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-all text-sm text-gray-700 hover:text-blue-900"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 팀 협업 영역 */}
        <div className="mb-6">
          <h2 className="text-base font-semibold mb-4 flex items-center gap-2" style={{ color: 'var(--nps-blue)' }}>
            <Users className="w-5 h-5" />
            팀 협업 & 공유
          </h2>
        </div>

        <div className="grid grid-cols-3 gap-6 mb-8">
          {/* 팀 인기 질문 */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-5 h-5" style={{ color: 'var(--nps-light-green)' }} />
              <h3 className="text-sm font-semibold" style={{ color: 'var(--nps-blue)' }}>팀 인기 질문</h3>
            </div>
            <div className="space-y-3">
              {teamPopularQuestions.map((item, index) => (
                <div key={index} className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold" style={{ backgroundColor: 'rgba(0, 24, 111, 0.1)', color: 'var(--nps-blue)' }}>
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900 font-medium mb-1 line-clamp-1">{item.question}</p>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <span className="px-2 py-0.5 rounded-full" style={{ backgroundColor: 'rgba(255, 89, 0, 0.1)', color: 'var(--nps-orange)' }}>{item.department}</span>
                      <span>·</span>
                      <span>{item.count}회 조회</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 부서별 실시간 활동 */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="w-5 h-5" style={{ color: 'var(--nps-orange)' }} />
              <h3 className="text-sm font-semibold" style={{ color: 'var(--nps-blue)' }}>실시간 활동</h3>
            </div>
            <div className="space-y-3">
              {departmentActivities.map((item, index) => (
                <div key={index} className="p-3 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ backgroundColor: 'rgba(0, 24, 111, 0.1)', color: 'var(--nps-blue)' }}>
                      {item.department}
                    </span>
                    <span className="text-xs text-gray-600">{item.user}</span>
                  </div>
                  <p className="text-sm text-gray-800 mb-1">{item.action}</p>
                  <div className="text-xs text-gray-500">{item.time}</div>
                </div>
              ))}
            </div>
          </div>

          {/* 공유된 문서 */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-center gap-2 mb-4">
              <Share2 className="w-5 h-5" style={{ color: 'var(--nps-blue)' }} />
              <h3 className="text-sm font-semibold" style={{ color: 'var(--nps-blue)' }}>공유 문서</h3>
            </div>
            <div className="space-y-3">
              {sharedDocuments.map((doc, index) => (
                <div key={index} className="p-3 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer">
                  <div className="flex items-start gap-2 mb-2">
                    <BookOpen className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: 'var(--nps-blue)' }} />
                    <h4 className="text-sm font-medium text-gray-900 flex-1 line-clamp-1">{doc.name}</h4>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span>{doc.sharedBy}</span>
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      <Star className="w-3 h-3" />
                      {doc.views}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}