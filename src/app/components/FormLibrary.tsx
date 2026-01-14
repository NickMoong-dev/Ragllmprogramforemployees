import { useState } from 'react';
import { FileText, Download, Search, Filter, Star, Calendar, Eye, TrendingUp, Grid, List, FileSpreadsheet, FileCode, File, ChevronRight, CheckCircle, Plus } from 'lucide-react';
import { toast } from 'sonner';

interface FormTemplate {
  id: string;
  name: string;
  category: string;
  description: string;
  fileType: 'HWP' | 'DOCX' | 'XLSX' | 'PDF';
  downloadCount: number;
  lastUpdated: string;
  version: string;
  isFavorite?: boolean;
  thumbnail?: string;
  fileSize: string;
  tags: string[];
}

export default function FormLibrary() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'popular' | 'recent' | 'name'>('popular');
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  const categories = [
    { id: 'all', name: '전체', icon: '📁', count: 24, color: '#0088CC' },
    { id: 'pension', name: '연금급여', icon: '💰', count: 8, color: '#00C73C' },
    { id: 'fund', name: '기금운용', icon: '📊', count: 5, color: '#9B59B6' },
    { id: 'hr', name: '인사/총무', icon: '👥', count: 6, color: '#F39C12' },
    { id: 'legal', name: '법무/계약', icon: '⚖️', count: 3, color: '#E74C3C' },
    { id: 'finance', name: '재무/회계', icon: '💳', count: 4, color: '#3498DB' },
    { id: 'report', name: '보고서', icon: '📝', count: 5, color: '#1ABC9C' },
  ];

  const formTemplates: FormTemplate[] = [
    {
      id: '1',
      name: '노령연금 신청서',
      category: 'pension',
      description: '만 60세 이상 가입자의 노령연금 수급 신청 시 사용하는 표준 양식입니다.',
      fileType: 'HWP',
      downloadCount: 1245,
      lastUpdated: '2026-01-10',
      version: 'v2.3',
      fileSize: '245 KB',
      tags: ['필수서식', '급여', '신청']
    },
    {
      id: '2',
      name: '장애심사 청구서',
      category: 'pension',
      description: '장애등급 판정을 위한 심사 청구 시 사용하는 양식입니다.',
      fileType: 'HWP',
      downloadCount: 892,
      lastUpdated: '2026-01-08',
      version: 'v1.9',
      fileSize: '312 KB',
      tags: ['급여', '심사']
    },
    {
      id: '3',
      name: '유족연금 신청서',
      category: 'pension',
      description: '가입자 또는 수급자 사망 시 유족이 사용하는 신청 양식입니다.',
      fileType: 'HWP',
      downloadCount: 756,
      lastUpdated: '2026-01-05',
      version: 'v2.1',
      fileSize: '198 KB',
      tags: ['필수서식', '급여']
    },
    {
      id: '4',
      name: '기금운용 월간 보고서',
      category: 'fund',
      description: '국민연금기금의 월별 운용 현황을 정리하는 보고서 양식입니다.',
      fileType: 'XLSX',
      downloadCount: 1456,
      lastUpdated: '2026-01-12',
      version: 'v3.0',
      fileSize: '487 KB',
      tags: ['보고서', '월간', '필수']
    },
    {
      id: '5',
      name: '투자심의 안건서',
      category: 'fund',
      description: '기금 투자 심의를 위한 안건 작성 양식입니다.',
      fileType: 'DOCX',
      downloadCount: 623,
      lastUpdated: '2026-01-09',
      version: 'v1.5',
      fileSize: '156 KB',
      tags: ['심의', '투자']
    },
    {
      id: '6',
      name: '휴가 신청서',
      category: 'hr',
      description: '직원 연차/병가 신청 시 사용하는 표준 양식입니다.',
      fileType: 'HWP',
      downloadCount: 2341,
      lastUpdated: '2026-01-11',
      version: 'v1.2',
      fileSize: '89 KB',
      tags: ['인사', '필수서식']
    },
    {
      id: '7',
      name: '출장 보고서',
      category: 'hr',
      description: '국내외 출장 후 제출하는 보고서 양식입니다.',
      fileType: 'DOCX',
      downloadCount: 1876,
      lastUpdated: '2026-01-07',
      version: 'v2.0',
      fileSize: '123 KB',
      tags: ['보고서', '출장']
    },
    {
      id: '8',
      name: '업무협약서 표준양식',
      category: 'legal',
      description: '외부 기관과의 업무협약 체결 시 사용하는 표준 계약서입니다.',
      fileType: 'DOCX',
      downloadCount: 534,
      lastUpdated: '2026-01-06',
      version: 'v4.1',
      fileSize: '267 KB',
      tags: ['계약', '법무']
    },
    {
      id: '9',
      name: '개인정보 처리 동의서',
      category: 'legal',
      description: '개인정보 수집 및 이용에 대한 동의서 양식입니다.',
      fileType: 'PDF',
      downloadCount: 1923,
      lastUpdated: '2026-01-10',
      version: 'v3.2',
      fileSize: '201 KB',
      tags: ['필수서식', '개인정보', '법무']
    },
    {
      id: '10',
      name: '지출결의서',
      category: 'finance',
      description: '예산 집행을 위한 지출 결의 시 사용하는 양식입니다.',
      fileType: 'XLSX',
      downloadCount: 2156,
      lastUpdated: '2026-01-09',
      version: 'v2.4',
      fileSize: '178 KB',
      tags: ['필수서식', '회계']
    },
    {
      id: '11',
      name: '예산 편성 계획서',
      category: 'finance',
      description: '연간 예산 편성을 위한 계획서 작성 양식입니다.',
      fileType: 'XLSX',
      downloadCount: 789,
      lastUpdated: '2026-01-08',
      version: 'v1.8',
      fileSize: '345 KB',
      tags: ['예산', '계획']
    },
    {
      id: '12',
      name: '사업계획서',
      category: 'report',
      description: '신규 사업 추진을 위한 계획서 작성 양식입니다.',
      fileType: 'DOCX',
      downloadCount: 1234,
      lastUpdated: '2026-01-11',
      version: 'v2.6',
      fileSize: '423 KB',
      tags: ['보고서', '사업']
    },
    {
      id: '13',
      name: '분기별 성과 보고서',
      category: 'report',
      description: '부서별 분기 실적 및 성과를 정리하는 보고서 양식입니다.',
      fileType: 'XLSX',
      downloadCount: 1567,
      lastUpdated: '2026-01-10',
      version: 'v3.1',
      fileSize: '298 KB',
      tags: ['보고서', '분기', '성과']
    },
    {
      id: '14',
      name: '회의록 작성 양식',
      category: 'report',
      description: '각종 회의 진행 내용을 기록하는 표준 양식입니다.',
      fileType: 'DOCX',
      downloadCount: 3421,
      lastUpdated: '2026-01-12',
      version: 'v1.4',
      fileSize: '112 KB',
      tags: ['필수서식', '회의']
    },
    {
      id: '15',
      name: '복무 관리 대장',
      category: 'hr',
      description: '직원 근태 및 복무 상황을 관리하는 대장 양식입니다.',
      fileType: 'XLSX',
      downloadCount: 1098,
      lastUpdated: '2026-01-07',
      version: 'v2.2',
      fileSize: '234 KB',
      tags: ['인사', '관리']
    },
    {
      id: '16',
      name: '조기노령연금 신청서',
      category: 'pension',
      description: '조기노령연금 수급을 위한 신청 양식입니다.',
      fileType: 'HWP',
      downloadCount: 987,
      lastUpdated: '2026-01-09',
      version: 'v2.0',
      fileSize: '221 KB',
      tags: ['급여', '신청']
    },
  ];

  const handleDownload = (form: FormTemplate) => {
    // 실제로는 파일 다운로드 로직
    console.log(`Downloading ${form.name}.${form.fileType.toLowerCase()}`);
    toast.success(`${form.name} 다운로드를 시작합니다.`);
  };

  const toggleFavorite = (formId: string) => {
    setFavorites(prev => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(formId)) {
        newFavorites.delete(formId);
        toast.info('즐겨찾기에서 제거되었습니다.');
      } else {
        newFavorites.add(formId);
        toast.success('즐겨찾기에 추가되었습니다.');
      }
      return newFavorites;
    });
  };

  const addToMyTemplates = (form: FormTemplate) => {
    // localStorage에 "내 보고서 양식"으로 저장
    const myTemplates = JSON.parse(localStorage.getItem('nps_my_templates') || '[]');
    
    // 중복 체크
    if (myTemplates.some((t: FormTemplate) => t.id === form.id)) {
      toast.warning('이미 내 보고서 양식에 추가되어 있습니다.');
      return;
    }
    
    myTemplates.push({
      ...form,
      addedAt: new Date().toISOString()
    });
    
    localStorage.setItem('nps_my_templates', JSON.stringify(myTemplates));
    toast.success(`"${form.name}"이(가) 내 보고서 양식에 추가되었습니다.`);
  };

  const filteredForms = formTemplates
    .filter(form => {
      const matchesCategory = selectedCategory === 'all' || form.category === selectedCategory;
      const matchesSearch = 
        form.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        form.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        form.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      // 즐겨찾기한 항목을 최우선 정렬
      const aFav = favorites.has(a.id);
      const bFav = favorites.has(b.id);
      
      if (aFav && !bFav) return -1;
      if (!aFav && bFav) return 1;
      
      // 즐겨찾기 상태가 같으면 기존 정렬 기준 적용
      if (sortBy === 'popular') return b.downloadCount - a.downloadCount;
      if (sortBy === 'recent') return new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime();
      return a.name.localeCompare(b.name);
    });

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'XLSX': return <FileSpreadsheet className="w-5 h-5 text-green-600" />;
      case 'DOCX': return <FileText className="w-5 h-5 text-blue-600" />;
      case 'HWP': return <FileCode className="w-5 h-5 text-orange-600" />;
      case 'PDF': return <File className="w-5 h-5 text-red-600" />;
      default: return <FileText className="w-5 h-5 text-gray-600" />;
    }
  };

  const getFileTypeColor = (type: string) => {
    switch (type) {
      case 'XLSX': return '#00C73C';
      case 'DOCX': return '#0088CC';
      case 'HWP': return '#FF5900';
      case 'PDF': return '#E74C3C';
      default: return '#95A5A6';
    }
  };

  return (
    <div className="flex-1 overflow-y-auto" style={{ backgroundColor: '#f8f9fa' }}>
      {/* 헤더 */}
      <header className="bg-white border-b border-gray-200 px-8 py-6 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <FileText className="w-6 h-6" style={{ color: 'var(--nps-blue)' }} />
          <div className="flex-1">
            <h1 className="text-xl font-semibold" style={{ color: 'var(--nps-blue)' }}>서식 찾기</h1>
            <p className="text-gray-600 text-sm mt-1">업무에 필요한 표준 서식을 검색하고 다운로드하세요</p>
          </div>
          <div className="text-sm text-gray-600">
            총 <span className="font-semibold" style={{ color: 'var(--nps-blue)' }}>{formTemplates.length}개</span> 서식
          </div>
        </div>

        {/* 검색 & 필터 */}
        <div className="flex gap-3 items-center">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="서식명, 태그로 검색..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 transition-all"
              style={{ '--tw-ring-color': 'var(--nps-blue)' } as any}
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 text-sm"
            style={{ '--tw-ring-color': 'var(--nps-blue)' } as any}
          >
            <option value="popular">인기순</option>
            <option value="recent">최신순</option>
            <option value="name">이름순</option>
          </select>
          <div className="flex gap-1 border border-gray-300 rounded-lg p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded transition-colors ${
                viewMode === 'grid' ? 'bg-blue-100' : 'hover:bg-gray-100'
              }`}
              style={viewMode === 'grid' ? { color: 'var(--nps-blue)' } : {}}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded transition-colors ${
                viewMode === 'list' ? 'bg-blue-100' : 'hover:bg-gray-100'
              }`}
              style={viewMode === 'list' ? { color: 'var(--nps-blue)' } : {}}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="p-8 flex gap-6">
        {/* 사이드바 - 카테고리 */}
        <div className="w-64 flex-shrink-0">
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
              <Filter className="w-4 h-4" />
              카테고리
            </h3>
            <div className="space-y-1">
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition-all text-sm ${
                    selectedCategory === category.id
                      ? 'text-white shadow-sm'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                  style={selectedCategory === category.id ? { backgroundColor: category.color } : {}}
                >
                  <div className="flex items-center gap-2">
                    <span>{category.icon}</span>
                    <span className="font-medium">{category.name}</span>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    selectedCategory === category.id ? 'bg-white/20' : 'bg-gray-100'
                  }`}>
                    {category.count}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* 인기 서식 */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mt-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              인기 서식 Top 3
            </h3>
            <div className="space-y-3">
              {formTemplates
                .sort((a, b) => b.downloadCount - a.downloadCount)
                .slice(0, 3)
                .map((form, idx) => (
                  <div key={form.id} className="flex items-start gap-2">
                    <div 
                      className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                      style={{ backgroundColor: idx === 0 ? '#F39C12' : idx === 1 ? '#95A5A6' : '#CD7F32' }}
                    >
                      {idx + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-medium text-gray-800 truncate">{form.name}</div>
                      <div className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                        <Download className="w-3 h-3" />
                        {form.downloadCount.toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>

        {/* 메인 콘텐츠 */}
        <div className="flex-1">
          {filteredForms.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-base font-semibold text-gray-600 mb-2">검색 결과가 없습니다</h3>
              <p className="text-sm text-gray-500">다른 검색어나 카테고리를 선택해보세요</p>
            </div>
          ) : viewMode === 'grid' ? (
            // 그리드 뷰
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredForms.map((form) => (
                <div
                  key={form.id}
                  className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-lg transition-all overflow-hidden group"
                >
                  {/* 썸네일 영역 */}
                  <div 
                    className="h-32 flex items-center justify-center relative"
                    style={{ backgroundColor: `${getFileTypeColor(form.fileType)}10` }}
                  >
                    <div className="text-center">
                      {getFileIcon(form.fileType)}
                      <div className="mt-2 text-xs font-semibold" style={{ color: getFileTypeColor(form.fileType) }}>
                        {form.fileType}
                      </div>
                    </div>
                    <button
                      onClick={() => toggleFavorite(form.id)}
                      className="absolute top-3 right-3 p-1.5 bg-white rounded-full shadow-md hover:scale-110 transition-transform"
                    >
                      <Star className={`w-4 h-4 ${favorites.has(form.id) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-400'}`} />
                    </button>
                  </div>

                  {/* 정보 영역 */}
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 mb-2 line-clamp-1">{form.name}</h3>
                    <p className="text-xs text-gray-600 mb-3 line-clamp-2">{form.description}</p>

                    {/* 태그 */}
                    <div className="flex flex-wrap gap-1 mb-3">
                      {form.tags.slice(0, 2).map((tag, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded text-xs bg-gray-100 text-gray-700"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>

                    {/* 메타 정보 */}
                    <div className="flex items-center justify-between text-xs text-gray-500 mb-3 pb-3 border-b border-gray-100">
                      <div className="flex items-center gap-1">
                        <Download className="w-3 h-3" />
                        <span>{form.downloadCount.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>{form.lastUpdated}</span>
                      </div>
                    </div>

                    {/* 액션 버튼 */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleDownload(form)}
                        className="flex-1 py-2 rounded-lg font-medium text-sm text-white transition-all hover:opacity-90 flex items-center justify-center gap-2"
                        style={{ backgroundColor: 'var(--nps-blue)' }}
                      >
                        <Download className="w-4 h-4" />
                        다운로드
                      </button>
                      <button
                        onClick={() => addToMyTemplates(form)}
                        className="px-3 py-2 rounded-lg font-medium text-sm border-2 transition-all hover:bg-blue-50 flex items-center justify-center gap-1"
                        style={{ borderColor: 'var(--nps-blue)', color: 'var(--nps-blue)' }}
                        title="내 보고서 양식에 추가"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            // 리스트 뷰
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">서식명</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">형식</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">크기</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">다운로드</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">업데이트</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">작업</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredForms.map((form) => (
                    <tr key={form.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {getFileIcon(form.fileType)}
                          <div>
                            <div className="text-sm font-medium text-gray-900">{form.name}</div>
                            <div className="text-xs text-gray-500 line-clamp-1">{form.description}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className="inline-flex items-center px-2 py-1 rounded text-xs font-medium"
                          style={{
                            backgroundColor: `${getFileTypeColor(form.fileType)}20`,
                            color: getFileTypeColor(form.fileType)
                          }}
                        >
                          {form.fileType}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{form.fileSize}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1 text-sm text-gray-700">
                          <Download className="w-3 h-3" />
                          {form.downloadCount.toLocaleString()}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-600">{form.lastUpdated}</div>
                        <div className="text-xs text-gray-500">{form.version}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => toggleFavorite(form.id)}
                            className="p-1.5 hover:bg-gray-100 rounded transition-colors"
                            title="즐겨찾기"
                          >
                            <Star className={`w-4 h-4 ${favorites.has(form.id) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-400'}`} />
                          </button>
                          <button
                            onClick={() => addToMyTemplates(form)}
                            className="p-1.5 hover:bg-blue-50 rounded transition-colors border border-transparent hover:border-blue-200"
                            title="내 보고서 양식에 추가"
                            style={{ color: 'var(--nps-blue)' }}
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDownload(form)}
                            className="px-3 py-1.5 rounded-lg font-medium text-sm text-white transition-all hover:opacity-90"
                            style={{ backgroundColor: 'var(--nps-blue)' }}
                          >
                            다운로드
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}