import { useState, useMemo } from 'react';
import { Search, FileText, Upload, Trash2, Filter, Calendar, Tag, Scale, Send, AlertCircle, CheckCircle, BookOpen, ExternalLink, Shield, Lock, ChevronRight, FileCheck, Clock, User, Building2, Sparkles, Download, SortDesc, Eye } from 'lucide-react';

interface Document {
  id: string;
  name: string;
  type: string;
  uploadDate: string;
  size: string;
  content?: string;
  pageCount?: number;
  department?: string;
  accessLevel?: 'all' | 'hr' | 'legal' | 'finance' | 'management';
  version?: string;
}

interface SearchAndLegalProps {
  documents: Document[];
  onUpload: (file: File, content?: string, pageCount?: number) => void;
  onDelete: (id: string) => void;
}

interface SearchResult {
  documentName: string;
  documentId: string;
  page: number;
  section?: string;
  content: string;
  relevance: number;
  date: string;
  version?: string;
  accessLevel?: string;
  canAccess: boolean;
}

interface LegalReference {
  name: string;
  article: string;
  content: string;
  relevance: number;
  clickable: boolean;
}

export default function SearchAndLegal() {
  const [activeTab, setActiveTab] = useState<'rag' | 'library'>('rag');
  const [userDepartment] = useState<string>('급여팀'); // 실제로는 인증 정보에서 가져옴
  const [userRole] = useState<'staff' | 'manager' | 'admin'>('staff');
  
  // 내부 문서 관리
  const [documents, setDocuments] = useState<Document[]>([
    { 
      id: '1', 
      name: '국민연금법 전문', 
      type: 'PDF', 
      uploadDate: '2026-01-05', 
      size: '2.5 MB', 
      pageCount: 120,
      department: '법무팀',
      accessLevel: 'all',
      version: 'v2.3'
    },
    { 
      id: '2', 
      name: '연금급여 업무처리 규정', 
      type: 'PDF', 
      uploadDate: '2026-01-04', 
      size: '1.8 MB', 
      pageCount: 85,
      department: '급여팀',
      accessLevel: 'all',
      version: 'v1.5'
    },
    { 
      id: '3', 
      name: '기금운용 지침서', 
      type: 'TXT', 
      uploadDate: '2026-01-03', 
      size: '0.5 MB',
      department: '재무팀',
      accessLevel: 'finance',
      version: 'v3.1'
    },
  ]);

  // RAG 검색 상태
  const [ragQuery, setRagQuery] = useState('');
  const [ragResults, setRagResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedResult, setSelectedResult] = useState<SearchResult | null>(null);

  // 문서 라이브러리 상태
  const [sortBy, setSortBy] = useState<'date' | 'name' | 'type'>('date');
  const [filterType, setFilterType] = useState<'all' | 'pdf' | 'txt' | 'hwp'>('all');
  const [filterAccess, setFilterAccess] = useState<'all' | 'accessible' | 'restricted'>('all');

  const accessLevels = {
    'all': { label: '전체 공개', color: '#00C73C', departments: ['전체'] },
    'hr': { label: 'HR 전용', color: '#9B59B6', departments: ['인사팀'] },
    'legal': { label: '법무 전용', color: '#E74C3C', departments: ['법무팀'] },
    'finance': { label: '재무 전용', color: '#F39C12', departments: ['기금팀'] },
    'management': { label: '관리직 전용', color: '#0088CC', departments: ['관리직'] }
  };

  const quickQuestions = [
    { q: '노령연금 수급개시 연령은?', dept: 'all' },
    { q: '조기노령연금 감액율 계산 방법', dept: 'all' },
    { q: '장애연금 등급 판정 기준', dept: 'all' },
    { q: '유족연금 수급권자 범위', dept: 'all' },
  ];

  const handleRagSearch = () => {
    if (!ragQuery.trim()) return;

    setIsSearching(true);

    setTimeout(() => {
      const mockResults = [
        {
          id: '1',
          question: ragQuery,
          answer: `**노령연금 수급개시 연령** (출처 기반 답변)\n\n노령연금은 **가입기간 10년 이상**이며, **출생연도별로 정해진 수급개시 연령**에 도달한 때부터 수급할 수 있습니다.\n\n**출생연도별 수급개시 연령:**\n• 1953년생 이전: **60세**\n• 1957년생: **61세**\n• 1961년생: **62세**\n• 1965년생: **63세**\n• 1969년생 이후: **65세**\n\n**조기노령연금:**\n수급개시연령에서 5년을 뺀 연령부터 신청 가능하며, 조기 수령 시 **연 6%씩 감액**됩니다 (최대 30%).`,
          sources: [
            {
              documentName: '국민연금법 전문',
              documentId: '1',
              section: '제61조(수급권자)',
              page: 61,
              content: '노령연금은 가입기간이 10년 이상인 가입자 또는 가입자였던 자에게 60세(출생연도에 따라 61세에서 65세)가 된 때부터 그가 생존하는 동안 지급한다.',
              relevance: 98,
              date: '2026-01-05',
              version: 'v2.3 (2025.12.30)',
              accessLevel: 'all',
              canAccess: true
            },
            {
              documentName: '연금급여 업무처리 규정',
              documentId: '2',
              section: '별표1',
              page: 23,
              content: '노령연금 수급개시연령은 출생연도별로 다음과 같이 적용한다. 1953년생 이전: 60세, 1957년생: 61세, 1961년생: 62세, 1965년생: 63세, 1969년생 이후: 65세',
              relevance: 95,
              date: '2026-01-04',
              version: 'v1.8 (2025.11.15)',
              accessLevel: 'all',
              canAccess: true
            },
            {
              documentName: '국민연금법 전문',
              documentId: '1',
              section: '제62조(조기노령연금)',
              page: 62,
              content: '조기노령연금은 가입기간이 10년 이상이고 연령이 수급개시연령에서 5년을 뺀 연령 이상인 자에게 지급할 수 있다. 조기 수령 연도당 연금액의 6%씩 감액한다.',
              relevance: 92,
              date: '2026-01-05',
              version: 'v2.3 (2025.12.30)',
              accessLevel: 'all',
              canAccess: true
            },
            {
              documentName: '연금급여 심사 내부 지침',
              documentId: '5',
              section: '3장 2절',
              page: 45,
              content: '특수 상황에서의 수급권 인정 기준 및 예외 사항...',
              relevance: 78,
              date: '2025-12-20',
              version: 'v3.1 (2025.12.01)',
              accessLevel: 'legal',
              canAccess: false
            }
          ],
          confidence: 96,
          timestamp: new Date().toLocaleString('ko-KR')
        }
      ];

      setRagResults(mockResults);
      setIsSearching(false);
    }, 1200);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const pageCount = file.type === 'application/pdf' ? Math.floor(Math.random() * 100) + 10 : undefined;
      setDocuments(prev => [...prev, {
        id: Date.now().toString(),
        name: file.name,
        type: file.type.split('/')[1].toUpperCase(),
        uploadDate: new Date().toISOString().split('T')[0],
        size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
        content,
        pageCount,
        department: userDepartment,
        accessLevel: 'all',
        version: 'v1.0'
      }]);
    };
    reader.readAsText(file);
  };

  const handleDeleteDocument = (id: string) => {
    setDocuments(prev => prev.filter(doc => doc.id !== id));
  };

  const canAccessDocument = (accessLevel?: string) => {
    if (!accessLevel || accessLevel === 'all') return true;
    if (userRole === 'admin') return true;
    
    const allowedDepts = accessLevels[accessLevel as keyof typeof accessLevels]?.departments || [];
    return allowedDepts.includes(userDepartment) || allowedDepts.includes('전체');
  };

  const filteredDocuments = useMemo(() => {
    return documents
      .filter(doc => {
        const typeMatch = filterType === 'all' || doc.type.toLowerCase() === filterType;
        const accessMatch =
          filterAccess === 'all' ||
          (filterAccess === 'accessible' && canAccessDocument(doc.accessLevel)) ||
          (filterAccess === 'restricted' && !canAccessDocument(doc.accessLevel));
        return typeMatch && accessMatch;
      })
      .sort((a, b) => {
        if (sortBy === 'date') return new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime();
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        return a.type.localeCompare(b.type);
      });
  }, [documents, filterType, filterAccess, sortBy]);

  const handleSourceClick = (source: SearchResult) => {
    if (source.canAccess) {
      setSelectedResult(source);
    }
  };

  return (
    <div className="flex-1 flex overflow-hidden" style={{ backgroundColor: '#f8f9fa' }}>
      {/* 메인 영역 */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* 헤더 */}
        <header className="bg-white border-b border-gray-200 px-8 py-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <Sparkles className="w-6 h-6" style={{ color: 'var(--nps-blue)' }} />
            <div className="flex-1">
              <h1 className="text-xl font-semibold" style={{ color: 'var(--nps-blue)' }}>RAG 기반 내부 지식 검색</h1>
              <p className="text-gray-600 text-sm mt-1">출처가 명확한 내부 문서 기반 질의응답</p>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <User className="w-4 h-4 text-gray-500" />
              <span className="text-gray-700 font-medium">{userDepartment}</span>
              <span className="px-2 py-1 rounded-full text-xs bg-blue-100" style={{ color: 'var(--nps-blue)' }}>
                {userRole === 'admin' ? '관리자' : userRole === 'manager' ? '매니저' : '직원'}
              </span>
            </div>
          </div>

          {/* 탭 전환 */}
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('rag')}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                activeTab === 'rag' 
                  ? 'bg-blue-100 text-white shadow-sm' 
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
              style={activeTab === 'rag' ? { backgroundColor: 'var(--nps-blue)' } : {}}
            >
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                <span>RAG 검색 & 질의응답</span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab('library')}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                activeTab === 'library' 
                  ? 'bg-blue-100 text-white shadow-sm' 
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
              style={activeTab === 'library' ? { backgroundColor: 'var(--nps-blue)' } : {}}
            >
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4" />
                <span>문서 라이브러리</span>
              </div>
            </button>
          </div>
        </header>

        {/* 콘텐츠 영역 */}
        <div className="flex-1 overflow-y-auto">
          {activeTab === 'rag' ? (
            // RAG 검색 탭
            <div className="p-8">
              {/* 검색 입력 */}
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 mb-6">
                <div className="flex gap-3 mb-4">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      value={ragQuery}
                      onChange={(e) => setRagQuery(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleRagSearch()}
                      placeholder="내부 문서에서 검색할 질문을 입력하세요..."
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 transition-all text-sm"
                      style={{ '--tw-ring-color': 'var(--nps-blue)' } as any}
                    />
                  </div>
                  <button
                    onClick={handleRagSearch}
                    disabled={!ragQuery.trim() || isSearching}
                    className="px-6 py-3 text-white rounded-lg hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-semibold flex items-center gap-2"
                    style={{ backgroundColor: 'var(--nps-blue)' }}
                  >
                    <Search className="w-5 h-5" />
                    <span>검색</span>
                  </button>
                </div>

                {/* 빠른 질문 */}
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs text-gray-500">빠른 질문:</span>
                  {quickQuestions.map((q, idx) => (
                    <button
                      key={idx}
                      onClick={() => setRagQuery(q.q)}
                      className="text-xs px-3 py-1.5 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors text-gray-700"
                    >
                      {q.q}
                    </button>
                  ))}
                </div>
              </div>

              {/* 검색 결과 */}
              {isSearching ? (
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
                  <div className="animate-spin w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full mx-auto mb-4"></div>
                  <p className="text-gray-600">문서를 검색하고 있습니다...</p>
                </div>
              ) : ragResults.length > 0 ? (
                <div className="space-y-6">
                  {ragResults.map((result) => (
                    <div key={result.id} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                      {/* 질문 */}
                      <div className="bg-gradient-to-r from-blue-50 to-white px-6 py-4 border-b border-gray-100">
                        <div className="flex items-center gap-2 mb-2">
                          <User className="w-4 h-4" style={{ color: 'var(--nps-blue)' }} />
                          <span className="text-xs font-semibold" style={{ color: 'var(--nps-blue)' }}>질문</span>
                        </div>
                        <p className="text-gray-800 font-medium">{result.question}</p>
                      </div>

                      {/* 답변 */}
                      <div className="px-6 py-5 border-b border-gray-100">
                        <div className="flex items-center gap-2 mb-3">
                          <Sparkles className="w-4 h-4 text-green-600" />
                          <span className="text-xs font-semibold text-gray-700">AI 답변</span>
                          <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-medium">
                            신뢰도 {result.confidence}%
                          </span>
                        </div>
                        <div className="prose prose-sm max-w-none">
                          <div className="text-sm text-gray-800 leading-relaxed whitespace-pre-line">
                            {result.answer}
                          </div>
                        </div>
                      </div>

                      {/* 출처 & 근거 강조 */}
                      <div className="px-6 py-5" style={{ backgroundColor: '#FFFBF0' }}>
                        <div className="flex items-center gap-2 mb-4">
                          <BookOpen className="w-4 h-4" style={{ color: 'var(--nps-orange)' }} />
                          <span className="text-sm font-semibold" style={{ color: 'var(--nps-orange)' }}>
                            참조 출처 ({result.sources.length}건)
                          </span>
                        </div>

                        <div className="space-y-3">
                          {result.sources.map((source: SearchResult, idx: number) => (
                            <div
                              key={idx}
                              className={`border-l-4 pl-4 py-3 rounded-r-lg transition-all ${
                                source.canAccess 
                                  ? 'bg-white hover:shadow-md cursor-pointer' 
                                  : 'bg-gray-50 opacity-75'
                              }`}
                              style={{ 
                                borderColor: source.canAccess ? 'var(--nps-blue)' : '#CBD5E0'
                              }}
                              onClick={() => handleSourceClick(source)}
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex-1">
                                  {/* 문서명 & 섹션 */}
                                  <div className="flex items-center gap-2 mb-2">
                                    <FileText className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--nps-blue)' }} />
                                    <span className="font-semibold text-sm text-gray-900">
                                      {source.documentName}
                                    </span>
                                    {source.section && (
                                      <>
                                        <ChevronRight className="w-3 h-3 text-gray-400" />
                                        <span className="text-xs font-medium px-2 py-0.5 rounded" style={{ backgroundColor: 'var(--nps-blue)', color: 'white' }}>
                                          {source.section}
                                        </span>
                                      </>
                                    )}
                                    {!source.canAccess && (
                                      <Lock className="w-3 h-3 text-red-500" />
                                    )}
                                  </div>

                                  {/* 내용 */}
                                  <p className="text-sm text-gray-700 leading-relaxed mb-2">
                                    {source.content}
                                  </p>

                                  {/* 메타 정보 */}
                                  <div className="flex items-center gap-3 text-xs text-gray-500">
                                    <div className="flex items-center gap-1">
                                      <FileCheck className="w-3 h-3" />
                                      <span>페이지 {source.page}</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <Clock className="w-3 h-3" />
                                      <span>{source.version || source.date}</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <CheckCircle className="w-3 h-3 text-green-600" />
                                      <span className="text-green-700 font-medium">관련도 {source.relevance}%</span>
                                    </div>
                                    {source.canAccess && (
                                      <div className="flex items-center gap-1 ml-auto">
                                        <ExternalLink className="w-3 h-3" style={{ color: 'var(--nps-blue)' }} />
                                        <span style={{ color: 'var(--nps-blue)' }} className="font-medium">원문 보기</span>
                                      </div>
                                    )}
                                  </div>
                                </div>

                                {/* 접근 권한 배지 */}
                                {source.accessLevel && source.accessLevel !== 'all' && (
                                  <div className="flex-shrink-0">
                                    <div 
                                      className="flex items-center gap-1 px-2 py-1 rounded text-xs font-medium"
                                      style={{ 
                                        backgroundColor: source.canAccess ? `${accessLevels[source.accessLevel as keyof typeof accessLevels]?.color}20` : '#FEE',
                                        color: source.canAccess ? accessLevels[source.accessLevel as keyof typeof accessLevels]?.color : '#E53E3E'
                                      }}
                                    >
                                      {source.canAccess ? <Shield className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                                      <span>{accessLevels[source.accessLevel as keyof typeof accessLevels]?.label}</span>
                                    </div>
                                  </div>
                                )}
                              </div>

                              {!source.canAccess && (
                                <div className="mt-2 text-xs text-red-600 flex items-center gap-1">
                                  <AlertCircle className="w-3 h-3" />
                                  <span>이 문서는 {accessLevels[source.accessLevel as keyof typeof accessLevels]?.departments.join(', ')} 부서만 열람 가능합니다</span>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* 푸터 */}
                      <div className="px-6 py-3 bg-gray-50 text-xs text-gray-500 flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>생성 시간: {result.timestamp}</span>
                        </div>
                        <div className="text-gray-600">
                          ⚠️ AI 답변은 참고용이며, 중요한 결정은 원문을 확인해주세요
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
                  <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-base font-semibold text-gray-600 mb-2">내부 문서 검색</h3>
                  <p className="text-sm text-gray-500 mb-4">
                    업무 관련 질문을 입력하면 내부 문서에서<br />
                    관련 내용을 찾아 출처와 함께 답변해드립니다
                  </p>
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm" style={{ backgroundColor: 'rgba(0, 136, 204, 0.1)', color: 'var(--nps-blue)' }}>
                    <Shield className="w-4 h-4" />
                    <span>부서별 권한에 따라 접근 가능한 문서만 검색됩니다</span>
                  </div>
                </div>
              )}
            </div>
          ) : (
            // 문서 라이브러리 탭
            <div className="p-8">
              {/* 필터 & 정렬 */}
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-6">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <Filter className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-700 font-medium">필터:</span>
                  </div>
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value as any)}
                    className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2"
                    style={{ '--tw-ring-color': 'var(--nps-blue)' } as any}
                  >
                    <option value="all">모든 파일</option>
                    <option value="pdf">PDF만</option>
                    <option value="txt">TXT만</option>
                    <option value="hwp">HWP만</option>
                  </select>

                  <select
                    value={filterAccess}
                    onChange={(e) => setFilterAccess(e.target.value as any)}
                    className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2"
                    style={{ '--tw-ring-color': 'var(--nps-blue)' } as any}
                  >
                    <option value="all">모든 권한</option>
                    <option value="accessible">접근 가능</option>
                    <option value="restricted">제한됨</option>
                  </select>

                  <div className="flex items-center gap-2 ml-auto">
                    <SortDesc className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-700 font-medium">정렬:</span>
                  </div>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2"
                    style={{ '--tw-ring-color': 'var(--nps-blue)' } as any}
                  >
                    <option value="date">최신순</option>
                    <option value="name">이름순</option>
                    <option value="type">파일 형식</option>
                  </select>

                  <label className="px-4 py-1.5 text-white rounded-lg hover:opacity-90 cursor-pointer flex items-center gap-2 font-medium text-sm"
                    style={{ backgroundColor: 'var(--nps-blue)' }}>
                    <Upload className="w-4 h-4" />
                    <span>업로드</span>
                    <input
                      type="file"
                      onChange={handleFileUpload}
                      accept=".pdf,.txt,.hwp"
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* 문서 목록 */}
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">문서명</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">형식</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">크기</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">업로드일</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">접근 권한</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">작업</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredDocuments.map((doc) => {
                        const hasAccess = canAccessDocument(doc.accessLevel);
                        const accessInfo = doc.accessLevel && doc.accessLevel !== 'all' 
                          ? accessLevels[doc.accessLevel as keyof typeof accessLevels]
                          : null;

                        return (
                          <tr key={doc.id} className={`hover:bg-gray-50 transition-colors ${!hasAccess ? 'opacity-60' : ''}`}>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <FileText className="w-5 h-5 flex-shrink-0" style={{ color: 'var(--nps-blue)' }} />
                                <div>
                                  <div className="text-sm font-medium text-gray-900 flex items-center gap-2">
                                    {doc.name}
                                    {!hasAccess && <Lock className="w-3 h-3 text-red-500" />}
                                  </div>
                                  {doc.pageCount && (
                                    <div className="text-xs text-gray-500">{doc.pageCount} 페이지</div>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-700">
                                {doc.type}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-600">{doc.size}</td>
                            <td className="px-6 py-4 text-sm text-gray-600">{doc.uploadDate}</td>
                            <td className="px-6 py-4">
                              {accessInfo ? (
                                <span
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium"
                                  style={{
                                    backgroundColor: `${accessInfo.color}20`,
                                    color: accessInfo.color
                                  }}
                                >
                                  {hasAccess ? <Shield className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                                  {accessInfo.label}
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium bg-green-100 text-green-700">
                                  <CheckCircle className="w-3 h-3" />
                                  전체 공개
                                </span>
                              )}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                {hasAccess && (
                                  <button
                                    className="p-1.5 hover:bg-blue-50 rounded transition-colors"
                                    title="보기"
                                  >
                                    <Eye className="w-4 h-4" style={{ color: 'var(--nps-blue)' }} />
                                  </button>
                                )}
                                <button
                                  onClick={() => handleDeleteDocument(doc.id)}
                                  className="p-1.5 hover:bg-red-50 rounded transition-colors"
                                  title="삭제"
                                >
                                  <Trash2 className="w-4 h-4 text-red-500" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {filteredDocuments.length === 0 && (
                  <div className="p-12 text-center">
                    <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-base font-semibold text-gray-600 mb-2">문서가 없습니다</h3>
                    <p className="text-sm text-gray-500">
                      문서를 업로드하여 RAG 검색에 활용하세요
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 원문 미리보기 사이드바 (선택된 출처가 있을 때) */}
      {selectedResult && (
        <div className="w-96 bg-white border-l border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">원문 미리보기</h3>
            <button
              onClick={() => setSelectedResult(null)}
              className="text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-6">
            <div className="mb-4">
              <div className="text-sm font-semibold text-gray-900 mb-2">{selectedResult.documentName}</div>
              <div className="text-xs text-gray-600 space-y-1">
                {selectedResult.section && <div>• 섹션: {selectedResult.section}</div>}
                <div>• 페이지: {selectedResult.page}</div>
                <div>• 버전: {selectedResult.version}</div>
              </div>
            </div>
            <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
              <p className="text-sm text-gray-800 leading-relaxed">
                {selectedResult.content}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}