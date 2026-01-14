import { useState } from "react";
import Sidebar from "./components/Sidebar";
import ChatWithHistory from "./components/ChatWithHistory";
import DocumentLibrary from "./components/DocumentLibrary";
import Dashboard from "./components/Dashboard";
import ReportWriter from "./components/ReportWriter";
import SearchAndLegal from "./components/SearchAndLegal";
import MyActivity from "./components/MyActivity";
import SavedConversations from "./components/SavedConversations";
import FormLibrary from "./components/FormLibrary";
import MyTemplates from "./components/MyTemplates";
import Settings from "./components/Settings";
import { Toaster } from "sonner";

interface Message {
  id: string;
  text: string;
  sender: "user" | "ai";
  timestamp: Date;
  sources?: string[];
}

interface Document {
  id: string;
  name: string;
  type: string;
  uploadDate: string;
  size: string;
  content?: string;
  pageCount?: number;
}

type PageType =
  | "dashboard"
  | "chat"
  | "report"
  | "search"
  | "activity"
  | "saved"
  | "forms"
  | "mytemplates"
  | "settings";

export default function App() {
  const [currentPage, setCurrentPage] =
    useState<PageType>("chat");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [messages, setMessages] = useState<Message[]>([]);
  const [documents, setDocuments] = useState<Document[]>([
    {
      id: "1",
      name: "국민연금법 전문",
      type: "PDF",
      uploadDate: "2026-01-05",
      size: "2.5 MB",
      pageCount: 120,
    },
    {
      id: "2",
      name: "연금급여 업무처리 규정",
      type: "PDF",
      uploadDate: "2026-01-04",
      size: "1.8 MB",
      pageCount: 85,
    },
    {
      id: "3",
      name: "기금운용 지침서",
      type: "TXT",
      uploadDate: "2026-01-03",
      size: "0.5 MB",
    },
  ]);

  const handleSendMessage = (message: string) => {
    // 사용자 메시지 추가
    const userMessage: Message = {
      id: Date.now().toString(),
      text: message,
      sender: "user",
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);

    // 모의 응답 (출처 포함)
    setTimeout(() => {
      const mockSources = [
        "국민연금법 제61조",
        "연금급여 업무처리 규정 3장",
      ];
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: generateMockResponse(message),
        sender: "ai",
        timestamp: new Date(),
        sources: mockSources,
      };
      setMessages((prev) => [...prev, aiMessage]);
    }, 800);
  };

  const generateMockResponse = (query: string) => {
    if (query.includes("노령연금") || query.includes("수급")) {
      return "노령연금은 가입기간이 10년 이상이고 60세(출생연도에 따라 61~65세)에 달한 때 지급됩니다. 2026년 기준으로는 1963년생부터 62세에 수급이 가능합니다.\n\n주요 수급 조건:\n• 최소 가입기간: 10년 이상\n 수급개시 연령: 출생연도별 차등 적용\n• 조기노령연금: 수급개시연령 5년 전부터 가능 (감액 적용)";
    } else if (
      query.includes("가입") ||
      query.includes("자격")
    ) {
      return "국민연금 가입 대상은 국내에 거주하는 만 18세 이상 60세 미만의 국민입니다.\n\n가입 유형:\n• 사업장가입자: 근로자를 사용하는 사업장의 18세 이상 60세 미만 근로자\n• 지역가입자: 사업장가입자가 아닌 자\n• 임의가입자: 적용제외 대상자가 본인의 희망에 의해 가입";
    }
    return "CHAT NPS를 통해 업로드하신 문서를 기반으로 답변드립니다. 더 구체적인 질문을 주시면 관련 규정과 법령을 참조하여 상세히 안내해드리겠습니다.";
  };

  const handleUploadDocument = (
    file: File,
    content?: string,
    pageCount?: number,
  ) => {
    const newDoc: Document = {
      id: Date.now().toString(),
      name: file.name,
      type: file.name.split(".").pop()?.toUpperCase() || "FILE",
      uploadDate: new Date().toISOString().split("T")[0],
      size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
      content: content,
      pageCount: pageCount,
    };
    setDocuments((prev) => [...prev, newDoc]);
  };

  const handleDeleteDocument = (id: string) => {
    setDocuments((prev) => prev.filter((doc) => doc.id !== id));
  };

  const renderPage = () => {
    switch (currentPage) {
      case "dashboard":
        return <Dashboard onNavigate={setCurrentPage} />;
      case "chat":
        return <ChatWithHistory />;
      case "report":
        return <ReportWriter />;
      case "search":
        return (
          <SearchAndLegal
            documents={documents}
            onUpload={handleUploadDocument}
            onDelete={handleDeleteDocument}
          />
        );
      case "forms":
        return <FormLibrary />;
      case "mytemplates":
        return <MyTemplates />;
      case "saved":
        return <SavedConversations />;
      case "activity":
        return <MyActivity />;
      case "settings":
        return <Settings />;
      default:
        return <Dashboard onNavigate={setCurrentPage} />;
    }
  };

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "white",
            color: "#1a1a1a",
            border: "1px solid #e5e7eb",
          },
          success: {
            iconTheme: {
              primary: "#00C73C",
              secondary: "white",
            },
          },
          error: {
            iconTheme: {
              primary: "#dc2626",
              secondary: "white",
            },
          },
        }}
      />
      <div
        className="flex h-screen"
        style={{ backgroundColor: "#f8f9fa" }}
      >
        <Sidebar
          currentPage={currentPage}
          onNavigate={setCurrentPage}
          isOpen={isSidebarOpen}
          onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
        />
        <div className="flex-1 flex flex-col overflow-hidden">
          {renderPage()}
        </div>
      </div>
    </>
  );
}