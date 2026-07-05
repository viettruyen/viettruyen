import React, { useState, useEffect, useRef } from "react";
import {
  BookOpen,
  Sparkles,
  Filter,
  RotateCw,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  Tv,
  FileText,
  Layers,
  BookMarked,
  Play,
  SkipForward,
  Users,
  Image as ImageIcon,
  FileSpreadsheet,
  AlertCircle,
  Download,
  ImageDown
} from "lucide-react";
import JSZip from "jszip";
import { Topic, Scene, DnaDatabase, Story } from "./types";

// Preloaded beautiful default topics for both genres (Page 1)
const INITIAL_THEMES: Record<string, Topic[]> = {
  "Nhân quả": [
    { id: "nq1", title: "Của đi phúc đến", genre: "Nhân quả", brief: "Một phú gia vì giúp người hoạn nạn mà tán gia bại sản, nhưng nhờ phúc báo mà được quý nhân phù trợ gầy dựng lại cơ nghiệp lớn hơn." },
    { id: "nq2", title: "Lời thề dưới cầu đá", genre: "Nhân quả", brief: "Kẻ bội ước thề nguyện chung thủy dưới cầu đá rồi quay lưng gieo rắc tai ương, cuối cùng gánh chịu quả báo nhãn tiền." },
    { id: "nq3", title: "Tâm thiện sinh phúc tướng", genre: "Nhân quả", brief: "Nàng cung nữ có dung mạo xấu xí nhưng giàu lòng vị tha, cải biến tướng số bẩm sinh để đắc phúc lành viên mãn." },
    { id: "nq4", title: "Đức hạnh quý hơn vàng", genre: "Nhân quả", brief: "Một nông phu nhặt được hũ vàng nhưng quyết trả lại người mất, tích đức giải trừ tai ương sát thân cho dòng họ." },
    { id: "nq5", title: "Trả nợ ân tình", genre: "Nhân quả", brief: "Chú ngựa bạch trung nghĩa liều mình cứu chủ thoát nạn trong đêm bão để đền đáp ơn cứu mạng xưa." },
    { id: "nq6", title: "Bát cháo loãng ngày mưa", genre: "Nhân quả", brief: "Chén cháo ấm lòng kẻ ăn mày rách rưới năm nào đổi lấy mạng sống cho cả gia đình khi loạn quân tràn vào kinh thành." },
    { id: "nq7", title: "Chiếc áo tơi che gió bão", genre: "Nhân quả", brief: "Hành động nhường chiếc áo tơi rách cho cụ già gánh củi giúp anh tiều phu tránh được trận sạt lở núi kinh hoàng." },
    { id: "nq8", title: "Tiếng chuông chùa lúc nửa đêm", genre: "Nhân quả", brief: "Tiếng chuông vang lên đúng lúc đánh thức lương tri kẻ trộm đang định ra tay sát hại người vô tội." },
    { id: "nq9", title: "Hũ bạc của người đánh cá", genre: "Nhân quả", brief: "Lão ngư nghèo trả lại túi bạc của vị quan lớn rơi dưới sông, được nhận làm dưỡng tử và sống an nhàn tuổi xế chiều." },
    { id: "nq10", title: "Nhân từ hóa giải hận thù", genre: "Nhân quả", brief: "Gia đình nông dân bao dung chăm sóc kẻ từng vu oan cho mình lúc hắn bị bệnh tật hành hạ, khiến hắn hối cải chuộc lỗi." },
    { id: "nq11", title: "Bức tranh vẽ phật cứu người thiện", genre: "Nhân quả", brief: "Bức tranh Phật tổ của danh họa nghèo tặng người tốt đột nhiên phát sáng, che chở họ qua trận hỏa hoạn thiêu rụi cả làng." },
    { id: "nq12", title: "Đèn dầu hiến dâng tổ nghiệp", genre: "Nhân quả", brief: "Vị thầy thuốc nghèo hiến giọt dầu cuối cùng thắp sáng từ đường, được tổ tiên báo mộng truyền thụ phương thuốc bí truyền cứu thế." },
    { id: "nq13", title: "Ân nghĩa bến đò xưa", genre: "Nhân quả", brief: "Người đưa đò già không thu tiền kẻ nghèo khó, nhiều năm sau được trạng nguyên mới đỗ quay lại cúi đầu tạ ơn phụ mẫu." },
    { id: "nq14", title: "Mầm xanh trên đá cuội", genre: "Nhân quả", brief: "Sự kiên trì nuôi dưỡng mầm cây của đứa trẻ mồ côi hóa giải vận hạn khô hạn kéo dài ba năm của vùng biên ải." },
    { id: "nq15", title: "Quả báo nhãn tiền kẻ tham lam", genre: "Nhân quả", brief: "Tên địa chủ chiếm đoạt ruộng nương của quả phụ nghèo, cuối cùng gia sản bị thiêu rụi trong đêm sấm sét." },
    { id: "nq16", title: "Lòng tốt không tên", genre: "Nhân quả", brief: "Người bộ hành lặng lẽ đắp lại đoạn đê vỡ giúp bảo vệ mùa màng của hàng trăm hộ dân mà không màng danh lợi." },
    { id: "nq17", title: "Tiếng sáo hóa giải hiềm khích", genre: "Nhân quả", brief: "Khúc sáo hòa nhã của chàng mục đồng cảm hóa bầy sói hung dữ và gieo mầm hòa bình cho hai thôn làng thù địch." },
    { id: "nq18", title: "Vàng rơi không nhặt", genre: "Nhân quả", brief: "Hai người bạn đồng hành cùng vượt qua cám dỗ của túi vàng bên đường, giữ trọn chữ tín và được ban tặng cơ duyên may mắn." },
    { id: "nq19", title: "Người điên hóa giải tai ương", genre: "Nhân quả", brief: "Kẻ điên dại trong làng bỗng nói ra điềm gở cứu cả làng thoát khỏi trận lũ quét kinh hoàng trong đêm tối." },
    { id: "nq20", title: "Phước lành nhà họ Lê", genre: "Nhân quả", brief: "Dòng họ Lê ba đời hành thiện tích đức, sinh ra đứa con kỳ tài đỗ đầu bảng nhãn cứu giúp bách dân trăm họ." }
  ],
  "Tâm lý xã hội": [
    { id: "tl1", title: "Nỗi lòng người cha nghèo", genre: "Tâm lý xã hội", brief: "Người cha câm lặng gánh củi thuê nuôi con ăn học, âm thầm nhận lấy mọi tủi nhục để con được ngẩng cao đầu với bạn học khinh khi." },
    { id: "tl2", title: "Lòng đố kỵ dưới mái ngói đỏ", genre: "Tâm lý xã hội", brief: "Hành trình trượt dài trong thù nhận của trưởng tử dòng họ lớn khi thấy hiền tài xuất chúng của thứ tử được trọng dụng." },
    { id: "tl3", title: "Sức mạnh của lòng bao dung", genre: "Tâm lý xã hội", brief: "Người vợ hiền từ cảm hóa tấm lòng hoang dại của gã chồng cờ bạc bằng sự nhẫn nại và thấu hiểu tận cùng xã hội." },
    { id: "tl4", title: "Mẹ chồng nàng dâu bến nước", genre: "Tâm lý xã hội", brief: "Những mâu thuẫn âm ỉ chốn làng quê phong kiến và sự hòa giải đẫm nước mắt khi thiên tai ập đến đe dọa sinh mạng bến sông." },
    { id: "tl5", title: "Tình huynh đệ chia đôi nén bạc", genre: "Tâm lý xã hội", brief: "Hai anh em nghèo nhường nhau nén bạc duy nhất để người kia đi thi, dệt nên nghĩa tình bằng hữu cảm động trời xanh." },
    { id: "tl6", title: "Gánh hàng rong nuôi con trạng nguyên", genre: "Tâm lý xã hội", brief: "Đôi vai gầy guộc của người mẹ già tảo tần qua bao mùa mưa nắng nuôi lớn ý chí phấn đấu thành tài của con thơ." },
    { id: "tl7", title: "Nụ cười người thợ gốm", genre: "Tâm lý xã hội", brief: "Sự kiên định giữ lửa nghề truyền thống bất chấp sự cám dỗ của lối sản xuất hời hợt, tìm lại cái tâm thuần khiết mỹ nghệ." },
    { id: "tl8", title: "Niềm tin nơi công đường", genre: "Tâm lý xã hội", brief: "Vị quan thanh liêm thức thâu đêm giải oan cho gã tiều phu nghèo bị vu khống, giữ vững kỷ cương phép nước." },
    { id: "tl9", title: "Giọt nước mắt của kẻ bội bạc", genre: "Tâm lý xã hội", brief: "Sự ân hận muộn màng của gã thư sinh phụ tình khi đạt vinh hoa phú quý nhưng nhận ra bóng hình xưa đã mãi khuất bóng." },
    { id: "tl10", title: "Tiếng thở dài đêm thu", genre: "Tâm lý xã hội", brief: "Cuộc đối thoại tâm tình sâu sắc giữa hai thế hệ trong một gia đình dệt lụa về sự đổi thay của thời cuộc." },
    { id: "tl11", title: "Ánh mắt sau rèm trúc", genre: "Tâm lý xã hội", brief: "Tình yêu thầm kín, lặng lẽ của nàng tiểu thư khuê các dành cho chàng thư sinh nghèo hiếu học qua khung cửa nhỏ." },
    { id: "tl12", title: "Chiếc quạt giấy cũ kỹ", genre: "Tâm lý xã hội", brief: "Vật kỷ niệm giản dị gắn kết tình bạn tri kỷ qua ba mươi năm thăng trầm dâu bể của hai nho sĩ già." },
    { id: "tl13", title: "Lòng tự trọng của kẻ ăn mày", genre: "Tâm lý xã hội", brief: "Dù đói rách nhưng quyết không nhận đồng tiền bố thí nhục nhã, đổi lao lực lấy chén cơm sạch thơm." },
    { id: "tl14", title: "Chén trà tiễn biệt cố nhân", genre: "Tâm lý xã hội", brief: "Buổi trà chiều thanh đạm tĩnh lặng tiễn bạn hiền lên đường viễn chinh, gửi gắm ước nguyện thanh bình." },
    { id: "tl15", title: "Bức thư tay viết dở", genre: "Tâm lý xã hội", brief: "Bức thư chưa gửi chứa đựng tất cả nỗi lòng hối tiếc của người con trai dành cho mẫu thân đã khuất bóng nơi quê nghèo." },
    { id: "tl16", title: "Đèn khuya xóm thợ thêu", genre: "Tâm lý xã hội", brief: "Tình làng nghĩa xóm ấm áp xoa dịu những nhọc nhằn, cay đắng của những người phụ nữ thêu thùa thầm lặng." },
    { id: "tl17", title: "Sự thật sau bức màn thưa", genre: "Tâm lý xã hội", brief: "Vén bức màn bí ẩn về sự hy sinh thầm lặng của người chị cả gánh vác nợ nần cho cả gia đình khốn khó." },
    { id: "tl18", title: "Chí làm trai dặm ngàn", genre: "Tâm lý xã hội", brief: "Hành trình ra đi tìm lý tưởng cứu nước giúp dân của chàng trai trẻ gạt lại tình riêng đằng sau bến nước." },
    { id: "tl19", title: "Nỗi cô đơn tuổi xế chiều", genre: "Tâm lý xã hội", brief: "Nỗi lòng tủi cực và sự thấu hiểu muộn màng của bầy con thơ khi nhận ra sự hao mòn thể xác lẫn tâm hồn mẹ già." },
    { id: "tl20", title: "Bài học từ người làm vườn", genre: "Tâm lý xã hội", brief: "Lời răn dạy thông thái của lão làm vườn về cách kiên nhẫn bón xới đất tâm trước khi mong gặt hái quả ngọt cuộc đời." }
  ]
};

