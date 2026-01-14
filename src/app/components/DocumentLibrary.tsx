import { useState, useRef } from 'react';
import { FileText, Upload, X, FileType, Calendar, HardDrive, Sparkles, ChevronDown, AlertCircle, CheckCircle } from 'lucide-react';

interface Document {
  id: string;
  name: string;
  type: string;
  uploadDate: string;
  size: string;
  content?: string; // 파일 내용 저장
  pageCount?: number; // PDF 페이지 수 (추정치)
}

interface DocumentLibraryProps {
  documents: Document[];
  onUpload: (file: File, content?: string, pageCount?: number) => void;
  onDelete?: (id: string) => void;
}

export default function DocumentLibrary({ documents, onUpload, onDelete }: DocumentLibraryProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [sortBy, setSortBy] = useState<'date' | 'name' | 'size'>('date');
  const [showSortMenu, setShowSortMenu] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // TXT 파일 읽기
  const readTXT = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        resolve(text);
      };
      reader.onerror = () => reject(new Error('TXT 파일을 읽을 수 없습니다.'));
      reader.readAsText(file, 'UTF-8');
    });
  };

  // PDF 페이지 수 추정 (파일 크기 기반)
  const estimatePDFPages = (file: File): number => {
    // 대략적인 추정: 1MB당 약 40페이지
    const sizeInMB = file.size / 1024 / 1024;
    return Math.ceil(sizeInMB * 40);
  };

  // 파일 일괄 처리
  const processFiles = async (files: File[]) => {
    if (files.length === 0) return;

    setIsProcessing(true);
    setUploadStatus({ message: `${files.length}개 파일 처리 중...`, type: 'info' });

    try {
      const results = await Promise.all(files.map(async (file) => {
        const fileType = file.name.split('.').pop()?.toUpperCase() || 'FILE';

        // HWP 파일 체크
        if (fileType === 'HWP') {
          return {
            status: 'error',
            message: `HWP 파일(${file.name})은 변환 후 업로드해주세요.`
          };
        }

        // DOCX Check
        if (file.name.endsWith('.docx') || file.name.endsWith('.doc')) {
          return {
            status: 'error',
            message: `DOCX 파일(${file.name})은 변환 후 업로드해주세요.`
          };
        }

        let content = '';
        let pageCount: number | undefined;

        try {
          // PDF 처리 (현재는 메타데이터만)
          if (file.type === 'application/pdf') {
            pageCount = estimatePDFPages(file);
            content = `[PDF 파일: ${file.name}]\n파일 크기: ${(file.size / 1024 / 1024).toFixed(2)} MB\n추정 페이지 수: 약 ${pageCount}페이지\n\n※ PDF 텍스트 추출은 백엔드 연동 후 지원됩니다.`;
          }
          // TXT 처리
          else if (file.type === 'text/plain') {
            content = await readTXT(file);
          }

          return { status: 'success', file, content, pageCount };
        } catch (error) {
          return {
            status: 'error',
            message: `${file.name} 처리 중 오류: ${error instanceof Error ? error.message : '알 수 없는 오류'}`
          };
        }
      }));

      // 결과 처리
      let successCount = 0;
      const errors: string[] = [];

      results.forEach(result => {
        if (result.status === 'success' && result.file) {
          onUpload(result.file, result.content, result.pageCount);
          successCount++;
        } else if (result.message) {
          errors.push(result.message);
        }
      });

      if (errors.length > 0) {
        setUploadStatus({ 
          message: `${successCount}개 성공, ${errors.length}개 실패 (${errors[0]}${errors.length > 1 ? ' 외...' : ''})`,
          type: 'error'
        });
        setTimeout(() => setUploadStatus(null), 5000);
      } else {
        setUploadStatus({ 
          message: `${successCount}개 파일 업로드 완료`,
          type: 'success' 
        });
        setTimeout(() => setUploadStatus(null), 3000);
      }
    } catch (error) {
      console.error('파일 처리 오류:', error);
      setUploadStatus({ 
        message: `파일 처리 중 오류가 발생했습니다: ${error instanceof Error ? error.message : '알 수 없는 오류'}`, 
        type: 'error' 
      });
      setTimeout(() => setUploadStatus(null), 5000);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    processFiles(files);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    processFiles(files);
  };

  const getFileIcon = (type: string) => {
    switch (type.toUpperCase()) {
      case 'PDF':
        return '📄';
      case 'DOCX':
      case 'DOC':
        return '📝';
      default:
        return '📋';
    }
  };

  return (
    <div className="w-96 bg-white border-l border-gray-200 flex flex-col shadow-sm">
      {/* 헤더 */}
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-base font-semibold mb-1" style={{ color: 'var(--nps-blue)' }}>문서 라이브러리</h2>
        <p className="text-xs text-gray-500">업로드된 문서를 기반으로 답변합니다</p>
      </div>

      {/* 업로드 영역 */}
      <div className="p-4 border-b border-gray-200">
        {uploadStatus && (
          <div className={`mb-3 p-3 rounded-lg flex items-start gap-2 text-sm ${
            uploadStatus.type === 'success' ? 'bg-green-50 text-green-800' :
            uploadStatus.type === 'error' ? 'bg-red-50 text-red-800' :
            'bg-blue-50 text-blue-800'
          }`}>
            {uploadStatus.type === 'success' && <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />}
            {uploadStatus.type === 'error' && <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />}
            {uploadStatus.type === 'info' && <Sparkles className="w-4 h-4 flex-shrink-0 mt-0.5 animate-spin" />}
            <span>{uploadStatus.message}</span>
          </div>
        )}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => !isProcessing && fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-lg p-6 text-center transition-all ${
            isProcessing ? 'cursor-not-allowed opacity-50' :
            isDragging ? 'bg-blue-50 cursor-pointer' : 'hover:bg-gray-50 cursor-pointer'
          }`}
          style={isDragging 
            ? { borderColor: 'var(--nps-blue)' }
            : { borderColor: 'var(--nps-light-gray)' }
          }
        >
          <Upload className={`w-8 h-8 text-gray-400 mx-auto mb-2 ${isProcessing ? 'animate-bounce' : ''}`} />
          <p className="text-sm text-gray-600 mb-1">
            {isProcessing ? '파일 처리 중...' : '파일을 드래그하거나 클릭하여 업로드'}
          </p>
          <p className="text-xs text-gray-400 mb-2">PDF, TXT 지원</p>
          <div className="text-xs text-gray-500 mt-2 p-2 bg-yellow-50 rounded border border-yellow-200">
            <strong>참고:</strong> HWP, DOCX는 PDF나 TXT로 변환 후 업로드해주세요
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.txt"
            multiple
            onChange={handleFileSelect}
            disabled={isProcessing}
            className="hidden"
          />
        </div>
      </div>

      {/* AI 기능 */}
      <div className="p-4 border-b border-gray-200">
        <div className="rounded-lg p-3" style={{ background: 'linear-gradient(135deg, rgba(0, 24, 111, 0.05) 0%, rgba(140, 202, 36, 0.05) 100%)' }}>
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-4 h-4" style={{ color: 'var(--nps-blue)' }} />
            <span className="text-sm font-semibold" style={{ color: 'var(--nps-blue)' }}>AI 기능</span>
          </div>
          <div className="space-y-2">
            <button className="w-full text-left text-xs bg-white hover:bg-gray-50 px-3 py-2 rounded-md transition-colors border border-gray-100">
              📊 전체 문서 요약 생성
            </button>
            <button className="w-full text-left text-xs bg-white hover:bg-gray-50 px-3 py-2 rounded-md transition-colors border border-gray-100">
              🔍 주요 내용 추출
            </button>
            <button className="w-full text-left text-xs bg-white hover:bg-gray-50 px-3 py-2 rounded-md transition-colors border border-gray-100">
              📝 노트 자동 생성
            </button>
          </div>
        </div>
      </div>

      {/* 문서 목록 */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold" style={{ color: 'var(--nps-blue)' }}>업로드된 문서 ({documents.length})</h3>
          <div className="relative">
            <button 
              className="text-xs hover:underline flex items-center gap-1" 
              style={{ color: 'var(--nps-blue)' }} 
              onClick={() => setShowSortMenu(!showSortMenu)}
            >
              정렬 <ChevronDown className="w-3 h-3" />
            </button>
            
            {showSortMenu && (
              <div className="absolute right-0 top-6 bg-white border border-gray-200 rounded shadow-md z-10 w-32">
                <button
                  className={`block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 ${sortBy === 'date' ? 'bg-gray-100' : ''}`}
                  onClick={() => { setSortBy('date'); setShowSortMenu(false); }}
                >
                  업로드 날짜
                </button>
                <button
                  className={`block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 ${sortBy === 'name' ? 'bg-gray-100' : ''}`}
                  onClick={() => { setSortBy('name'); setShowSortMenu(false); }}
                >
                  문서 이름
                </button>
                <button
                  className={`block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 ${sortBy === 'size' ? 'bg-gray-100' : ''}`}
                  onClick={() => { setSortBy('size'); setShowSortMenu(false); }}
                >
                  파일 크기
                </button>
              </div>
            )}
          </div>
        </div>
        
        <div className="space-y-2">
          {documents
            .sort((a, b) => {
              if (sortBy === 'date') return new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime();
              if (sortBy === 'name') return a.name.localeCompare(b.name);
              if (sortBy === 'size') return parseFloat(b.size.replace(/[^0-9.]/g, '')) - parseFloat(a.size.replace(/[^0-9.]/g, ''));
              return 0;
            })
            .map((doc) => (
            <div
              key={doc.id}
              className="bg-gray-50 rounded-lg p-3 hover:bg-gray-100 transition-colors border border-gray-100"
            >
              <div className="flex items-start gap-3">
                <div className="text-2xl flex-shrink-0">
                  {getFileIcon(doc.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-medium truncate mb-1">{doc.name}</h4>
                  <div className="flex items-center gap-3 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <FileType className="w-3 h-3" />
                      {doc.type}
                    </span>
                    {doc.pageCount && (
                      <span className="flex items-center gap-1">
                        📄 {doc.pageCount}페이지
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <HardDrive className="w-3 h-3" />
                      {doc.size}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-gray-400 mt-1">
                    <Calendar className="w-3 h-3" />
                    {doc.uploadDate}
                  </div>
                </div>
                <button className="p-1 hover:bg-gray-200 rounded transition-colors" onClick={() => onDelete?.(doc.id)}>
                  <X className="w-4 h-4 text-gray-400" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 하단 정보 */}
      <div className="p-4 border-t border-gray-200" style={{ backgroundColor: '#f8f9fa' }}>
        <div className="text-xs text-gray-600">
          <div className="flex items-center justify-between mb-1">
            <span>총 문서 수:</span>
            <span className="font-semibold">{documents.length}개</span>
          </div>
          <div className="flex items-center justify-between">
            <span>저장 공간:</span>
            <span className="font-semibold" style={{ color: 'var(--nps-blue)' }}>무제한</span>
          </div>
        </div>
      </div>
    </div>
  );
}