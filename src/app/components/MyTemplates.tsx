import { useState, useEffect } from 'react';
import { FileText, Download, Trash2, Star, Calendar, FileSpreadsheet, FileCode, File, Bookmark } from 'lucide-react';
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
  fileSize: string;
  tags: string[];
  addedAt?: string;
}

export default function MyTemplates() {
  const [myTemplates, setMyTemplates] = useState<FormTemplate[]>([]);

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = () => {
    const saved = localStorage.getItem('nps_my_templates');
    if (saved) {
      setMyTemplates(JSON.parse(saved));
    }
  };

  const handleRemove = (templateId: string) => {
    const updated = myTemplates.filter(t => t.id !== templateId);
    setMyTemplates(updated);
    localStorage.setItem('nps_my_templates', JSON.stringify(updated));
    toast.success('내 보고서 양식에서 제거되었습니다.');
  };

  const handleDownload = (form: FormTemplate) => {
    console.log(`Downloading ${form.name}.${form.fileType.toLowerCase()}`);
    toast.success(`${form.name} 다운로드를 시작합니다.`);
  };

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

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '최근';
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffDays === 0) return '오늘';
    if (diffDays === 1) return '어제';
    if (diffDays < 7) return `${diffDays}일 전`;
    return date.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="flex-1 overflow-y-auto" style={{ backgroundColor: '#f8f9fa' }}>
      {/* 헤더 */}
      <header className="bg-white border-b border-gray-200 px-8 py-6 shadow-sm">
        <div className="flex items-center gap-3">
          <Bookmark className="w-6 h-6" style={{ color: 'var(--nps-blue)' }} />
          <div className="flex-1">
            <h1 className="text-xl font-semibold" style={{ color: 'var(--nps-blue)' }}>내 보고서 양식</h1>
            <p className="text-gray-600 text-sm mt-1">
              서식 찾기에서 추가한 자주 사용하는 양식들을 관리하세요
            </p>
          </div>
          <div className="text-sm text-gray-600">
            총 <span className="font-semibold" style={{ color: 'var(--nps-blue)' }}>{myTemplates.length}개</span> 양식
          </div>
        </div>
      </header>

      {/* 메인 콘텐츠 */}
      <div className="p-8">
        {myTemplates.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center" style={{ backgroundColor: 'rgba(0, 136, 204, 0.1)' }}>
              <Bookmark className="w-10 h-10" style={{ color: 'var(--nps-blue)' }} />
            </div>
            <h3 className="text-lg font-semibold text-gray-600 mb-2">저장된 양식이 없습니다</h3>
            <p className="text-sm text-gray-500 mb-6">
              서식 찾기 페이지에서 자주 사용하는 양식을<br />
              "내 보고서 양식"에 추가해보세요!
            </p>
            <a
              href="#"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-white font-medium transition-all hover:opacity-90"
              style={{ backgroundColor: 'var(--nps-blue)' }}
              onClick={(e) => {
                e.preventDefault();
                // 서식 찾기로 이동 (Dashboard에서 처리해야 함)
                toast.info('서식 찾기로 이동하세요');
              }}
            >
              <FileText className="w-5 h-5" />
              서식 찾기로 이동
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {myTemplates.map((form) => (
              <div
                key={form.id}
                className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-lg transition-all overflow-hidden group relative"
              >
                {/* 즐겨찾기 뱃지 */}
                <div className="absolute top-3 right-3 z-10">
                  <div className="bg-yellow-100 text-yellow-600 px-2 py-1 rounded-full flex items-center gap-1 text-xs font-medium">
                    <Star className="w-3 h-3 fill-yellow-400" />
                    내 양식
                  </div>
                </div>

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
                      <span>{formatDate(form.addedAt)}</span>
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
                      onClick={() => handleRemove(form.id)}
                      className="px-3 py-2 rounded-lg font-medium text-sm border-2 border-red-200 text-red-600 transition-all hover:bg-red-50 flex items-center justify-center"
                      title="제거"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 안내 메시지 */}
      {myTemplates.length > 0 && (
        <div className="px-8 pb-8">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: 'var(--nps-blue)' }}>
                <Star className="w-4 h-4 text-white" />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-sm mb-1" style={{ color: 'var(--nps-blue)' }}>
                  💡 알아두세요!
                </h4>
                <p className="text-xs text-gray-700 leading-relaxed">
                  • 서식 찾기에서 [+] 버튼을 눌러 자주 사용하는 양식을 추가하세요<br />
                  • 추가된 양식은 이 페이지에서 한눈에 관리할 수 있습니다<br />
                  • 더 이상 필요 없는 양식은 [🗑️] 버튼으로 제거할 수 있습니다
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
