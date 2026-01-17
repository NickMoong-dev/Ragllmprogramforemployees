import { useState } from "react";
import {
  Settings as SettingsIcon,
  User,
  Shield,
  Lock,
  Bell,
  Database,
  FileText,
  AlertTriangle,
  CheckCircle,
  Info,
  ChevronRight,
  Download,
  RefreshCw,
  Eye,
  EyeOff,
  Clock,
  Activity,
  UserCheck,
  BookOpen,
  Cpu,
} from "lucide-react";
import { useEffect } from "react";
import { checkConnection } from "../utils/ollama";
import { toast } from "sonner";

interface ActivityLog {
  id: string;
  action: string;
  timestamp: Date;
  ip: string;
  status: "success" | "warning" | "error";
  details: string;
}

export default function Settings() {
  const [activeTab, setActiveTab] = useState<
    | "profile"
    | "ai_model"
    | "security"
    | "privacy"
    | "logs"
    | "permissions"
    | "notifications"
  >("profile");
  const [showApiKey, setShowApiKey] = useState(false);

  // AI Model Settings
  const [aiProvider, setAiProvider] = useState<"simulation" | "ollama">("simulation");
  const [ollamaEndpoint, setOllamaEndpoint] = useState("http://localhost:11434");
  const [ollamaModel, setOllamaModel] = useState("llama3");
  const [isCheckingConnection, setIsCheckingConnection] = useState(false);

  useEffect(() => {
    // Load settings from localStorage
    const savedProvider = localStorage.getItem("nps_ai_provider");
    if (savedProvider === "ollama") setAiProvider("ollama");

    const savedEndpoint = localStorage.getItem("nps_ollama_endpoint");
    if (savedEndpoint) setOllamaEndpoint(savedEndpoint);

    const savedModel = localStorage.getItem("nps_ollama_model");
    if (savedModel) setOllamaModel(savedModel);
  }, []);

  const saveAiSettings = () => {
    localStorage.setItem("nps_ai_provider", aiProvider);
    localStorage.setItem("nps_ollama_endpoint", ollamaEndpoint);
    localStorage.setItem("nps_ollama_model", ollamaModel);
    toast.success("AI 설정이 저장되었습니다.");
  };

  const handleCheckConnection = async () => {
    setIsCheckingConnection(true);
    try {
      const isConnected = await checkConnection(ollamaEndpoint);
      if (isConnected) {
        toast.success("Ollama 서버에 성공적으로 연결되었습니다.");
      } else {
        toast.error("Ollama 서버 연결 실패. URL을 확인하거나 서버가 실행 중인지 확인하세요.");
      }
    } catch (error) {
      toast.error("연결 확인 중 오류가 발생했습니다.");
    } finally {
      setIsCheckingConnection(false);
    }
  };

  const [userData] = useState({
    name: "김철수",
    email: "kimcs@nps.or.kr",
    department: "급여팀",
    position: "주임",
    employeeId: "NPS2024-1234",
    role: "user" as "user" | "manager" | "admin",
    joinDate: "2024-01-15",
  });

  // 사용자 활동 로그
  const [activityLogs] = useState<ActivityLog[]>([
    {
      id: "1",
      action: "RAG 문서 검색",
      timestamp: new Date(Date.now() - 5 * 60000),
      ip: "192.168.1.45",
      status: "success",
      details: "노령연금 관련 법령 검색",
    },
    {
      id: "2",
      action: "보고서 생성",
      timestamp: new Date(Date.now() - 15 * 60000),
      ip: "192.168.1.45",
      status: "success",
      details: "월간 업무 현황 보고서 작성",
    },
    {
      id: "3",
      action: "Chat GPT 대화",
      timestamp: new Date(Date.now() - 30 * 60000),
      ip: "192.168.1.45",
      status: "success",
      details: "연금급여 절차 질의",
    },
    {
      id: "4",
      action: "문서 업로드",
      timestamp: new Date(Date.now() - 45 * 60000),
      ip: "192.168.1.45",
      status: "warning",
      details: "대용량 파일 업로드 (경고: 10MB 초과)",
    },
    {
      id: "5",
      action: "로그인",
      timestamp: new Date(Date.now() - 3 * 3600000),
      ip: "192.168.1.45",
      status: "success",
      details: "정상 로그인",
    },
  ]);

  // AI 보안 설정 (NIA 가이드라인 기반)
  const [securitySettings, setSecuritySettings] = useState({
    dataRetention: "90", // 데이터 보관 기간 (일)
    auditLog: true, // 감사 로그 활성화
    encryptionLevel: "high", // 암호화 수준
    piiDetection: true, // 개인정보 자동 탐지
    aiOutputFilter: true, // AI 출력 필터링
    complianceMode: "nia", // NIA 준수 모드
    dataLocalization: true, // 데이터 국내 저장
    accessLogging: true, // 접근 로그 기록
  });

  // 권한 설정
  const permissions = {
    user: {
      name: "일반 사용자",
      permissions: [
        "RAG 검색",
        "Chat GPT",
        "보고서 작성",
        "문서 조회",
      ],
    },
    manager: {
      name: "관리자",
      permissions: [
        "RAG 검색",
        "Chat GPT",
        "보고서 작성",
        "문서 조회",
        "문서 업로드",
        "팀 활동 조회",
        "통계 조회",
      ],
    },
    admin: {
      name: "시스템 관리자",
      permissions: [
        "모든 기능",
        "사용자 관리",
        "시스템 설정",
        "보안 설정",
        "감사 로그",
        "백업/복원",
      ],
    },
  };

  const tabs = [
    { id: "profile", name: "프로필", icon: User },
    { id: "ai_model", name: "AI 모델", icon: Cpu },
    { id: "security", name: "AI 보안", icon: Shield },
    { id: "privacy", name: "개인정보", icon: Lock },
    { id: "permissions", name: "권한 관리", icon: UserCheck },
    { id: "logs", name: "활동 로그", icon: Activity },
    { id: "notifications", name: "알림", icon: Bell },
  ];

  const formatTimestamp = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);

    if (diffMins < 1) return "방금 전";
    if (diffMins < 60) return `${diffMins}분 전`;
    if (diffHours < 24) return `${diffHours}시간 전`;
    return date.toLocaleDateString("ko-KR", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div
      className="flex-1 overflow-y-auto"
      style={{ backgroundColor: "#f8f9fa" }}
    >
      {/* 헤더 */}
      <header className="bg-white border-b border-gray-200 px-8 py-6 shadow-sm">
        <div className="flex items-center gap-3">
          <SettingsIcon
            className="w-6 h-6"
            style={{ color: "var(--nps-blue)" }}
          />
          <div>
            <h1
              className="text-xl font-semibold"
              style={{ color: "var(--nps-blue)" }}
            >
              설정
            </h1>
            <p className="text-gray-600 text-sm mt-1">
              시스템 및 개인정보 설정을 관리합니다
            </p>
          </div>
        </div>
      </header>

      <div className="flex h-[calc(100vh-140px)]">
        {/* 사이드바 탭 */}
        <div className="w-64 bg-white border-r border-gray-200 p-4">
          <nav className="space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                    activeTab === tab.id
                      ? "text-white shadow-md"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                  style={
                    activeTab === tab.id
                      ? { backgroundColor: "var(--nps-blue)" }
                      : {}
                  }
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">
                    {tab.name}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* 메인 콘텐츠 */}
        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-4xl">
            {/* AI 모델 설정 탭 */}
            {activeTab === "ai_model" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">
                    AI 모델 설정
                  </h2>
                  <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-6">
                    {/* 제공자 선택 */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        AI 제공자
                      </label>
                      <div className="grid grid-cols-2 gap-4">
                        <button
                          onClick={() => setAiProvider("simulation")}
                          className={`flex items-center justify-center gap-2 p-4 rounded-lg border-2 transition-all ${
                            aiProvider === "simulation"
                              ? "border-blue-500 bg-blue-50 text-blue-700"
                              : "border-gray-200 hover:border-gray-300 text-gray-600"
                          }`}
                        >
                          <Database className="w-5 h-5" />
                          <span className="font-medium">시뮬레이션 (Mock)</span>
                        </button>
                        <button
                          onClick={() => setAiProvider("ollama")}
                          className={`flex items-center justify-center gap-2 p-4 rounded-lg border-2 transition-all ${
                            aiProvider === "ollama"
                              ? "border-blue-500 bg-blue-50 text-blue-700"
                              : "border-gray-200 hover:border-gray-300 text-gray-600"
                          }`}
                        >
                          <Cpu className="w-5 h-5" />
                          <span className="font-medium">Ollama (Local LLM)</span>
                        </button>
                      </div>
                    </div>

                    {/* Ollama 설정 */}
                    {aiProvider === "ollama" && (
                      <div className="space-y-4 pt-4 border-t border-gray-200">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Ollama 엔드포인트 URL
                          </label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={ollamaEndpoint}
                              onChange={(e) => setOllamaEndpoint(e.target.value)}
                              placeholder="http://localhost:11434"
                              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2"
                              style={{ "--tw-ring-color": "var(--nps-blue)" } as any}
                            />
                            <button
                              onClick={handleCheckConnection}
                              disabled={isCheckingConnection}
                              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center gap-2 disabled:opacity-50"
                            >
                              {isCheckingConnection ? (
                                <RefreshCw className="w-4 h-4 animate-spin" />
                              ) : (
                                <RefreshCw className="w-4 h-4" />
                              )}
                              연결 확인
                            </button>
                          </div>
                          <p className="text-xs text-gray-500 mt-1">
                            로컬에서 실행 중인 Ollama 서버 주소를 입력하세요. (기본값: http://localhost:11434)
                          </p>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            모델 이름
                          </label>
                          <input
                            type="text"
                            value={ollamaModel}
                            onChange={(e) => setOllamaModel(e.target.value)}
                            placeholder="llama3, mistral, gemma 등"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2"
                            style={{ "--tw-ring-color": "var(--nps-blue)" } as any}
                          />
                          <p className="text-xs text-gray-500 mt-1">
                            사용할 모델 이름을 입력하세요 (예: <code>llama3</code>, <code>gemma:2b</code>).<br />
                            한국어 성능이 좋은 모델(예: <code>EEVE-Korean</code>, <code>Llama-3-Open-Ko</code>)을 사용하시면 더 정확한 답변을 받을 수 있습니다.
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="pt-4 border-t border-gray-200 flex justify-end">
                      <button
                        onClick={saveAiSettings}
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                        style={{ backgroundColor: "var(--nps-blue)" }}
                      >
                        설정 저장
                      </button>
                    </div>
                  </div>
                </div>

                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start gap-3">
                  <Info className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-yellow-900 mb-1">
                      Ollama 연동 안내
                    </h3>
                    <p className="text-sm text-yellow-800">
                      Ollama를 사용하려면 로컬 컴퓨터에 Ollama가 설치되어 있고 실행 중이어야 합니다.<br />
                      터미널에서 <code>ollama serve</code> 명령어를 통해 서버를 실행해주세요.<br />
                      CORS 문제가 발생할 경우 <code>OLLAMA_ORIGINS="*" ollama serve</code>로 실행해야 할 수 있습니다.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 프로필 탭 */}
            {activeTab === "profile" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">
                    사용자 정보
                  </h2>
                  <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
                    <div className="flex items-center gap-4">
                      <div
                        className="w-20 h-20 rounded-full flex items-center justify-center text-white text-2xl font-bold"
                        style={{
                          backgroundColor: "var(--nps-blue)",
                        }}
                      >
                        {userData.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900">
                          {userData.name}
                        </h3>
                        <p className="text-gray-600">
                          {userData.department} ·{" "}
                          {userData.position}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200">
                      <div>
                        <label className="text-sm text-gray-600">
                          이메일
                        </label>
                        <p className="font-medium text-gray-900">
                          {userData.email}
                        </p>
                      </div>
                      <div>
                        <label className="text-sm text-gray-600">
                          직원번호
                        </label>
                        <p className="font-medium text-gray-900">
                          {userData.employeeId}
                        </p>
                      </div>
                      <div>
                        <label className="text-sm text-gray-600">
                          부서
                        </label>
                        <p className="font-medium text-gray-900">
                          {userData.department}
                        </p>
                      </div>
                      <div>
                        <label className="text-sm text-gray-600">
                          가입일
                        </label>
                        <p className="font-medium text-gray-900">
                          {new Date(
                            userData.joinDate,
                          ).toLocaleDateString("ko-KR")}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">
                    API 키 관리
                  </h2>
                  <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="font-medium text-gray-900">
                          API 접근 키
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          외부 시스템 연동을 위한 API 키
                        </p>
                      </div>
                      <button
                        onClick={() =>
                          setShowApiKey(!showApiKey)
                        }
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        {showApiKey ? (
                          <EyeOff className="w-5 h-5 text-gray-600" />
                        ) : (
                          <Eye className="w-5 h-5 text-gray-600" />
                        )}
                      </button>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-3 font-mono text-sm">
                      {showApiKey
                        ? "nps_sk_a8f3b2c1d4e5f6g7h8i9j0k1l2m3n4o5"
                        : "••••••••••••••••••••••••••••••••"}
                    </div>
                    <div className="flex gap-2 mt-4">
                      <button className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium transition-colors">
                        재발급
                      </button>
                      <button className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium transition-colors">
                        복사
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* AI 보안 탭 */}
            {activeTab === "security" && (
              <div className="space-y-6">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
                  <Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-blue-900 mb-1">
                      NIA AI 보안 가이드라인 준수
                    </h3>
                    <p className="text-sm text-blue-800">
                      한국지능정보사회진흥원(NIA) AI 보안
                      가이드라인 및 국가 AI 윤리기준에 따라
                      설정되었습니다.
                    </p>
                  </div>
                </div>

                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">
                    데이터 보안
                  </h2>
                  <div className="bg-white rounded-lg border border-gray-200 divide-y divide-gray-200">
                    <div className="p-4 flex items-center justify-between">
                      <div>
                        <h3 className="font-medium text-gray-900">
                          개인정보 자동 탐지
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          AI가 민감정보를 자동으로 감지하고
                          마스킹합니다 (NIA 권고사항)
                        </p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={
                            securitySettings.piiDetection
                          }
                          onChange={(e) =>
                            setSecuritySettings({
                              ...securitySettings,
                              piiDetection: e.target.checked,
                            })
                          }
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>

                    <div className="p-4 flex items-center justify-between">
                      <div>
                        <h3 className="font-medium text-gray-900">
                          데이터 국내 저장
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          모든 데이터를 국내 서버에만 저장합니다
                          (개인정보보호법 준수)
                        </p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={
                            securitySettings.dataLocalization
                          }
                          onChange={(e) =>
                            setSecuritySettings({
                              ...securitySettings,
                              dataLocalization:
                                e.target.checked,
                            })
                          }
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>

                    <div className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h3 className="font-medium text-gray-900">
                            암호화 수준
                          </h3>
                          <p className="text-sm text-gray-600 mt-1">
                            저장 데이터 암호화 강도를 설정합니다
                          </p>
                        </div>
                      </div>
                      <select
                        value={securitySettings.encryptionLevel}
                        onChange={(e) =>
                          setSecuritySettings({
                            ...securitySettings,
                            encryptionLevel: e.target.value,
                          })
                        }
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2"
                        style={
                          {
                            "--tw-ring-color":
                              "var(--nps-blue)",
                          } as any
                        }
                      >
                        <option value="standard">
                          표준 (AES-128)
                        </option>
                        <option value="high">
                          높음 (AES-256) - 권장
                        </option>
                        <option value="maximum">
                          최대 (AES-256-GCM)
                        </option>
                      </select>
                    </div>

                    <div className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h3 className="font-medium text-gray-900">
                            데이터 보관 기간
                          </h3>
                          <p className="text-sm text-gray-600 mt-1">
                            대화 및 활동 데이터 자동 삭제 기간
                            (NIA 권장: 90일)
                          </p>
                        </div>
                      </div>
                      <select
                        value={securitySettings.dataRetention}
                        onChange={(e) =>
                          setSecuritySettings({
                            ...securitySettings,
                            dataRetention: e.target.value,
                          })
                        }
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2"
                        style={
                          {
                            "--tw-ring-color":
                              "var(--nps-blue)",
                          } as any
                        }
                      >
                        <option value="30">30일</option>
                        <option value="90">90일 (권장)</option>
                        <option value="180">180일</option>
                        <option value="365">365일</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">
                    AI 출력 제어
                  </h2>
                  <div className="bg-white rounded-lg border border-gray-200 divide-y divide-gray-200">
                    <div className="p-4 flex items-center justify-between">
                      <div>
                        <h3 className="font-medium text-gray-900">
                          AI 출력 필터링
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          부적절한 내용, 편향, 허위정보 자동
                          필터링 (AI 윤리기준)
                        </p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={
                            securitySettings.aiOutputFilter
                          }
                          onChange={(e) =>
                            setSecuritySettings({
                              ...securitySettings,
                              aiOutputFilter: e.target.checked,
                            })
                          }
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>

                    <div className="p-4 flex items-center justify-between">
                      <div>
                        <h3 className="font-medium text-gray-900">
                          접근 로그 기록
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          모든 AI 사용 기록을 감사 로그로
                          저장합니다
                        </p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={
                            securitySettings.accessLogging
                          }
                          onChange={(e) =>
                            setSecuritySettings({
                              ...securitySettings,
                              accessLogging: e.target.checked,
                            })
                          }
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>
                  </div>
                </div>

                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">
                    규정 준수
                  </h2>
                  <div className="bg-white rounded-lg border border-gray-200 p-4">
                    <div className="flex items-center gap-3 mb-4">
                      <BookOpen className="w-5 h-5 text-green-600" />
                      <div>
                        <h3 className="font-medium text-gray-900">
                          준수 중인 가이드라인
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          현재 시스템이 준수하는 법규 및
                          가이드라인
                        </p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span className="text-sm text-gray-700">
                          NIA AI 보안 가이드라인 2024
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span className="text-sm text-gray-700">
                          국가 AI 윤리기준
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span className="text-sm text-gray-700">
                          개인정보보호법
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span className="text-sm text-gray-700">
                          정보통신망법
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span className="text-sm text-gray-700">
                          클라우드 보안 인증 (CSAP)
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 개인정보 탭 */}
            {activeTab === "privacy" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">
                    개인정보 수집 및 이용
                  </h2>
                  <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <div className="space-y-4">
                      <div className="flex items-start gap-3">
                        <Lock className="w-5 h-5 text-gray-600 mt-0.5" />
                        <div>
                          <h3 className="font-medium text-gray-900">
                            수집하는 정보
                          </h3>
                          <ul className="text-sm text-gray-600 mt-2 space-y-1">
                            <li>
                              • 계정 정보: 이름, 이메일, 부서,
                              직급
                            </li>
                            <li>
                              • 사용 기록: 검색 쿼리, 생성된
                              문서, 활동 로그
                            </li>
                            <li>
                              • 시스템 정보: IP 주소, 접속 시간,
                              디바이스 정보
                            </li>
                          </ul>
                        </div>
                      </div>
                      <div className="pt-4 border-t border-gray-200">
                        <button className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1">
                          <FileText className="w-4 h-4" />
                          개인정보 처리방침 전문 보기
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">
                    데이터 관리
                  </h2>
                  <div className="bg-white rounded-lg border border-gray-200 divide-y divide-gray-200">
                    <div className="p-4">
                      <h3 className="font-medium text-gray-900 mb-2">
                        내 데이터 다운로드
                      </h3>
                      <p className="text-sm text-gray-600 mb-4">
                        저장된 모든 대화 및 활동 데이터를
                        다운로드할 수 있습니다
                      </p>
                      <button className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium transition-colors flex items-center gap-2">
                        <Download className="w-4 h-4" />
                        데이터 다운로드
                      </button>
                    </div>
                    <div className="p-4">
                      <h3 className="font-medium text-gray-900 mb-2">
                        데이터 삭제
                      </h3>
                      <p className="text-sm text-gray-600 mb-4">
                        특정 기간의 대화 및 활동 기록을 삭제할
                        수 있습니다
                      </p>
                      <button className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg text-sm font-medium transition-colors flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4" />
                        데이터 삭제 요청
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 권한 관리 탭 */}
            {activeTab === "permissions" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">
                    현재 권한
                  </h2>
                  <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          {permissions[userData.role].name}
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          직원번호: {userData.employeeId}
                        </p>
                      </div>
                      <div
                        className="px-3 py-1 rounded-full text-sm font-medium"
                        style={{
                          backgroundColor: "var(--nps-blue)",
                          color: "white",
                        }}
                      >
                        {userData.role.toUpperCase()}
                      </div>
                    </div>
                    <div className="pt-4 border-t border-gray-200">
                      <h4 className="text-sm font-semibold text-gray-700 mb-3">
                        사용 가능한 기능
                      </h4>
                      <div className="grid grid-cols-2 gap-2">
                        {permissions[
                          userData.role
                        ].permissions.map((perm, idx) => (
                          <div
                            key={idx}
                            className="flex items-center gap-2 text-sm text-gray-700"
                          >
                            <CheckCircle className="w-4 h-4 text-green-600" />
                            <span>{perm}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">
                    전체 권한 체계
                  </h2>
                  <div className="space-y-3">
                    {Object.entries(permissions).map(
                      ([role, info]) => (
                        <div
                          key={role}
                          className={`bg-white rounded-lg border-2 p-4 ${userData.role === role ? "border-blue-500" : "border-gray-200"}`}
                        >
                          <div className="flex items-center justify-between mb-3">
                            <h3 className="font-semibold text-gray-900">
                              {info.name}
                            </h3>
                            {userData.role === role && (
                              <span className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-700 font-medium">
                                현재 권한
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {info.permissions.map(
                              (perm, idx) => (
                                <span
                                  key={idx}
                                  className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-700"
                                >
                                  {perm}
                                </span>
                              ),
                            )}
                          </div>
                        </div>
                      ),
                    )}
                  </div>
                </div>

                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-yellow-900 mb-1">
                      권한 변경 요청
                    </h3>
                    <p className="text-sm text-yellow-800">
                      권한 변경이 필요한 경우 소속 부서의 관리자
                      또는 시스템 관리자에게 문의하세요.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 활동 로그 탭 */}
            {activeTab === "logs" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-900">
                    최근 활동 로그
                  </h2>
                  <button className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors flex items-center gap-2">
                    <Download className="w-4 h-4" />
                    전체 로그 다운로드
                  </button>
                </div>

                <div className="bg-white rounded-lg border border-gray-200">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                            시간
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                            작업
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                            상세
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                            IP 주소
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                            상태
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {activityLogs.map((log) => (
                          <tr
                            key={log.id}
                            className="hover:bg-gray-50"
                          >
                            <td className="px-4 py-3 text-sm text-gray-900 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                <Clock className="w-4 h-4 text-gray-400" />
                                {formatTimestamp(log.timestamp)}
                              </div>
                            </td>
                            <td className="px-4 py-3 text-sm font-medium text-gray-900">
                              {log.action}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-600">
                              {log.details}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-600 font-mono">
                              {log.ip}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                                  log.status === "success"
                                    ? "bg-green-100 text-green-700"
                                    : log.status === "warning"
                                      ? "bg-yellow-100 text-yellow-700"
                                      : "bg-red-100 text-red-700"
                                }`}
                              >
                                {log.status === "success" && (
                                  <CheckCircle className="w-3 h-3" />
                                )}
                                {log.status === "warning" && (
                                  <AlertTriangle className="w-3 h-3" />
                                )}
                                {log.status === "success"
                                  ? "성공"
                                  : log.status === "warning"
                                    ? "경고"
                                    : "오류"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
                  <Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-blue-900 mb-1">
                      보안 감사 로그
                    </h3>
                    <p className="text-sm text-blue-800">
                      모든 활동은 보안 정책에 따라{" "}
                      {securitySettings.dataRetention}일간
                      보관되며, NIA 가이드라인에 따라 암호화되어
                      저장됩니다.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 알림 탭 */}
            {activeTab === "notifications" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">
                    알림 설정
                  </h2>
                  <div className="bg-white rounded-lg border border-gray-200 divide-y divide-gray-200">
                    <div className="p-4 flex items-center justify-between">
                      <div>
                        <h3 className="font-medium text-gray-900">
                          이메일 알림
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          중요 활동 및 보안 이벤트를 이메일로
                          받습니다
                        </p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          defaultChecked
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>

                    <div className="p-4 flex items-center justify-between">
                      <div>
                        <h3 className="font-medium text-gray-900">
                          브라우저 알림
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          AI 응답 완료 시 브라우저 알림을
                          표시합니다
                        </p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          defaultChecked
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>

                    <div className="p-4 flex items-center justify-between">
                      <div>
                        <h3 className="font-medium text-gray-900">
                          보안 경고
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          의심스러운 활동 감지 시 즉시 알림을
                          받습니다
                        </p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          defaultChecked
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>

                    <div className="p-4 flex items-center justify-between">
                      <div>
                        <h3 className="font-medium text-gray-900">
                          시스템 공지
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          업데이트 및 유지보수 공지를 받습니다
                        </p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          defaultChecked
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}