export default function App() {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<"choose" | "compose" | "script" | "prompts" | "library">("choose");

  // State for Gemini Custom Account Login
  const [customApiKey, setCustomApiKey] = useState<string>(() => localStorage.getItem("gemini_custom_api_key") || "");
  const [showLoginModal, setShowLoginModal] = useState<boolean>(false);
  const [inputApiKey, setInputApiKey] = useState<string>("");
  const [rememberLogin, setRememberLogin] = useState<boolean>(true);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputApiKey.trim()) {
      showToast("Vui lòng nhập mã khóa API Gemini của bạn!");
      return;
    }
    const sanitizedKey = inputApiKey.trim();
    setCustomApiKey(sanitizedKey);
    setQuotaExceededError(null);
    if (rememberLogin) {
      localStorage.setItem("gemini_custom_api_key", sanitizedKey);
    } else {
      localStorage.removeItem("gemini_custom_api_key");
    }
    setShowLoginModal(false);
    showToast("Đã kết nối tài khoản Gemini chính chủ thành công!");
  };

  const handleLogout = () => {
    setCustomApiKey("");
    setInputApiKey("");
    localStorage.removeItem("gemini_custom_api_key");
    showToast("Đã đăng xuất khỏi tài khoản Gemini!");
  };

  const getAuthHeaders = () => {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (customApiKey) {
      headers["x-gemini-api-key"] = customApiKey;
    }
    return headers;
  };

  // State for theme manager
  const [selectedGenre, setSelectedGenre] = useState<"Nhân quả" | "Tâm lý xã hội">("Nhân quả");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [topicCache, setTopicCache] = useState<Record<string, Record<number, Topic[]>>>({
    "Nhân quả": { 1: INITIAL_THEMES["Nhân quả"] },
    "Tâm lý xã hội": { 1: INITIAL_THEMES["Tâm lý xã hội"] }
  });
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
  const [isChangingThemes, setIsChangingThemes] = useState<boolean>(false);
  const [seenTitles, setSeenTitles] = useState<string[]>([]);

  // State for storytelling engine
  const [fullStory, setFullStory] = useState<string>("");
  const [composedTitle, setComposedTitle] = useState<string>("");
  const [composedGenre, setComposedGenre] = useState<string>("Nhân quả");
  const [customStoryInput, setCustomStoryInput] = useState<string>("");
  const [customTitleInput, setCustomTitleInput] = useState<string>("");
  const [isComposing, setIsComposing] = useState<boolean>(false);
  const [isStreaming, setIsStreaming] = useState<boolean>(false);
  const [streamedStory, setStreamedStory] = useState<string>("");
  const storyEndRef = useRef<HTMLDivElement>(null);

  // State for audio script & DNA profiles
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [dnaDb, setDnaDb] = useState<DnaDatabase | null>(null);
  const [isProcessingScript, setIsProcessingScript] = useState<boolean>(false);

  // Quota and Rate Limit States
  const [quotaExceededError, setQuotaExceededError] = useState<string | null>(null);

  const checkQuotaError = (errorStr: string): boolean => {
    const lower = (errorStr || "").toLowerCase();
    if (
      lower.includes("quota") ||
      lower.includes("hạn mức") ||
      lower.includes("limit") ||
      lower.includes("exhausted") ||
      lower.includes("429") ||
      lower.includes("billing") ||
      lower.includes("rate_limit") ||
      lower.includes("resource_exhausted")
    ) {
      setQuotaExceededError(
        "Hạn mức miễn phí của tài khoản dùng chung đã tạm thời hết (20 lượt gọi/ngày). Bạn chỉ cần nhấp nút 'Đăng nhập Gemini' ở góc trên để dán khóa API cá nhân hoàn toàn miễn phí của mình từ Google AI Studio và tiếp tục sáng tác không giới hạn!"
      );
      // Automatically show the login modal to guide them
      setShowLoginModal(true);
      return true;
    }
    return false;
  };

  // State for Auto-Chaining Prompt Generator
  const [promptsList, setPromptsList] = useState<{ sceneIndex: number; prompt: string }[]>([]);
  const [promptProgress, setPromptProgress] = useState<{ current: number; total: number } | null>(null);
  const [isPrompting, setIsPrompting] = useState<boolean>(false);

  // States for Image Generation Features
  const [selectedModel, setSelectedModel] = useState<string>("nanoBananaPro");
  const [selectedAspectRatio, setSelectedAspectRatio] = useState<string>("1:1");
  const [generatedImages, setGeneratedImages] = useState<Record<number, string>>({});
  const [imageAspectRatios, setImageAspectRatios] = useState<Record<number, string>>({});
  const [isGeneratingSingle, setIsGeneratingSingle] = useState<Record<number, boolean>>({});
  const [loadingImages, setLoadingImages] = useState<Record<number, boolean>>({});
  const [isGeneratingAll, setIsGeneratingAll] = useState<boolean>(false);
  const [progressGeneratingAll, setProgressGeneratingAll] = useState<{ current: number; total: number } | null>(null);
  const [isDownloadingZip, setIsDownloadingZip] = useState<boolean>(false);

  const getDimensions = (ratio: string) => {
    switch (ratio) {
      case "16:9":
        return { width: 1024, height: 576 };
      case "9:16":
        return { width: 576, height: 1024 };
      case "4:3":
        return { width: 1024, height: 768 };
      case "3:4":
        return { width: 768, height: 1024 };
      case "1:1":
      default:
        return { width: 1024, height: 1024 };
    }
  };

  const getAspectClass = (ratio: string) => {
    switch (ratio) {
      case "16:9":
        return "aspect-[16/9]";
      case "9:16":
        return "aspect-[9/16]";
      case "4:3":
        return "aspect-[4/3]";
      case "3:4":
        return "aspect-[3/4]";
      case "1:1":
      default:
        return "aspect-square";
    }
  };

  const handleUpdatePrompt = (sceneIndex: number, newPrompt: string) => {
    setPromptsList((prev) =>
      prev.map((item) => (item.sceneIndex === sceneIndex ? { ...item, prompt: newPrompt } : item))
    );
  };

  const generateImageCore = async (sceneIndex: number, promptText: string) => {
    const dimensions = getDimensions(selectedAspectRatio);
    let modelName = "flux-realism";
    const enhancedPrompt = promptText;

    if (selectedModel === "nanoBananaPro") {
      modelName = "flux";
    } else {
      modelName = "flux-realism";
    }

    const seed = Math.floor(Math.random() * 10000000);
    const finalUrl = `https://image.pollinations.ai/p/${encodeURIComponent(enhancedPrompt)}?width=${dimensions.width}&height=${dimensions.height}&model=${modelName}&seed=${seed}`;
    
    // Store the direct URL so the image starts loading immediately and handles fail gracefully
    setGeneratedImages((prev) => ({ ...prev, [sceneIndex]: finalUrl }));
    setImageAspectRatios((prev) => ({ ...prev, [sceneIndex]: selectedAspectRatio }));
  };

  const handleGenerateSingleImage = async (sceneIndex: number, promptText: string) => {
    setIsGeneratingSingle((prev) => ({ ...prev, [sceneIndex]: true }));
    setLoadingImages((prev) => ({ ...prev, [sceneIndex]: true }));
    try {
      await generateImageCore(sceneIndex, promptText);
      showToast(`Bắt đầu dệt họa cảnh ${sceneIndex}...`);
    } catch (err: any) {
      console.error(err);
      showToast(`Lỗi dệt họa cảnh ${sceneIndex}: ${err.message || "Vui lòng thử lại"}`);
      setLoadingImages((prev) => ({ ...prev, [sceneIndex]: false }));
    } finally {
      setIsGeneratingSingle((prev) => ({ ...prev, [sceneIndex]: false }));
    }
  };

  const handleGenerateAllImages = async () => {
    setIsGeneratingAll(true);
    let count = 0;
    setProgressGeneratingAll({ current: 0, total: promptsList.length });
    
    try {
      for (let i = 0; i < promptsList.length; i++) {
        const item = promptsList[i];
        setProgressGeneratingAll({ current: i + 1, total: promptsList.length });
        setLoadingImages((prev) => ({ ...prev, [item.sceneIndex]: true }));
        
        try {
          await generateImageCore(item.sceneIndex, item.prompt);
          count++;
          await new Promise((resolve) => setTimeout(resolve, 200));
        } catch (singleErr) {
          console.error(`Error generating image for index ${item.sceneIndex}:`, singleErr);
          setLoadingImages((prev) => ({ ...prev, [item.sceneIndex]: false }));
        }
      }
      showToast(`Đang nạp song song ${count}/${promptsList.length} bối cảnh dệt họa!`);
    } catch (err: any) {
      console.error(err);
      showToast(`Lỗi dệt họa chuỗi cảnh: ${err.message || "Gián đoạn"}`);
    } finally {
      setIsGeneratingAll(false);
      setProgressGeneratingAll(null);
    }
  };

  const handleDownloadSingleImage = async (sceneIndex: number) => {
    const imageUrl = generatedImages[sceneIndex];
    if (!imageUrl) return;
    
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement("a");
      link.href = url;
      link.download = `phancanh_${sceneIndex}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast(`Đã tải xuống hình ảnh Phân cảnh ${sceneIndex}!`);
    } catch (err: any) {
      console.error(err);
      window.open(imageUrl, "_blank");
      showToast("Đã mở ảnh trong tab mới. Hãy lưu ảnh bằng cách nhấn chuột phải chọn 'Lưu ảnh'!");
    }
  };

  const handleDownloadAllZip = async () => {
    const generatedCount = Object.keys(generatedImages).length;
    if (generatedCount === 0) {
      showToast("Chưa có họa phẩm nào được dệt! Hãy tạo họa phẩm trước.");
      return;
    }

    setIsDownloadingZip(true);
    showToast("Đang thu thập và nén tranh họa vào thư mục nén ZIP...");

    try {
      const zip = new JSZip();
      const folder = zip.folder(`${composedTitle.toLowerCase().replace(/\s+/g, "_")}_tranh_hoa`);
      
      let addedCount = 0;
      for (let i = 0; i < promptsList.length; i++) {
        const item = promptsList[i];
        const imageUrl = generatedImages[item.sceneIndex];
        if (!imageUrl) continue;
        
        try {
          const response = await fetch(imageUrl);
          const blob = await response.blob();
          
          const paddedIndex = String(i + 1).padStart(2, "0");
          const fileName = `${paddedIndex}_phancanh_${item.sceneIndex}.png`;
          
          folder?.file(fileName, blob);
          addedCount++;
        } catch (fetchErr) {
          console.error(`Failed to add image for scene ${item.sceneIndex} to ZIP:`, fetchErr);
        }
      }
      
      if (addedCount === 0) {
        throw new Error("Không có họa phẩm nào nén được thành công!");
      }

      const content = await zip.generateAsync({ type: "blob" });
      const downloadUrl = URL.createObjectURL(content);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `${composedTitle.toLowerCase().replace(/\s+/g, "_")}_tranh_hoa_chuoi.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast(`Đã nén & tải về thành công tủ nén ZIP với ${addedCount} họa phẩm!`);
    } catch (err: any) {
      console.error(err);
      showToast(`Lỗi khi dệt tệp nén ZIP: ${err.message || "Vui lòng thử lại"}`);
    } finally {
      setIsDownloadingZip(false);
    }
  };

  // State for manuscript library & YouTube description optimizer
  const [manuscripts, setManuscripts] = useState<Story[]>([]);
  const [selectedManuscriptIds, setSelectedManuscriptIds] = useState<string[]>([]);
  const [youtubeDesc, setYoutubeDesc] = useState<string>("");
  const [isGeneratingYoutube, setIsGeneratingYoutube] = useState<boolean>(false);

  // Clipboard copy feedback
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

  // Keep a history of all titles that ever appeared to exclude them
  useEffect(() => {
    const list: string[] = [];
    Object.values(topicCache).forEach((pageObj) => {
      Object.values(pageObj).forEach((topics) => {
        topics.forEach((t) => {
          if (!list.includes(t.title)) list.push(t.title);
        });
      });
    });
    setSeenTitles(list);
  }, [topicCache]);

  // Handle auto-scroll during streaming
  useEffect(() => {
    if (isStreaming && storyEndRef.current) {
      storyEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [streamedStory, isStreaming]);

  // Handler for loading/generating new themes for the current page
  const handleReloadThemes = async () => {
    setIsChangingThemes(true);
    try {
      const response = await fetch("/api/generate-themes", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          genre: selectedGenre,
          excludeTitles: seenTitles
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "Lỗi máy chủ khi lấy dữ liệu chủ đề");
      }

      const data = await response.json();
      if (data.themes && Array.isArray(data.themes)) {
        const formattedThemes: Topic[] = data.themes.map((t: any, idx: number) => ({
          id: `${selectedGenre.substring(0, 2)}-p${currentPage}-${idx}-${Date.now()}`,
          title: t.title,
          genre: selectedGenre,
          brief: t.brief
        }));

        setTopicCache((prev) => ({
          ...prev,
          [selectedGenre]: {
            ...prev[selectedGenre],
            [currentPage]: formattedThemes
          }
        }));

        showToast("Đổi gợi ý 20 chủ đề khác thành công!");
      }
    } catch (err: any) {
      console.error(err);
      const errMsg = err.message || "Gặp lỗi khi tạo chủ đề mới";
      if (!checkQuotaError(errMsg)) {
        showToast(`${errMsg}. Vui lòng thử lại!`);
      }
    } finally {
      setIsChangingThemes(false);
    }
  };

  // Pagination page switcher
  const handlePageChange = async (newPage: number) => {
    if (newPage < 1) return;
    setCurrentPage(newPage);

    // If cache doesn't exist for this page, fetch 20 brand new themes
    if (!topicCache[selectedGenre][newPage]) {
      setIsChangingThemes(true);
      try {
        const response = await fetch("/api/generate-themes", {
          method: "POST",
          headers: getAuthHeaders(),
          body: JSON.stringify({
            genre: selectedGenre,
            excludeTitles: seenTitles
          })
        });

        if (response.ok) {
          const data = await response.json();
          const formattedThemes: Topic[] = data.themes.map((t: any, idx: number) => ({
            id: `${selectedGenre.substring(0, 2)}-p${newPage}-${idx}-${Date.now()}`,
            title: t.title,
            genre: selectedGenre,
            brief: t.brief
          }));

          setTopicCache((prev) => ({
            ...prev,
            [selectedGenre]: {
              ...prev[selectedGenre],
              [newPage]: formattedThemes
            }
          }));
        } else {
          const errData = await response.json().catch(() => ({}));
          const errMsg = errData.error || "Không thể tải chủ đề mới";
          if (!checkQuotaError(errMsg)) {
            showToast(`Lỗi chủ đề: ${errMsg}`);
          }
          
          // Fallback to empty if failed
          setTopicCache((prev) => ({
            ...prev,
            [selectedGenre]: {
              ...prev[selectedGenre],
              [newPage]: []
            }
          }));
        }
      } catch (err: any) {
        console.error(err);
        const errMsg = err.message || "Không thể kết nối";
        if (!checkQuotaError(errMsg)) {
          showToast(`Lỗi chủ đề: ${errMsg}`);
        }
      } finally {
        setIsChangingThemes(false);
      }
    }
  };

  // Helper to show a temporary alert banner/toast
  const showToast = (message: string) => {
    setCopyFeedback(message);
    setTimeout(() => {
      setCopyFeedback(null);
    }, 4000);
  };

  // Handler to compose story
  const handleCompose = async () => {
    if (!selectedTopic) {
      showToast("Vui lòng chọn một chủ đề trước!");
      return;
    }

    setIsComposing(true);
    setFullStory("");
    setStreamedStory("");
    setScenes([]);
    setDnaDb(null);
    setPromptsList([]);
    setPromptProgress(null);
    setActiveTab("compose");

    try {
      const response = await fetch("/api/compose-story", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          title: selectedTopic.title,
          genre: selectedTopic.genre
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "Lỗi khi kết nối với Đại văn hào cổ phong");
      }

      const data = await response.json();
      if (data.story) {
        setComposedTitle(data.title || selectedTopic.title);
        setComposedGenre(selectedTopic.genre);
        setFullStory(data.story);

        // Start streaming typewriter effect
        setIsStreaming(true);
      } else {
        throw new Error("Không nhận được nội dung từ AI");
      }
    } catch (error: any) {
      console.error(error);
      const errMsg = error.message || "Vui lòng thử lại";
      if (!checkQuotaError(errMsg)) {
        showToast(`Lỗi sáng tác: ${errMsg}`);
      }
      setActiveTab("choose");
    } finally {
      setIsComposing(false);
    }
  };

  // Handler to use custom pasted story
  const handleUseCustomStory = () => {
    if (!customStoryInput.trim()) {
      showToast("Vui lòng dán nội dung câu chuyện của bạn!");
      return;
    }

    const title = customTitleInput.trim() || "Tác phẩm tự dán";
    const genre = "Truyện tự chọn";

    setIsComposing(false);
    setFullStory(customStoryInput);
    setStreamedStory(customStoryInput);
    setIsStreaming(false);
    setScenes([]);
    setDnaDb(null);
    setPromptsList([]);
    setPromptProgress(null);
    setComposedTitle(title);
    setComposedGenre(genre);
    setActiveTab("compose");
    showToast("Đã nạp câu chuyện tự dán của bạn!");
  };

  // Typewriter streaming simulator
  useEffect(() => {
    if (!fullStory || !isStreaming) return;

    setStreamedStory("");
    let index = 0;
    // Fast typewriter to handle 3000-3500 words without boring the user
    const charsPerTick = 30; 
    
    const timer = setInterval(() => {
      if (index >= fullStory.length) {
        clearInterval(timer);
        setIsStreaming(false);
        setStreamedStory(fullStory);
      } else {
        index += charsPerTick;
        setStreamedStory(fullStory.slice(0, index));
      }
    }, 12);

    return () => clearInterval(timer);
  }, [fullStory, isStreaming]);

  // Skip streaming to show immediately
  const handleSkipStreaming = () => {
    setIsStreaming(false);
    setStreamedStory(fullStory);
  };

  // Handler to process story into grouped scenes and extract DNA
  const handleProcessScript = async () => {
    if (!fullStory) return;
    setIsProcessingScript(true);
    setActiveTab("script");

    try {
      const response = await fetch("/api/process-audio-script", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ story: fullStory })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "Thất bại khi tách phân cảnh và lập ADN");
      }

      const data = await response.json();
      if (data.scenes && data.dna) {
        setScenes(data.scenes);
        setDnaDb(data.dna);
        showToast("Tách phân cảnh & tạo lập ADN thành công!");
      }
    } catch (err: any) {
      console.error(err);
      const errMsg = err.message || "Không thể phân tích kịch bản âm thanh";
      if (!checkQuotaError(errMsg)) {
        showToast(`Lỗi ADN: ${errMsg}`);
      }
    } finally {
      setIsProcessingScript(false);
    }
  };

  // Auto-Chaining Prompt Production Engine
  const handleStartPrompting = async () => {
    if (scenes.length === 0 || !dnaDb) {
      showToast("Cần kịch bản phân cảnh và hồ sơ ADN trước!");
      return;
    }

    setIsPrompting(true);
    setPromptsList([]);
    setPromptProgress({ current: 0, total: scenes.length });
    setActiveTab("prompts");

    // We will batch process prompts: 6 items at a time
    const batchSize = 6;
    const totalScenes = scenes.length;
    let accumulatedPrompts: { sceneIndex: number; prompt: string }[] = [];

    const processNextBatch = async (startIndex: number) => {
      if (startIndex >= totalScenes) {
        setIsPrompting(false);
        setPromptProgress(null);
        setPromptsList(accumulatedPrompts);
        
        // Automatically save the completed masterpiece to our session's Manuscript Library!
        const newManuscript: Story = {
          id: `story-${Date.now()}`,
          title: composedTitle,
          genre: composedGenre,
          story: fullStory,
          scenes: scenes,
          dna: dnaDb,
          prompts: accumulatedPrompts,
          createdAt: new Date().toLocaleString("vi-VN")
        };
        setManuscripts((prev) => [newManuscript, ...prev]);
        showToast("Đã hoàn tất sản xuất chuỗi prompt dạt dào nhất quán và lưu vào Tủ Sách!");
        return;
      }

      const endIndex = Math.min(startIndex + batchSize, totalScenes);
      const batchScenes = scenes.slice(startIndex, endIndex).map((s, idx) => ({
        index: startIndex + idx + 1,
        text: s.text,
        characters: s.characters
      }));

      setPromptProgress({ current: startIndex, total: totalScenes });

      try {
        const response = await fetch("/api/generate-prompts-batch", {
          method: "POST",
          headers: getAuthHeaders(),
          body: JSON.stringify({
            scenes: batchScenes,
            dna: dnaDb
          })
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData.error || `Lỗi kết nối khi sản xuất phân cảnh ${startIndex + 1}-${endIndex}`);
        }

        const data = await response.json();
        if (data.prompts && Array.isArray(data.prompts)) {
          accumulatedPrompts = [...accumulatedPrompts, ...data.prompts];
          // Update live prompts array to render progressively
          setPromptsList(accumulatedPrompts);

          // Auto-Jump recursion to trigger next batch instantly
          await processNextBatch(endIndex);
        } else {
          throw new Error("Không thể phân giải câu lệnh JSON");
        }
      } catch (err: any) {
        console.error(err);
        const errMsg = err.message || "Đang thử phục hồi...";
        if (!checkQuotaError(errMsg)) {
          showToast(`Gặp lỗi tại phân cảnh ${startIndex + 1}: ${errMsg}`);
        }
        setIsPrompting(false);
        setPromptProgress(null);
      }
    };

    // Trigger the chain reaction!
    await processNextBatch(0);
  };

  // Copy utilities
  const handleCopyToClipboard = (text: string, msg: string = "Đã sao chép!") => {
    navigator.clipboard.writeText(text);
    showToast(msg);
  };

  // Master Prompt JSON Copy (separated strictly by 1 blank line)
  const handleCopyAllPromptsJson = () => {
    if (promptsList.length === 0) return;
    
    // Construct the elegant JSON array string with a blank line between entries
    const formattedPromptObjects = promptsList.map(p => {
      return `  {\n    "prompt": ${JSON.stringify(p.prompt)}\n  }`;
    });
    const finalJsonString = `[\n${formattedPromptObjects.join(",\n\n")}\n]`;

    handleCopyToClipboard(finalJsonString, "Đã sao chép tất cả prompt chuẩn JSON!");
  };

  // YouTube Description generator trigger
  const handleGenerateYoutubeDesc = async () => {
    if (selectedManuscriptIds.length !== 2) {
      showToast("Vui lòng chọn chính xác 2 câu chuyện từ tủ sách!");
      return;
    }

    const story1 = manuscripts.find(m => m.id === selectedManuscriptIds[0]);
    const story2 = manuscripts.find(m => m.id === selectedManuscriptIds[1]);

    if (!story1 || !story2) return;

    setIsGeneratingYoutube(true);
    setYoutubeDesc("");

    try {
      const response = await fetch("/api/generate-youtube-desc", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          story1: { title: story1.title, story: story1.story },
          story2: { title: story2.title, story: story2.story }
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "Gặp sự cố khi tổng hợp mô tả SEO");
      }

      const data = await response.json();
      if (data.fullDescription) {
        setYoutubeDesc(data.fullDescription);
        showToast("Đã tối ưu hóa mô tả video Youtube chuẩn SEO!");
      }
    } catch (err: any) {
      console.error(err);
      const errMsg = err.message || "Lỗi khi viết mô tả";
      if (!checkQuotaError(errMsg)) {
        showToast(`Lỗi Youtube: ${errMsg}`);
      }
    } finally {
      setIsGeneratingYoutube(false);
    }
  };

  const handleSelectManuscript = (id: string) => {
    setSelectedManuscriptIds(prev => {
      if (prev.includes(id)) {
        return prev.filter(item => item !== id);
      }
      if (prev.length >= 2) {
        // Swap or ignore
        return [prev[1], id];
      }
      return [...prev, id];
    });
  };

  // Current active page's topics
  const currentTopics = topicCache[selectedGenre][currentPage] || [];

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-amber-950 font-sans custom-scrollbar select-none" id="main-container">
      
      {/* Toast Alert Banner */}
      {copyFeedback && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-amber-900 text-[#FAF6F0] px-6 py-3 rounded-full shadow-2xl border border-amber-700 font-medium flex items-center gap-2 animate-bounce" id="toast-message">
          <Sparkles className="w-5 h-5 text-amber-300 animate-spin" />
          <span>{copyFeedback}</span>
        </div>
      )}

      {/* Top Header & Silk Tabs Navigation */}
      <header className="border-b-2 border-amber-900/10 bg-[#FAF6F0]/90 backdrop-blur-md sticky top-0 z-40 px-4 py-3" id="app-header">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          
          <div className="flex items-center gap-3">
            <div className="bg-amber-900 text-[#FAF6F0] p-2.5 rounded-lg border border-amber-700 shadow-inner">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-serif font-bold text-lg md:text-xl tracking-tight leading-none text-amber-950">
                CỔ PHONG SÁNG TÁC ĐẠI VĂN HÀO
              </h1>
              <p className="text-xs text-amber-800 font-medium tracking-wide mt-1 uppercase font-mono">
                Gen-AI Automatic Prompt Engine
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap md:flex-nowrap justify-end w-full md:w-auto">
            {/* Gemini Custom Login Status */}
            {customApiKey ? (
              <div className="flex items-center gap-2 bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1.5 rounded-lg text-xs font-semibold shadow-sm" id="gemini-status-logged-in">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>Tài khoản Gemini: Đã Đăng Nhập</span>
                <button 
                  onClick={handleLogout}
                  className="text-amber-900 hover:text-red-700 ml-1.5 underline cursor-pointer font-bold"
                >
                  Đăng xuất
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowLoginModal(true)}
                className="bg-amber-900 hover:bg-amber-800 text-[#FAF6F0] px-3 py-1.5 rounded-lg text-xs font-semibold shadow-sm flex items-center gap-1.5 transition-all border border-amber-700 cursor-pointer animate-pulse"
                id="btn-gemini-login-trigger"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                Đăng nhập Gemini
              </button>
            )}

            <nav className="flex items-center gap-1.5 md:gap-2 flex-wrap" id="nav-tabs">
              <button
                id="tab-choose"
                onClick={() => setActiveTab("choose")}
                className={`px-3 py-1.5 rounded-md text-xs md:text-sm font-semibold transition-all flex items-center gap-1.5 border-b-2 ${
                  activeTab === "choose"
                    ? "bg-amber-900/10 text-amber-950 border-amber-900"
                    : "text-amber-800 hover:bg-amber-900/5 border-transparent"
                }`}
              >
                <Filter className="w-4 h-4" />
                Chủ Đề
              </button>

              <button
                id="tab-compose"
                onClick={() => {
                  if (fullStory) setActiveTab("compose");
                  else showToast("Hãy chọn chủ đề & sáng tác trước!");
                }}
                disabled={!fullStory}
                className={`px-3 py-1.5 rounded-md text-xs md:text-sm font-semibold transition-all flex items-center gap-1.5 border-b-2 disabled:opacity-40 ${
                  activeTab === "compose"
                    ? "bg-amber-900/10 text-amber-950 border-amber-900"
                    : "text-amber-800 hover:bg-amber-900/5 border-transparent"
                }`}
              >
                <BookOpen className="w-4 h-4" />
                Sáng Tác
              </button>

              <button
                id="tab-script"
                onClick={() => {
                  if (scenes.length > 0) setActiveTab("script");
                  else showToast("Hãy biên tập kịch bản phân cảnh trước!");
                }}
                disabled={scenes.length === 0}
                className={`px-3 py-1.5 rounded-md text-xs md:text-sm font-semibold transition-all flex items-center gap-1.5 border-b-2 disabled:opacity-40 ${
                  activeTab === "script"
                    ? "bg-amber-900/10 text-amber-950 border-amber-900"
                    : "text-amber-800 hover:bg-amber-900/5 border-transparent"
                }`}
              >
                <Layers className="w-4 h-4" />
                Kịch Bản & ADN
              </button>

              <button
                id="tab-prompts"
                onClick={() => {
                  if (promptsList.length > 0) setActiveTab("prompts");
                  else showToast("Hãy sản xuất chuỗi prompt tự động trước!");
                }}
                disabled={promptsList.length === 0}
                className={`px-3 py-1.5 rounded-md text-xs md:text-sm font-semibold transition-all flex items-center gap-1.5 border-b-2 disabled:opacity-40 ${
                  activeTab === "prompts"
                    ? "bg-amber-900/10 text-amber-950 border-amber-900"
                    : "text-amber-800 hover:bg-amber-900/5 border-transparent"
                }`}
              >
                <ImageIcon className="w-4 h-4" />
                Chuỗi Prompts
              </button>

              <button
                id="tab-library"
                onClick={() => setActiveTab("library")}
                className={`px-3 py-1.5 rounded-md text-xs md:text-sm font-semibold transition-all flex items-center gap-1.5 border-b-2 ${
                  activeTab === "library"
                    ? "bg-amber-900/10 text-amber-950 border-amber-900"
                    : "text-amber-800 hover:bg-amber-900/5 border-transparent"
                }`}
              >
                <BookMarked className="w-4 h-4" />
                Tủ Sách ({manuscripts.length})
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Container Layout */}
      <main className="max-w-7xl mx-auto px-4 py-8 custom-scrollbar" id="content-layout">
        
        {quotaExceededError && (
          <div className="mb-6 bg-red-50 border-2 border-red-200 text-red-950 rounded-2xl p-4 md:p-6 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4 animate-fade-in" id="quota-error-banner">
            <div className="flex items-start gap-3">
              <div className="bg-red-100 text-red-800 p-2.5 rounded-xl shrink-0 mt-0.5">
                <AlertCircle className="w-5 h-5 text-red-700" />
              </div>
              <div className="space-y-1">
                <h4 className="font-serif font-bold text-sm md:text-md text-red-950">Hạn Mức Miễn Phí Đã Đạt Giới Hạn</h4>
                <p className="text-xs text-red-900 leading-relaxed max-w-2xl">
                  {quotaExceededError} Bạn hoàn toàn có thể tiếp tục sử dụng miễn phí bằng cách sử dụng API Key cá nhân của mình từ Google AI Studio (không giới hạn lượt dệt kịch bản).
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setShowLoginModal(true)}
                className="bg-amber-900 hover:bg-amber-800 text-[#FAF6F0] px-4 py-2 rounded-xl text-xs font-serif font-bold tracking-wider transition-all shadow-sm cursor-pointer"
              >
                Nhập API Key Miễn Phí
              </button>
              <button
                onClick={() => setQuotaExceededError(null)}
                className="text-red-700 hover:text-red-950 text-xs px-3 py-2 font-bold cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
        )}
        
        {/* TAB 1: CHỦ ĐỀ & BỘ LỌC (THEME MANAGER) */}
        {activeTab === "choose" && (
          <div className="space-y-6 animate-fade-in" id="theme-manager-section">
            
            {/* Header intro */}
            <div className="text-center max-w-2xl mx-auto space-y-2 mb-4">
              <h2 className="font-serif text-3xl font-bold tracking-tight text-amber-950">
                Khởi nguồn Chương Hồi Cổ Phong
              </h2>
              <p className="text-amber-800 text-sm">
                Lựa chọn từ một trong hai dòng chảy văn học kinh điển: "Nhân quả báo ứng" thâm nghiêm dạt dào đức độ, hoặc "Tâm lý xã hội" mộc mạc soi tỏ tâm tư dâu bể nhân gian.
              </p>
            </div>

            {/* Genre filter buttons */}
            <div className="flex justify-center gap-4">
              <button
                id="filter-nq"
                onClick={() => {
                  setSelectedGenre("Nhân quả");
                  setCurrentPage(1);
                }}
                className={`px-6 py-3 rounded-xl font-serif font-bold text-md tracking-wider shadow-md border transition-all flex items-center gap-2 ${
                  selectedGenre === "Nhân quả"
                    ? "bg-amber-900 text-[#FAF6F0] border-amber-900 scale-105"
                    : "bg-[#FAF6F0] text-amber-900 border-amber-900/20 hover:bg-amber-900/5"
                }`}
              >
                <Sparkles className="w-5 h-5 text-amber-300" />
                Thể loại: Nhân quả
              </button>

              <button
                id="filter-tl"
                onClick={() => {
                  setSelectedGenre("Tâm lý xã hội");
                  setCurrentPage(1);
                }}
                className={`px-6 py-3 rounded-xl font-serif font-bold text-md tracking-wider shadow-md border transition-all flex items-center gap-2 ${
                  selectedGenre === "Tâm lý xã hội"
                    ? "bg-amber-900 text-[#FAF6F0] border-amber-900 scale-105"
                    : "bg-[#FAF6F0] text-amber-900 border-amber-900/20 hover:bg-amber-900/5"
                }`}
              >
                <Users className="w-5 h-5 text-amber-500" />
                Thể loại: Tâm lý xã hội
              </button>
            </div>

            {/* Grid display of 20 topics */}
            <div className="bg-[#FCFAF2] rounded-2xl border-2 border-amber-900/15 p-6 shadow-inner space-y-6">
              
              <div className="flex items-center justify-between border-b border-amber-900/10 pb-4">
                <div className="flex items-center gap-2">
                  <span className="bg-amber-900/10 px-3 py-1 rounded-full text-xs font-mono font-bold text-amber-900">
                    Trang {currentPage}
                  </span>
                  <span className="text-sm text-amber-800 font-medium">
                    (Hiển thị chính xác 20 chủ đề tinh tuyển)
                  </span>
                </div>

                {/* Change topics button */}
                <button
                  id="btn-reload-themes"
                  onClick={handleReloadThemes}
                  disabled={isChangingThemes}
                  className="bg-amber-950 text-[#FAF6F0] hover:bg-amber-900 px-4 py-2 rounded-lg font-semibold text-xs transition-all flex items-center gap-1.5 shadow-sm disabled:opacity-50"
                >
                  <RotateCw className={`w-4 h-4 ${isChangingThemes ? 'animate-spin' : ''}`} />
                  ĐỔI GỢI Ý 20 CHỦ ĐỀ KHÁC (0% Trùng Lặp)
                </button>
              </div>

              {isChangingThemes ? (
                <div className="py-24 text-center space-y-3">
                  <RotateCw className="w-10 h-10 text-amber-900 animate-spin mx-auto" />
                  <p className="font-serif font-medium text-amber-800 animate-pulse">
                    Đang truyền dẫn ý thơ và loại trừ chủ đề cũ...
                  </p>
                </div>
              ) : currentTopics.length === 0 ? (
                <div className="py-24 text-center text-amber-800 italic font-serif">
                  Trang này trống. Hãy đổi gợi ý chủ đề khác!
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" id="themes-grid">
                  {currentTopics.map((topic) => (
                    <div
                      key={topic.id}
                      id={`topic-card-${topic.id}`}
                      onClick={() => setSelectedTopic(topic)}
                      className={`relative cursor-pointer rounded-xl border-2 p-5 flex flex-col justify-between transition-all h-44 hover:shadow-lg ${
                        selectedTopic?.id === topic.id
                          ? "bg-amber-950/5 border-amber-900 shadow-md ring-1 ring-amber-900/30"
                          : "bg-white border-amber-900/10 hover:border-amber-900/30"
                      }`}
                    >
                      <div className="space-y-2">
                        <h3 className="font-serif font-bold text-md text-amber-950 line-clamp-1 border-b border-amber-950/5 pb-1 flex items-center gap-1.5">
                          <span className="text-amber-800">❧</span>
                          {topic.title}
                        </h3>
                        <p className="text-xs text-amber-900/75 leading-relaxed line-clamp-4 font-serif italic">
                          {topic.brief}
                        </p>
                      </div>

                      <div className="flex justify-between items-center mt-3 pt-2 border-t border-amber-950/5 text-[10px] font-mono text-amber-800 font-bold uppercase tracking-wider">
                        <span>{topic.genre}</span>
                        {selectedTopic?.id === topic.id ? (
                          <span className="text-amber-900 flex items-center gap-0.5 font-sans lowercase font-semibold italic">
                            <Check className="w-3.5 h-3.5" /> đã chọn
                          </span>
                        ) : (
                          <span className="opacity-0 hover:opacity-100 transition-opacity font-sans lowercase font-medium italic text-amber-700">
                            click để chọn
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Pagination controls */}
              <div className="flex items-center justify-center gap-1 pt-6 border-t border-amber-900/10" id="pagination-controls">
                <button
                  id="btn-prev-page"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage <= 1 || isChangingThemes}
                  className="p-2 rounded-lg text-amber-800 hover:bg-amber-900/5 disabled:opacity-35 transition-all"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                
                {[1, 2, 3, 4, 5].map((pNum) => (
                  <button
                    key={pNum}
                    id={`btn-page-${pNum}`}
                    onClick={() => handlePageChange(pNum)}
                    disabled={isChangingThemes}
                    className={`w-9 h-9 rounded-lg font-mono text-sm font-semibold transition-all ${
                      currentPage === pNum
                        ? "bg-amber-900 text-[#FAF6F0] shadow-sm"
                        : "text-amber-800 hover:bg-amber-900/5"
                    }`}
                  >
                    {pNum}
                  </button>
                ))}

                <button
                  id="btn-next-page"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={isChangingThemes}
                  className="p-2 rounded-lg text-amber-800 hover:bg-amber-900/5 transition-all"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

            </div>

            {/* Custom story pasting box */}
            <div className="bg-[#FCFAF2] rounded-2xl border-2 border-amber-900/15 p-6 shadow-inner space-y-4">
              <div className="flex items-center gap-2 border-b border-amber-900/10 pb-3">
                <BookMarked className="w-5 h-5 text-amber-900 animate-pulse" />
                <h3 className="font-serif font-bold text-lg text-amber-950">
                  Hoặc Tự Dán Câu Chuyện Của Riêng Bạn
                </h3>
              </div>
              <p className="text-xs text-amber-800 leading-relaxed">
                Nếu bạn đã có sẵn một câu chuyện, chương hồi hoặc cốt truyện cổ phong Việt Nam dã sử do chính mình hoặc AI bên ngoài viết, hãy dán vào đây để hệ thống tự động tách phân cảnh, lập hồ sơ ADN và thiết kế câu lệnh hình ảnh nhất quán.
              </p>

              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-amber-900">
                    Tiêu đề tác phẩm tự dán (Tùy chọn)
                  </label>
                  <input
                    type="text"
                    value={customTitleInput}
                    onChange={(e) => setCustomTitleInput(e.target.value)}
                    placeholder="Nhập tiêu đề cho tác phẩm dã sử của bạn..."
                    className="w-full bg-white border-2 border-amber-900/20 hover:border-amber-900/40 focus:border-amber-900 focus:outline-none rounded-xl px-4 py-2.5 text-xs font-medium text-amber-950 shadow-sm transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-amber-900">
                    Nội dung câu chuyện dã sử (Bắt buộc)
                  </label>
                  <textarea
                    value={customStoryInput}
                    onChange={(e) => setCustomStoryInput(e.target.value)}
                    rows={8}
                    placeholder="Dán hoặc tự viết câu chuyện cổ phong dã sử của bạn tại đây (ví dụ: Một buổi chiều bên bến đò, người lính cũ ngước nhìn rặng tre ngà...)"
                    className="w-full bg-white border-2 border-amber-900/20 hover:border-amber-900/40 focus:border-amber-900 focus:outline-none rounded-xl p-4 text-xs font-medium text-amber-950 shadow-sm transition-all resize-y font-serif leading-relaxed custom-scrollbar"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  id="btn-use-custom-story"
                  onClick={handleUseCustomStory}
                  disabled={!customStoryInput.trim()}
                  className="bg-amber-900 hover:bg-amber-950 disabled:opacity-40 disabled:hover:bg-amber-900 text-[#FAF6F0] px-6 py-3 rounded-xl font-serif font-bold text-xs tracking-wider flex items-center gap-2 shadow-md transition-all cursor-pointer active:scale-98"
                >
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  SỬ DỤNG TRUYỆN TỰ DÁN & TIẾP TỤC
                </button>
              </div>
            </div>

            {/* Bottom active block triggering Sáng Tác */}
            {selectedTopic && (
              <div className="bg-amber-900 text-[#FAF6F0] p-6 rounded-2xl flex flex-col md:flex-row justify-between items-center gap-6 shadow-xl border border-amber-700 animate-slide-up" id="start-composing-box">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-mono tracking-widest font-bold text-amber-300">
                    Chủ đề đang chọn • {selectedTopic.genre}
                  </span>
                  <h3 className="font-serif text-2xl font-bold tracking-tight">
                    « {selectedTopic.title} »
                  </h3>
                  <p className="text-xs text-amber-100 italic max-w-xl">
                    Cốt đề dã sử: {selectedTopic.brief}
                  </p>
                </div>

                <button
                  id="btn-start-compose"
                  onClick={handleCompose}
                  className="bg-amber-100 text-amber-950 hover:bg-white px-8 py-4 rounded-xl font-serif font-bold text-lg tracking-wider flex items-center gap-2.5 shadow-md active:scale-98 transition-all shrink-0"
                >
                  <Sparkles className="w-5 h-5 text-amber-900 animate-pulse" />
                  KHỞI BÚT SÁNG TÁC
                </button>
              </div>
            )}

          </div>
        )}

        {/* TAB 2: SÁNG TÁC (STORYTELLING ENGINE) */}
        {activeTab === "compose" && (
          <div className="space-y-6 max-w-4xl mx-auto animate-fade-in" id="composition-section">
            
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-amber-900/10 pb-4">
              <div>
                <span className="bg-amber-900/10 text-amber-900 px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider">
                  {composedGenre}
                </span>
                <h2 className="font-serif text-3xl font-bold tracking-tight text-amber-950 mt-1.5">
                  {composedTitle}
                </h2>
              </div>

              {isStreaming && (
                <button
                  id="btn-skip-stream"
                  onClick={handleSkipStreaming}
                  className="bg-amber-900 text-[#FAF6F0] hover:bg-amber-950 px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all self-start sm:self-auto"
                >
                  <SkipForward className="w-4 h-4" />
                  Bỏ qua hiệu ứng chữ chảy
                </button>
              )}
            </div>

            {/* Simulated Ancient Book interface with vertical red margins and warm background */}
            <div className="relative bg-[#FAF6F0] rounded-2xl border-2 border-amber-900/20 shadow-2xl p-8 min-h-[500px] flex flex-col justify-between" id="ancient-book-stage">
              
              {/* Vertical red margins to simulate vintage Vietnamese scrolls */}
              <div className="absolute top-0 bottom-0 left-6 md:left-8 w-0.5 bg-red-600/30"></div>
              <div className="absolute top-0 bottom-0 right-6 md:right-8 w-0.5 bg-red-600/30"></div>

              {/* Book Content */}
              <div className="px-6 md:px-10 py-4 font-serif text-amber-950 text-md md:text-lg leading-loose space-y-6 text-justify">
                {isComposing ? (
                  <div className="py-32 text-center space-y-4">
                    <div className="relative w-16 h-16 mx-auto">
                      <div className="absolute inset-0 rounded-full border-4 border-amber-900/10 border-t-amber-900 animate-spin"></div>
                      <BookOpen className="w-6 h-6 text-amber-900 absolute inset-0 m-auto animate-pulse" />
                    </div>
                    <p className="text-amber-900 italic font-medium animate-pulse">
                      Bậc Đại Văn Hào đang trầm ngâm múa bút dệt từng hồi thơ...
                    </p>
                    <p className="text-xs text-amber-800">
                      (Quá trình dệt chương hồi có độ dài từ 3000 đến 3500 từ có thể mất vài giây)
                    </p>
                  </div>
                ) : (
                  <div className="whitespace-pre-line text-amber-900 font-serif">
                    {streamedStory}
                    {isStreaming && <span className="inline-block w-2.5 h-4 bg-amber-950 ml-1 animate-pulse"></span>}
                  </div>
                )}
                <div ref={storyEndRef}></div>
              </div>

              {/* Status indicators */}
              {!isComposing && !isStreaming && (
                <div className="border-t border-amber-900/10 pt-4 px-6 md:px-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-amber-800 font-semibold uppercase tracking-wider">
                  <div className="flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-amber-700" />
                    <span>Độ dài: {streamedStory.split(/\s+/).length} từ tiếng Việt</span>
                  </div>
                  <span>Bút tích Đại Văn Hào Cổ Phong</span>
                </div>
              )}

            </div>

            {/* Story Completion Actions */}
            {!isComposing && !isStreaming && fullStory && (
              <div className="bg-[#FCFAF2] border-2 border-amber-900/15 p-6 rounded-2xl flex flex-col sm:flex-row gap-4 justify-between items-center shadow-md animate-fade-in" id="completion-actions-box">
                <div className="space-y-1 text-center sm:text-left">
                  <h4 className="font-serif font-bold text-amber-950 text-lg">
                    Tác phẩm của bạn đã hoàn thành mỹ mãn!
                  </h4>
                  <p className="text-xs text-amber-800">
                    Sẵn sàng xử lý kịch bản âm thanh và thiết kế hồ sơ mỹ thuật tạo ảnh AI nhất quán.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 justify-center">
                  <button
                    id="btn-copy-story"
                    onClick={() => handleCopyToClipboard(fullStory, "Đã sao chép toàn văn tác phẩm!")}
                    className="border border-amber-900/30 hover:bg-amber-900/5 px-4 py-2.5 rounded-xl font-semibold text-xs text-amber-950 transition-all flex items-center gap-1.5"
                  >
                    <Copy className="w-4 h-4" />
                    Sao chép toàn văn
                  </button>

                  <button
                    id="btn-process-script"
                    onClick={handleProcessScript}
                    disabled={isProcessingScript}
                    className="bg-amber-950 text-[#FAF6F0] hover:bg-amber-900 px-6 py-2.5 rounded-xl font-serif font-bold text-sm tracking-wide transition-all flex items-center gap-2 shadow-sm disabled:opacity-50"
                  >
                    <Layers className={`w-4 h-4 ${isProcessingScript ? 'animate-pulse' : ''}`} />
                    {isProcessingScript ? "ĐANG XỬ LÝ KỊCH BẢN..." : "BIÊN TẬP KỊCH BẢN & TẠO ADN"}
                  </button>
                </div>
              </div>
            )}

          </div>
        )}

        {/* TAB 3: KỊCH BẢN & HỒ SƠ ADN */}
        {activeTab === "script" && (
          <div className="space-y-6 animate-fade-in" id="script-and-dna-section">
            
            <div className="text-center max-w-xl mx-auto space-y-2 mb-4">
              <h2 className="font-serif text-3xl font-bold tracking-tight text-amber-950">
                Kịch Bản Phân Cảnh & Hồ Sơ ADN
              </h2>
              <p className="text-amber-800 text-sm">
                Bản thâu phân đoạn âm thanh gom nhóm tối ưu dưới 250 ký tự ghép đôi cùng hồ sơ ADN (Character - Object - Setting) đồng nhất bằng Tiếng Anh chuyên sâu.
              </p>
            </div>

            {/* Split layout: Left (Audio Script), Right (DNA Database) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* LEFT: Audio Script (Scene Grouping) */}
              <div className="lg:col-span-5 space-y-4">
                <div className="bg-white rounded-2xl border-2 border-amber-900/10 p-5 shadow-sm flex flex-col justify-between h-[650px]">
                  
                  <div className="space-y-2 pb-3 border-b border-amber-900/10">
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif font-bold text-lg text-amber-950 flex items-center gap-1.5">
                        <FileText className="w-5 h-5 text-amber-800" />
                        Gom Nhóm Phân Cảnh
                      </h3>
                      <span className="bg-amber-900/10 text-amber-900 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold">
                        {scenes.length} Cảnh
                      </span>
                    </div>
                    <p className="text-xs text-amber-800 italic leading-relaxed">
                      Nguyên văn, độ dài hoàn chỉnh dưới 250 ký tự, đính kèm định vị nhân vật trong dấu ngoặc tròn.
                    </p>
                  </div>

                  {/* Scrollable list of scenes */}
                  <div className="flex-1 overflow-y-auto custom-scrollbar my-4 pr-1 space-y-3">
                    {scenes.map((scene, idx) => (
                      <div
                        key={idx}
                        id={`scene-item-${idx}`}
                        className="bg-[#FAF6F0]/70 border border-amber-900/5 hover:border-amber-900/15 rounded-xl p-4 space-y-2 transition-all"
                      >
                        <div className="flex items-center gap-1.5">
                          <span className="bg-amber-950 text-[#FAF6F0] w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono font-bold">
                            {idx + 1}
                          </span>
                          <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-amber-800">
                            Phân cảnh âm thanh
                          </span>
                        </div>
                        <p className="text-xs md:text-sm text-amber-950 font-serif leading-relaxed text-justify">
                          {scene.text}
                        </p>
                        <div className="text-[10px] font-mono text-amber-800 font-bold bg-amber-900/5 px-2 py-1 rounded-md inline-block">
                          Nhân vật: ({scene.characters.join(", ") || "Không có nhân vật"})
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    id="btn-copy-script"
                    onClick={() => {
                      const fullText = scenes.map((s, idx) => `${s.text} (${s.characters.join(", ") || "Không có nhân vật"})`).join("\n\n");
                      handleCopyToClipboard(fullText, "Đã sao chép kịch bản âm thanh!");
                    }}
                    className="bg-amber-950 hover:bg-amber-900 text-[#FAF6F0] w-full py-3 rounded-xl font-semibold text-xs transition-all text-center flex items-center justify-center gap-1.5"
                  >
                    <Copy className="w-4 h-4" />
                    SAO CHÉP KỊCH BẢN ÂM THANH
                  </button>

                </div>
              </div>

              {/* RIGHT: DNA Database Profiles */}
              <div className="lg:col-span-7 space-y-4">
                <div className="bg-white rounded-2xl border-2 border-amber-900/10 p-5 shadow-sm flex flex-col justify-between h-[650px]">
                  
                  <div className="space-y-2 pb-3 border-b border-amber-900/10">
                    <h3 className="font-serif font-bold text-lg text-amber-950 flex items-center gap-1.5">
                      <Users className="w-5 h-5 text-amber-800" />
                      Hồ Sơ Đồng Nhất Hình Ảnh (DNA Database)
                    </h3>
                    <p className="text-xs text-amber-800 italic leading-relaxed">
                      Mô tả tiếng Anh chi tiết cao giúp chống lỗi sai khác khuôn diện, trang phục hay bối cảnh khi tạo ảnh AI.
                    </p>
                  </div>

                  {/* Scrollable list of DNA profiles */}
                  <div className="flex-1 overflow-y-auto custom-scrollbar my-4 pr-1 space-y-6">
                    
                    {/* Characters DNA */}
                    {dnaDb?.characters && dnaDb.characters.length > 0 && (
                      <div className="space-y-3" id="characters-dna-box">
                        <h4 className="font-serif font-bold text-amber-950 text-md flex items-center gap-1.5 border-b border-amber-900/5 pb-1">
                          <span className="text-red-700">✦</span> Character DNA
                        </h4>
                        
                        {dnaDb.characters.map((char, index) => (
                          <div key={index} className="bg-amber-900/5 border border-amber-900/10 rounded-xl p-4 space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="font-serif font-bold text-amber-950 text-sm">
                                Nhân vật: {char.name}
                              </span>
                              <button
                                id={`btn-copy-char-dna-${index}`}
                                onClick={() => handleCopyToClipboard(char.profile, `Đã sao chép ADN của ${char.name}!`)}
                                className="text-amber-950 hover:bg-amber-900/10 p-1.5 rounded-lg transition-all"
                                title="Sao chép ADN nhân vật"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            {/* Scrollable description block */}
                            <p className="text-xs font-mono text-amber-950 bg-white/70 p-3 rounded-lg border border-amber-900/5 leading-relaxed overflow-y-auto max-h-36 custom-scrollbar text-justify">
                              {char.profile}
                            </p>

                            {/* STYLE BLOCK layout */}
                            <div className="bg-amber-950 text-amber-100 p-2.5 rounded-lg border border-amber-800 text-[9px] font-mono leading-normal">
                              <div className="font-bold uppercase tracking-wider text-amber-400 mb-1">Style Block (Bắt buộc đính cuối):</div>
                              , Chinese donghua animation style, manhua, modern 2D digital art, clean line art, semi-realistic character design, cel shading mixed with soft shading, muted earth tones palette, painterly background, atmospheric lighting, ancient China setting
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Objects DNA */}
                    {dnaDb?.objects && dnaDb.objects.length > 0 && (
                      <div className="space-y-3" id="objects-dna-box">
                        <h4 className="font-serif font-bold text-amber-950 text-md flex items-center gap-1.5 border-b border-amber-900/5 pb-1">
                          <span className="text-red-700">✦</span> Object DNA (Đạo cụ)
                        </h4>
                        
                        {dnaDb.objects.map((obj, index) => (
                          <div key={index} className="bg-amber-900/5 border border-amber-900/10 rounded-xl p-4 space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="font-serif font-bold text-amber-950 text-sm">
                                Đồ vật: {obj.name}
                              </span>
                              <button
                                id={`btn-copy-obj-dna-${index}`}
                                onClick={() => handleCopyToClipboard(obj.description, `Đã sao chép ADN của ${obj.name}!`)}
                                className="text-amber-950 hover:bg-amber-900/10 p-1.5 rounded-lg transition-all"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <p className="text-xs font-mono text-amber-950 bg-white/70 p-3 rounded-lg border border-amber-900/5 leading-relaxed">
                              {obj.description}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Settings DNA */}
                    {dnaDb?.settings && dnaDb.settings.length > 0 && (
                      <div className="space-y-3" id="settings-dna-box">
                        <h4 className="font-serif font-bold text-amber-950 text-md flex items-center gap-1.5 border-b border-amber-900/5 pb-1">
                          <span className="text-red-700">✦</span> Setting DNA (Bối cảnh)
                        </h4>
                        
                        {dnaDb.settings.map((set, index) => (
                          <div key={index} className="bg-amber-900/5 border border-amber-900/10 rounded-xl p-4 space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="font-serif font-bold text-amber-950 text-sm">
                                Địa điểm: {set.name}
                              </span>
                              <button
                                id={`btn-copy-setting-dna-${index}`}
                                onClick={() => handleCopyToClipboard(set.description, `Đã sao chép ADN bối cảnh ${set.name}!`)}
                                className="text-amber-950 hover:bg-amber-900/10 p-1.5 rounded-lg transition-all"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <p className="text-xs font-mono text-amber-950 bg-white/70 p-3 rounded-lg border border-amber-900/5 leading-relaxed">
                              {set.description}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                  </div>

                  <button
                    id="btn-start-prompting"
                    onClick={handleStartPrompting}
                    className="bg-amber-950 hover:bg-amber-900 text-[#FAF6F0] w-full py-4 rounded-xl font-serif font-bold text-sm tracking-widest flex items-center justify-center gap-2 shadow-md animate-pulse"
                  >
                    <Play className="w-4 h-4 fill-current text-amber-300" />
                    TỰ ĐỘNG SẢN XUẤT PROMPT (JSON)
                  </button>

                </div>
              </div>

            </div>

          </div>
        )}

        {/* TAB 4: CHUỖI PROMPTS TỰ ĐỘNG (AUTO-CHAINING JSON PROMPT) */}
        {activeTab === "prompts" && (
          <div className="space-y-6 max-w-5xl mx-auto animate-fade-in" id="prompts-section">
            
            <div className="text-center max-w-xl mx-auto space-y-2 mb-4">
              <h2 className="font-serif text-3xl font-bold tracking-tight text-amber-950">
                Chuỗi Câu Lệnh & Thiết Kế Họa Phẩm
              </h2>
              <p className="text-amber-800 text-sm">
                Sản xuất chuỗi prompt dồi dào, đồng thời dệt nét họa cảnh tự động bằng nanoBanana 2 hoặc các mô hình tối tân, tối ưu hóa kích thước khung hình và đóng gói ZIP.
              </p>
            </div>

            {/* Chaining Progress indicator */}
            {isPrompting && promptProgress && (
              <div className="bg-amber-900 text-[#FAF6F0] p-5 rounded-2xl shadow-md border border-amber-700 space-y-3" id="prompt-progress-box">
                <div className="flex justify-between items-center text-xs font-mono uppercase tracking-wider font-bold">
                  <span className="flex items-center gap-1.5 text-amber-300 animate-pulse">
                    <RotateCw className="w-4 h-4 animate-spin" />
                    Đang tự động nhảy lượt tiếp sức (Batch Processing)...
                  </span>
                  <span>{promptProgress.current} / {promptProgress.total} Phân cảnh</span>
                </div>
                
                {/* Progress Bar */}
                <div className="w-full bg-amber-950/40 rounded-full h-3 overflow-hidden border border-amber-950">
                  <div
                    className="bg-amber-300 h-full rounded-full transition-all duration-500"
                    style={{ width: `${(promptProgress.current / promptProgress.total) * 100}%` }}
                  ></div>
                </div>
                <p className="text-xs text-amber-200 italic">
                  (Hệ thống tự động liên kết và chạy tiếp sức kết xuất 6 prompt tiếp theo đến phân cảnh cuối cùng...)
                </p>
              </div>
            )}

            {/* Image Generation Configuration Bar */}
            <div className="bg-[#FCFAF2] border-2 border-amber-900/20 p-5 rounded-2xl shadow-md space-y-4" id="image-gen-config-bar">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-4">
                  {/* Model Selector */}
                  <div className="space-y-1">
                    <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-amber-900">Chọn Họa sư</label>
                    <select
                      value={selectedModel}
                      onChange={(e) => setSelectedModel(e.target.value)}
                      className="bg-white border-2 border-amber-900/20 rounded-lg px-3 py-1.5 text-xs font-semibold text-amber-950 focus:border-amber-900 focus:outline-none shadow-sm cursor-pointer"
                    >
                      <option value="nanoBananaPro">🍌 Nano Banana Pro</option>
                      <option value="nanoBanana">🍌 Nano Banana 2</option>
                    </select>
                  </div>

                  {/* Aspect Ratio Selector */}
                  <div className="space-y-1">
                    <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-amber-900">Tỉ lệ khung hình</label>
                    <select
                      value={selectedAspectRatio}
                      onChange={(e) => setSelectedAspectRatio(e.target.value)}
                      className="bg-white border-2 border-amber-900/20 rounded-lg px-3 py-1.5 text-xs font-semibold text-amber-950 focus:border-amber-900 focus:outline-none shadow-sm cursor-pointer"
                    >
                      <option value="1:1">1:1 (Ảnh vuông / Cover)</option>
                      <option value="16:9">16:9 (Cinematic / Video ngang)</option>
                      <option value="9:16">9:16 (Shorts / TikTok dọc)</option>
                      <option value="4:3">4:3 (Classic / Minh họa card)</option>
                      <option value="3:4">3:4 (Portrait / Truyện tranh)</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {/* Generate All Images Button */}
                  <button
                    onClick={handleGenerateAllImages}
                    disabled={isGeneratingAll || promptsList.length === 0}
                    className="bg-amber-900 hover:bg-amber-800 text-[#FAF6F0] px-4 py-2.5 rounded-xl font-serif font-bold text-xs tracking-wider flex items-center gap-1.5 shadow-md transition-all cursor-pointer disabled:opacity-40"
                  >
                    {isGeneratingAll ? (
                      <>
                        <RotateCw className="w-3.5 h-3.5 animate-spin" />
                        ĐANG TẠO ({progressGeneratingAll?.current}/{progressGeneratingAll?.total})...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                        DỆT HỌA TOÀN BỘ CẢNH
                      </>
                    )}
                  </button>

                  {/* Download ZIP Button */}
                  <button
                    onClick={handleDownloadAllZip}
                    disabled={isDownloadingZip || Object.keys(generatedImages).length === 0}
                    className="bg-amber-950 hover:bg-amber-900 text-[#FAF6F0] px-4 py-2.5 rounded-xl font-serif font-bold text-xs tracking-wider flex items-center gap-1.5 shadow-md transition-all cursor-pointer disabled:opacity-40"
                  >
                    {isDownloadingZip ? (
                      <>
                        <RotateCw className="w-3.5 h-3.5 animate-spin" />
                        ĐANG NÉN TỆP...
                      </>
                    ) : (
                      <>
                        <Download className="w-3.5 h-3.5 text-emerald-300" />
                        TẢI ZIP (SỐ THỨ TỰ)
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Sequential image generator progress bar */}
              {isGeneratingAll && progressGeneratingAll && (
                <div className="bg-amber-900/5 p-3 rounded-xl border border-amber-950/10 space-y-1.5 animate-fade-in">
                  <div className="flex justify-between items-center text-[10px] font-mono font-bold text-amber-900 uppercase">
                    <span>Họa sư đang tiếp sức dệt toàn bộ kịch bản...</span>
                    <span>{progressGeneratingAll.current} / {progressGeneratingAll.total} Họa phẩm</span>
                  </div>
                  <div className="w-full bg-amber-900/10 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-amber-700 h-full rounded-full transition-all duration-300"
                      style={{ width: `${(progressGeneratingAll.current / progressGeneratingAll.total) * 100}%` }}
                    ></div>
                  </div>
                </div>
              )}
            </div>

            {/* List of generated prompts & images */}
            <div className="bg-white rounded-2xl border-2 border-amber-900/10 p-6 shadow-sm space-y-6">
              
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-amber-900/10 pb-4">
                <div className="space-y-1">
                  <h3 className="font-serif font-bold text-lg text-amber-950">
                    Danh Sách Prompt & Minh Họa Họa Phẩm
                  </h3>
                  <p className="text-xs text-amber-800 italic">
                    Hệ thống tự động liên kết các nét tả bối cảnh đồng nhất và dệt tranh chuẩn cổ phong dã sử.
                  </p>
                </div>

                <button
                  id="btn-copy-all-prompts"
                  onClick={handleCopyAllPromptsJson}
                  disabled={promptsList.length === 0}
                  className="bg-amber-950 hover:bg-amber-900 text-[#FAF6F0] px-4 py-2.5 rounded-xl font-serif font-bold text-xs tracking-wider flex items-center justify-center gap-1.5 disabled:opacity-40 shadow-md self-start sm:self-auto"
                >
                  <FileSpreadsheet className="w-4 h-4 text-amber-300" />
                  SAO CHÉP PROMPT (JSON)
                </button>
              </div>

              {promptsList.length === 0 ? (
                <div className="py-24 text-center text-amber-800 italic font-serif">
                  Chưa có prompt nào được kết xuất. Vui lòng bấm bắt đầu tại mục kịch bản!
                </div>
              ) : (
                <div className="space-y-6" id="prompts-rendered-list">
                  {promptsList.map((item, idx) => {
                    const hasImage = !!generatedImages[item.sceneIndex];
                    const isGenerating = !!isGeneratingSingle[item.sceneIndex];
                    const imageUrl = generatedImages[item.sceneIndex];

                    return (
                      <div
                        key={idx}
                        id={`prompt-item-${idx}`}
                        className="bg-[#FAF6F0]/40 border-2 border-amber-900/5 rounded-2xl p-5 hover:border-amber-900/15 transition-all shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-6"
                      >
                        {/* Prompt and Description block (Left 7 Columns) */}
                        <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="bg-amber-950 text-[#FAF6F0] px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider">
                                Phân cảnh {item.sceneIndex}
                              </span>

                              <button
                                id={`btn-copy-prompt-${idx}`}
                                onClick={() => handleCopyToClipboard(item.prompt, `Đã sao chép prompt cảnh ${item.sceneIndex}!`)}
                                className="text-amber-950 hover:bg-amber-900/10 px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 transition-all cursor-pointer"
                              >
                                <Copy className="w-3.5 h-3.5 text-amber-900" />
                                Sao chép prompt
                              </button>
                            </div>

                            {/* Display formatted prompt */}
                            <textarea
                              id={`prompt-textarea-${idx}`}
                              value={item.prompt}
                              onChange={(e) => handleUpdatePrompt(item.sceneIndex, e.target.value)}
                              rows={6}
                              className="w-full bg-amber-950 text-amber-100 p-4 rounded-xl font-mono text-xs leading-relaxed custom-scrollbar border border-amber-900 shadow-inner focus:outline-none focus:ring-2 focus:ring-amber-800/40 resize-y"
                              placeholder="Nhập prompt sáng tác cho phân cảnh..."
                            />
                          </div>

                          {/* Quick info context */}
                          <div className="bg-amber-900/5 px-3 py-2 rounded-lg border border-amber-900/10 text-[11px] text-amber-900 font-serif leading-relaxed italic">
                            💡 Prompt gồm 11 phần tối ưu đồng nhất diện mạo nhân vật & bối cảnh truyền cổ phong.
                          </div>
                        </div>

                        {/* Image workspace block (Right 5 Columns) */}
                        <div className="lg:col-span-5 flex flex-col justify-center min-h-[220px]">
                          {isGenerating ? (
                            /* Generating Loader state */
                            <div className={`bg-[#FAF6F0] border-2 border-dashed border-amber-900/30 rounded-2xl flex flex-col items-center justify-center p-6 text-center space-y-3 w-full ${getAspectClass(selectedAspectRatio)}`}>
                              <RotateCw className="w-10 h-10 text-amber-900 animate-spin" />
                              <div className="space-y-1">
                                <p className="font-serif font-bold text-amber-950 text-sm animate-pulse">Họa sư đang múa bút dệt tranh...</p>
                                <p className="text-[10px] font-mono font-bold uppercase text-amber-800 tracking-wider">Mô hình: {selectedModel === "nanoBananaPro" ? "🍌 Nano Banana Pro" : "🍌 Nano Banana 2"}</p>
                              </div>
                            </div>
                          ) : hasImage ? (
                            /* Generated Image state */
                            <div className="space-y-3">
                              <div className={`relative group bg-[#FAF6F0] rounded-2xl p-1.5 border-4 border-amber-900/30 shadow-md overflow-hidden flex items-center justify-center w-full ${getAspectClass(imageAspectRatios[item.sceneIndex] || selectedAspectRatio)}`}>
                                {loadingImages[item.sceneIndex] && (
                                  <div className="absolute inset-0 bg-[#FAF6F0] flex flex-col items-center justify-center p-6 text-center space-y-3 z-10">
                                    <RotateCw className="w-8 h-8 text-amber-900 animate-spin" />
                                    <div className="space-y-1">
                                      <p className="font-serif font-bold text-amber-950 text-xs animate-pulse">Họa sư đang dệt tranh...</p>
                                      <p className="text-[9px] font-mono font-bold uppercase text-amber-800 tracking-wider">Mô hình: {selectedModel === "nanoBananaPro" ? "🍌 Nano Banana Pro" : "🍌 Nano Banana 2"}</p>
                                    </div>
                                  </div>
                                )}
                                <img
                                  src={imageUrl}
                                  alt={`Minh họa phân cảnh ${item.sceneIndex}`}
                                  referrerPolicy="no-referrer"
                                  onLoad={() => setLoadingImages((prev) => ({ ...prev, [item.sceneIndex]: false }))}
                                  onError={() => setLoadingImages((prev) => ({ ...prev, [item.sceneIndex]: false }))}
                                  className="w-full h-full object-cover rounded-xl shadow-inner group-hover:scale-102 transition-all duration-500"
                                />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                                  <button
                                    onClick={() => handleDownloadSingleImage(item.sceneIndex)}
                                    className="bg-[#FAF6F0] text-amber-950 hover:bg-white p-3 rounded-xl shadow-lg transition-transform hover:scale-110 cursor-pointer"
                                    title="Tải ảnh này về máy"
                                  >
                                    <Download className="w-5 h-5 text-amber-900" />
                                  </button>
                                  <button
                                    onClick={() => handleGenerateSingleImage(item.sceneIndex, item.prompt)}
                                    className="bg-amber-950 text-[#FAF6F0] hover:bg-amber-900 p-3 rounded-xl shadow-lg transition-transform hover:scale-110 cursor-pointer"
                                    title="Vẽ lại bức ảnh mới"
                                  >
                                    <RotateCw className="w-5 h-5 text-amber-300" />
                                  </button>
                                </div>
                              </div>

                              <div className="flex items-center justify-between text-[11px] font-mono font-bold text-amber-900 px-1">
                                <span>Tỉ lệ: {imageAspectRatios[item.sceneIndex] || selectedAspectRatio}</span>
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => handleDownloadSingleImage(item.sceneIndex)}
                                    className="text-amber-950 hover:text-amber-800 underline flex items-center gap-0.5 cursor-pointer"
                                  >
                                    Tải ảnh về
                                  </button>
                                  <span className="text-amber-900/30">|</span>
                                  <button
                                    onClick={() => handleGenerateSingleImage(item.sceneIndex, item.prompt)}
                                    className="text-amber-950 hover:text-amber-800 underline flex items-center gap-0.5 cursor-pointer"
                                  >
                                    Vẽ lại
                                  </button>
                                </div>
                              </div>
                            </div>
                          ) : (
                            /* Empty Placeholder state before generation */
                            <div className={`bg-[#FAF6F0] border-2 border-dashed border-amber-900/20 hover:border-amber-900/40 rounded-2xl flex flex-col items-center justify-center p-6 text-center space-y-4 w-full transition-colors ${getAspectClass(selectedAspectRatio)}`}>
                              <div className="bg-amber-900/5 p-4 rounded-full border border-amber-900/10">
                                <ImageIcon className="w-8 h-8 text-amber-900/40" />
                              </div>
                              <div className="space-y-1 px-4">
                                <p className="font-serif font-bold text-amber-950 text-xs">Phân cảnh chưa có bức họa minh họa</p>
                                <p className="text-[10px] text-amber-800">Bấm nút bên dưới để dệt họa phẩm riêng cho cảnh này</p>
                              </div>
                              <button
                                onClick={() => handleGenerateSingleImage(item.sceneIndex, item.prompt)}
                                className="bg-amber-950 hover:bg-amber-900 text-[#FAF6F0] px-4 py-2 rounded-xl text-xs font-serif font-bold tracking-wider shadow-sm transition-all cursor-pointer flex items-center gap-1"
                              >
                                <ImageDown className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                                DỆT HỌA CẢNH
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

            </div>

          </div>
        )}

        {/* TAB 5: TỦ SÁCH BẢN THẢO & OPTIMIZER YOUTUBE */}
        {activeTab === "library" && (
          <div className="space-y-6 animate-fade-in" id="library-section">
            
            <div className="text-center max-w-xl mx-auto space-y-2 mb-4">
              <h2 className="font-serif text-3xl font-bold tracking-tight text-amber-950">
                Tủ Sách Bản Thảo & Tối Ưu YouTube
              </h2>
              <p className="text-amber-800 text-sm">
                Lưu trữ lịch sử sáng tác của phiên. Lựa chọn chính xác 2 câu chuyện bất kỳ từ tủ sách để tự động biên soạn mô tả video tối ưu chuẩn SEO.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* LEFT: Manuscripts list with checkboxes */}
              <div className="lg:col-span-5 space-y-4">
                <div className="bg-white rounded-2xl border-2 border-amber-900/10 p-5 shadow-sm flex flex-col justify-between h-[650px]">
                  
                  <div className="space-y-2 pb-3 border-b border-amber-900/10">
                    <h3 className="font-serif font-bold text-lg text-amber-950 flex items-center gap-1.5">
                      <BookMarked className="w-5 h-5 text-amber-800" />
                      Tủ Sách Phiên Làm Việc
                    </h3>
                    <p className="text-xs text-amber-800 italic leading-relaxed">
                      Chọn chính xác 2 tác phẩm (Hiện đã chọn: {selectedManuscriptIds.length}/2) để kết nối ý tưởng viết mô tả chung.
                    </p>
                  </div>

                  {/* Scrollable list of stories completed */}
                  <div className="flex-1 overflow-y-auto custom-scrollbar my-4 pr-1 space-y-3">
                    {manuscripts.length === 0 ? (
                      <div className="py-24 text-center text-amber-800 italic font-serif">
                        Tủ sách trống rỗng. Hãy chọn một chủ đề dã sử và tiến hành sáng tác!
                      </div>
                    ) : (
                      manuscripts.map((item) => {
                        const isSelected = selectedManuscriptIds.includes(item.id);
                        return (
                          <div
                            key={item.id}
                            id={`manuscript-card-${item.id}`}
                            onClick={() => handleSelectManuscript(item.id)}
                            className={`relative cursor-pointer rounded-xl border-2 p-4 flex items-center gap-3 transition-all ${
                              isSelected
                                ? "bg-amber-950/5 border-amber-900 shadow-sm"
                                : "bg-[#FAF6F0]/40 border-amber-900/10 hover:border-amber-900/20"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isSelected}
                              id={`manuscript-checkbox-${item.id}`}
                              onChange={() => {}} // handled by parent click
                              className="accent-amber-900 w-4 h-4 rounded text-amber-900 shrink-0 cursor-pointer"
                            />
                            
                            <div className="space-y-1 overflow-hidden">
                              <h4 className="font-serif font-bold text-sm text-amber-950 truncate">
                                {item.title}
                              </h4>
                              <div className="flex items-center gap-2 text-[10px] font-mono text-amber-800 font-bold">
                                <span>{item.genre}</span>
                                <span>•</span>
                                <span>{item.createdAt}</span>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* YouTube writer trigger button */}
                  <button
                    id="btn-generate-youtube"
                    onClick={handleGenerateYoutubeDesc}
                    disabled={selectedManuscriptIds.length !== 2 || isGeneratingYoutube}
                    className="bg-amber-950 hover:bg-amber-900 text-[#FAF6F0] w-full py-4 rounded-xl font-serif font-bold text-sm tracking-wide disabled:opacity-45 shadow-md flex items-center justify-center gap-2"
                  >
                    <Tv className={`w-4 h-4 ${isGeneratingYoutube ? 'animate-bounce' : ''}`} />
                    {isGeneratingYoutube ? "ĐANG VIẾT MÔ TẢ SEO..." : "VIẾT MÔ TẢ CHUNG CHO 2 TRUYỆN"}
                  </button>

                </div>
              </div>

              {/* RIGHT: Compiled YouTube Description output */}
              <div className="lg:col-span-7 space-y-4">
                <div className="bg-white rounded-2xl border-2 border-amber-900/10 p-5 shadow-sm flex flex-col justify-between h-[650px]">
                  
                  <div className="space-y-2 pb-3 border-b border-amber-900/10">
                    <h3 className="font-serif font-bold text-lg text-amber-950 flex items-center gap-1.5">
                      <Tv className="w-5 h-5 text-amber-800" />
                      Mô Tả Video YouTube SEO Hoàn Chỉnh
                    </h3>
                    <p className="text-xs text-amber-800 italic leading-relaxed">
                      Tiêu đề hoa dồn dập kịch tính, tóm tắt lửng lơ gây tò mò, cảnh báo bản quyền và 15 hashtags.
                    </p>
                  </div>

                  {/* Scrollable output window with copy box */}
                  <div className="flex-1 overflow-y-auto custom-scrollbar my-4 pr-1">
                    {isGeneratingYoutube ? (
                      <div className="py-36 text-center space-y-3">
                        <RotateCw className="w-8 h-8 text-amber-900 animate-spin mx-auto" />
                        <p className="font-serif font-medium text-amber-800 animate-pulse">
                          Chuyên gia SEO đang lắng đọng và đóng vai tối ưu hóa mô tả...
                        </p>
                      </div>
                    ) : !youtubeDesc ? (
                      <div className="py-32 text-center text-amber-800 italic font-serif flex flex-col items-center justify-center gap-2">
                        <AlertCircle className="w-8 h-8 text-amber-800/60" />
                        <span>Hãy chọn đúng 2 tác phẩm bên trái và bấm kích hoạt lệnh gọi biên soạn!</span>
                      </div>
                    ) : (
                      <div className="bg-[#FAF6F0]/70 border border-amber-900/10 p-5 rounded-xl font-mono text-xs leading-relaxed text-amber-950 whitespace-pre-wrap select-text selection:bg-amber-900 selection:text-[#FAF6F0]" id="youtube-desc-container">
                        {youtubeDesc}
                      </div>
                    )}
                  </div>

                  <button
                    id="btn-copy-youtube"
                    onClick={() => handleCopyToClipboard(youtubeDesc, "Đã sao chép mô tả YouTube SEO!")}
                    disabled={!youtubeDesc}
                    className="bg-amber-950 hover:bg-amber-900 text-[#FAF6F0] w-full py-4 rounded-xl font-semibold text-xs tracking-wider disabled:opacity-40 shadow-sm flex items-center justify-center gap-2"
                  >
                    <Copy className="w-4 h-4" />
                    SAO CHÉP MÔ TẢ YOUTUBE (ONE-TOUCH COPY)
                  </button>

                </div>
              </div>

            </div>

          </div>
        )}

      </main>

      {/* Aesthetic Footer spacer */}
      <footer className="border-t-2 border-amber-900/10 bg-[#FAF6F0] py-6 px-4 mt-12" id="app-footer-note">
        <div className="max-w-7xl mx-auto text-center text-xs text-amber-800/70 font-serif space-y-1">
          <p>Tác phẩm được bảo hộ bản quyền bởi Cơ Chế Sáng Tác Cổ Phong & Tự Động Hóa Prompt.</p>
          <p className="font-mono">Chạy ổn định trên Môi trường Sandboxed IFrame AI Studio • 2026</p>
        </div>
      </footer>

      {/* Google Gemini Login Modal Overlay */}
      {showLoginModal && (
        <div className="fixed inset-0 bg-[#3a2512]/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in" id="login-modal-overlay">
          <div className="bg-[#FAF6F0] rounded-2xl border-4 border-amber-900 max-w-lg w-full shadow-2xl overflow-hidden p-6 md:p-8 space-y-6" id="login-modal-box">
            <div className="flex items-center justify-between border-b border-amber-900/10 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="bg-amber-900 text-[#FAF6F0] p-2 rounded-lg">
                  <Sparkles className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-lg md:text-xl text-amber-950">Đăng Nhập Tài Khoản Gemini</h3>
                  <p className="text-[10px] font-mono font-bold text-amber-800 uppercase tracking-wide">Google AI Studio Credentials</p>
                </div>
              </div>
              <button 
                onClick={() => setShowLoginModal(false)}
                className="text-amber-800 hover:text-red-700 font-bold text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs md:text-sm leading-relaxed text-amber-900">
              <p className="font-serif italic text-[#633a11]">
                Để vượt qua các hạn chế và lỗi nghẽn lưu lượng (Rate Limits, Quota Exceeded) của máy chủ dùng chung, bạn có thể đăng nhập tài khoản Gemini của riêng bạn hoàn toàn miễn phí chỉ với 2 bước cực kỳ đơn giản:
              </p>

              <div className="bg-amber-900/5 p-4 rounded-xl border border-amber-950/10 space-y-3 font-serif">
                <div className="flex items-start gap-2">
                  <span className="bg-amber-900 text-[#FAF6F0] text-[10px] font-bold px-1.5 py-0.5 rounded-full mt-0.5 shrink-0">1</span>
                  <div>
                    <span className="font-bold">Nhận mã khóa API chính chủ miễn phí:</span>
                    <p className="text-xs text-amber-800 mt-1">
                      Nhấp vào nút liên kết bên dưới để đăng nhập Google và nhận khóa API Gemini cá nhân của bạn trong 5 giây:
                    </p>
                    <a 
                      href="https://aistudio.google.com/app/apikey" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 bg-amber-900 hover:bg-amber-800 text-[#FAF6F0] font-sans font-bold text-xs px-3.5 py-2 rounded-lg mt-2 shadow transition-all cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                      Lấy API Key Miễn Phí Tại Google AI Studio ↗
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-2 pt-2 border-t border-amber-900/10">
                  <span className="bg-amber-900 text-[#FAF6F0] text-[10px] font-bold px-1.5 py-0.5 rounded-full mt-0.5 shrink-0">2</span>
                  <div className="w-full">
                    <span className="font-bold">Dán khóa API vừa lấy vào ô bên dưới:</span>
                    <form onSubmit={handleLoginSubmit} className="space-y-3 mt-2 w-full">
                      <input
                        type="password"
                        value={inputApiKey}
                        onChange={(e) => setInputApiKey(e.target.value)}
                        placeholder="Dán mã khóa API của bạn tại đây (Bắt đầu bằng AIzaSy...)"
                        className="w-full bg-white border-2 border-amber-900/30 rounded-lg p-2.5 font-mono text-xs focus:border-amber-900 focus:outline-none placeholder:text-amber-900/30 text-amber-950 shadow-inner animate-pulse focus:animate-none"
                      />

                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="chk-remember"
                          checked={rememberLogin}
                          onChange={(e) => setRememberLogin(e.target.checked)}
                          className="accent-amber-900 w-4 h-4 rounded text-amber-900 cursor-pointer"
                        />
                        <label htmlFor="chk-remember" className="text-xs font-semibold text-amber-950 select-none cursor-pointer">
                          Tự động đăng nhập cho những lần sau (Lưu cục bộ thiết bị)
                        </label>
                      </div>

                      <div className="flex justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setShowLoginModal(false)}
                          className="bg-amber-900/10 hover:bg-amber-900/15 text-amber-900 font-bold px-4 py-2 rounded-lg text-xs cursor-pointer transition-colors"
                        >
                          Hủy bỏ
                        </button>
                        <button
                          type="submit"
                          className="bg-amber-950 hover:bg-amber-900 text-[#FAF6F0] font-bold px-5 py-2 rounded-lg text-xs shadow-md cursor-pointer transition-all flex items-center gap-1.5"
                        >
                          <Check className="w-3.5 h-3.5 text-emerald-300" />
                          Xác nhận & Kết nối
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
