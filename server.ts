import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
app.use(express.json({ limit: "50mb" }));

const PORT = 3000;

let aiClient: GoogleGenAI | null = null;

function getAI(customApiKey?: string): GoogleGenAI {
  if (customApiKey) {
    return new GoogleGenAI({
      apiKey: customApiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build-user",
        },
      },
    });
  }
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

/**
 * Executes a Gemini content generation with retries (exponential backoff) on 503/429/High Demand.
 * If all 3 retries fail, or if a quota limit error is detected immediately, it activates a failover chain
 * trying gemini-3.1-flash-lite and then gemini-flash-latest.
 */
async function callGeminiWithRetry(
  contents: any,
  config: any,
  primaryModel: string = "gemini-3.5-flash",
  customApiKey?: string
): Promise<any> {
  const ai = getAI(customApiKey);
  let delay = 1000;

  // Reusable helper to run the fallback chain
  const runFallbackChain = async (originalError: any): Promise<any> => {
    console.log("Activating failover chain...");
    
    // Fallback 1: gemini-3.1-flash-lite
    try {
      console.log("Attempting fallback 1 to 'gemini-3.1-flash-lite'...");
      const fbConfig = { ...config };
      // gemini-3.1-flash-lite has a lower default thinking config, we can safely pass original config
      const fallbackResponse1 = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents,
        config: fbConfig,
      });
      console.log("Fallback 1 to 'gemini-3.1-flash-lite' succeeded!");
      return fallbackResponse1;
    } catch (fbError1: any) {
      console.error("Fallback 1 ('gemini-3.1-flash-lite') failed:", fbError1.message || fbError1);
      
      // Fallback 2: gemini-flash-latest
      try {
        console.log("Attempting fallback 2 to 'gemini-flash-latest'...");
        const fallbackResponse2 = await ai.models.generateContent({
          model: "gemini-flash-latest",
          contents,
          config,
        });
        console.log("Fallback 2 to 'gemini-flash-latest' succeeded!");
        return fallbackResponse2;
      } catch (fbError2: any) {
        console.error("Fallback 2 ('gemini-flash-latest') failed:", fbError2.message || fbError2);
        throw new Error(
          `Cả mô hình chính và mô hình dự phòng đều thất bại do quá hạn mức (quota) hoặc lỗi kết nối từ Google API. Chi tiết lỗi: ${
            fbError2.message || fbError2
          }`
        );
      }
    }
  };

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: primaryModel,
        contents,
        config,
      });
      return response;
    } catch (error: any) {
      console.error(`[Gemini Attempt ${attempt}] Error:`, error.message || error);
      
      const errorMessage = (error.message || "").toLowerCase();
      const isQuotaExceeded =
        errorMessage.includes("quota") ||
        errorMessage.includes("exceeded your current plan") ||
        errorMessage.includes("billing details") ||
        errorMessage.includes("limit: 20") ||
        errorMessage.includes("resource_exhausted") ||
        error.status === 429;

      if (isQuotaExceeded) {
        console.log("Quota exceeded error detected. Transitioning to fallback chain immediately to prevent timeout...");
        return await runFallbackChain(error);
      }

      const isRetryable =
        error.status === 503 ||
        errorMessage.includes("503") ||
        errorMessage.includes("overloaded") ||
        errorMessage.includes("demand") ||
        errorMessage.includes("resource exhausted");

      if (isRetryable && attempt < 3) {
        console.log(`Retryable error detected. Waiting ${delay}ms before attempt ${attempt + 1}...`);
        await new Promise((resolve) => setTimeout(resolve, delay));
        delay *= 2;
      } else {
        // Last attempt failed or not retryable: try fallback
        return await runFallbackChain(error);
      }
    }
  }
}

// Default list of 20 themes for each genre
const DEFAULT_THEMES = {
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
    { id: "tl2", title: "Lòng đố kỵ dưới mái ngói đỏ", genre: "Tâm lý xã hội", brief: "Hành trình trượt dài trong thù hận của trưởng tử dòng họ lớn khi thấy hiền tài xuất chúng của thứ tử được trọng dụng." },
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

// API Endpoint to generate 20 new topics based on genre and excluding already seen topics
app.post("/api/generate-themes", async (req, res) => {
  try {
    const { genre, excludeTitles } = req.body;
    const customApiKey = req.headers["x-gemini-api-key"] as string | undefined;
    if (!genre || (genre !== "Nhân quả" && genre !== "Tâm lý xã hội")) {
      return res.status(400).json({ error: "Thể loại không hợp lệ" });
    }

    const prompt = `Bạn là một nhà biên kịch và chuyên gia văn học dân gian cổ phong xuất chúng.
Hãy tạo ra đúng 20 chủ đề truyện hoàn toàn mới thuộc thể loại "${genre}".
Yêu cầu bắt buộc về tiêu đề:
- Tiêu đề phải súc tích, nhã nhặn, có chiều sâu triết lý hoài cổ, mang đậm âm hưởng văn học cổ phong dã sử hoặc dân gian Việt Nam.
- Ví dụ mẫu đạt chuẩn: "Của đi phúc đến", "Lời thề dưới cầu đá", "Tâm thiện sinh phúc tướng", "Đức hạnh quý hơn vàng", "Trả nợ ân tình".
- TUYỆT ĐỐI CẤM: Đặt tiêu đề dài dòng, sử dụng ngôn ngữ hiện đại, giật gân, rùng rợn, hoặc mang tính hù dọa rẻ tiền.

Yêu cầu loại trừ trùng lặp:
- KHÔNG ĐƯỢC tạo ra bất kỳ tiêu đề nào nằm trong danh sách loại trừ sau đây:
[${(excludeTitles || []).join(", ")}]

Đầu ra bắt buộc phải tuân thủ cấu trúc JSON mảng chứa 20 đối tượng, mỗi đối tượng có các trường:
- "title": tiêu đề cổ phong nhã nhặn.
- "genre": "${genre}".
- "brief": tóm tắt cốt truyện ngắn gọn, súc tích trong 1-2 câu tiếng Việt giàu cảm xúc.`;

    const response = await callGeminiWithRetry(
      prompt,
      {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "Tiêu đề cổ phong súc tích, nhã nhặn, giàu chiều sâu triết lý" },
              genre: { type: Type.STRING, description: "Phải chính xác là thể loại được truyền vào" },
              brief: { type: Type.STRING, description: "Mô tả ngắn cốt truyện dã sử hoặc dân gian dài 1-2 câu tiếng Việt dạt dào cảm xúc" },
            },
            required: ["title", "genre", "brief"],
          },
        },
      },
      "gemini-3.5-flash",
      customApiKey
    );

    const data = JSON.parse(response.text.trim());
    return res.json({ themes: data });
  } catch (error: any) {
    console.error("Error generating themes:", error);
    return res.status(500).json({ error: error.message || "Không thể tạo chủ đề lúc này" });
  }
});

// API Endpoint to compose the complete story (3000 - 3500 words)
app.post("/api/compose-story", async (req, res) => {
  try {
    const { title, genre } = req.body;
    const customApiKey = req.headers["x-gemini-api-key"] as string | undefined;
    if (!title || !genre) {
      return res.status(400).json({ error: "Tiêu đề và Thể loại là bắt buộc" });
    }

    const systemInstruction = `Bạn là một Đại Văn Hào Cổ Phong lỗi lạc, am tường triết lý nhân sinh dã sử và văn học dân gian cổ phong của Việt Nam. Tác phẩm của bạn có sức lay động lòng người sâu sắc, văn phong điềm tĩnh, hào sảng nhưng chứa đựng xúc cảm mộc mạc và triết lý uyên thâm.

Hãy viết một tác phẩm văn học cổ phong trọn vẹn dựa trên tiêu đề: "${title}" (Thể loại: ${genre}).

CÁC NGUYÊN TẮC SÁNG TÁC SỐNG CÒN BẮT BUỘC TUÂN THỦ:
1. ĐỘ DÀI: Câu chuyện bắt buộc phải cực kỳ dài rộng, sâu sắc và chi tiết, đảm bảo đủ độ dài nội dung từ 3000 đến 3500 từ tiếng Việt. Hãy kéo dài mạch chuyện bằng các chi tiết tả cảnh, tả tâm lý nhân vật dồn nén cực kỳ tỉ mỉ, các cuộc đối thoại tự nhiên, khắc họa rõ nét đời sống sinh hoạt xưa. Tuyệt đối không viết tóm tắt hoặc kết thúc vội vàng.
2. HOOK MỞ ĐẦU SẮC BÉN & ĐỘC BẢN: Mở đầu bằng 2-3 câu triết lý nhân sinh sâu sắc, dùng phép ẩn dụ điện ảnh mạnh mẽ để giữ chân người đọc trong 15 giây đầu tiên. CẤM SỬ DỤNG cụm từ rập khuôn: "Cổ nhân thường có câu...", "Người xưa răn dạy...", "Ở đời phàm là...", "Kính thưa quý vị". Phải viết câu khẳng định đanh thép (Ví dụ: "Lòng tham tựa như chén thuốc độc bọc đường...").
3. KỸ THUẬT KỂ CHUYỆN ĐIỆN ẢNH (SHOW, DON'T TELL): Miêu tả tỉ mỉ biến đổi của không gian, thời tiết, âm thanh, xúc giác bằng đa giác quan (tiếng nước chảy xiết gầm rú, cái lạnh thấu xương, ngón tay khẽ run rẩy trong mưa...). Dùng ngoại cảnh để tả cảnh ngụ tình phản chiếu thế giới nội tâm sâu kín của nhân vật.
4. ĐẨY CAO TRÀO LÊN TỘT ĐỈNH (CLIMAX): Khúc giữa truyện bắt buộc phải có biến cố lớn (ranh giới sinh tử, thiên tai hung hãn tột cùng, hoặc oan sai cùng cực) đẩy nhân vật thiện lương vào bước đường cùng nghẹt thở. Người tốt phải đánh đổi bằng sự hy sinh to lớn.
5. NHÂN QUẢ VỠ ÒA & THỎA MÃN (CATHARSIS / PLOT TWIST): Khoảnh khắc quả báo ập đến kẻ ác và phước báo đến with người hiền phải thật hoành tráng, bất ngờ, lật ngược tình thế khiến người đọc nổi da gà hoặc rơi nước mắt thỏa mãn. Kẻ ác chịu cái kết bi đát đúng với tội lỗi của mình. TUYỆT ĐỐI CẤM rao giảng đạo lý khô khan ở cuối truyện, hãy để dư vị tự nhiên lắng đọng.
6. TỪ VỰNG CỔ PHONG CHUẨN BỐI CẢNH: Tuyệt đối không dùng từ Hán Việt hiện đại, từ lóng mạng hay khái niệm thế kỷ 20-21. BẮT BUỘC DÙNG các từ: "kinh thành/tràng an", "quan nha/công đường/phủ doãn", "nén bạc/quan tiền", "khách điếm/tửu lầu", "phu xe/tiểu nhị/gia din", "lang băm/đại phu"... kết hợp từ ngữ dân gian mộc mạc (bến đò, mái tranh, sập gụ, chiếu hoa).
7. NHỊP ĐIỆU AUDIO (VOICE-OFF): Văn phong hoài cổ, dùng many từ láy, từ gợi hình. Câu dài ngắn đan xen nhịp nhàng để tạo độ "ngân" truyền cảm cảm xúc dạt dào.
8. OUTRO SÂU LẮNG & KÊU GỌI TỰ NHIÊN: Đúc kết đạo lý nhẹ nhàng, chữa lành lòng người. Kêu gọi tương tác tinh tế ở dòng cuối cùng dạng: "Khép lại trang truyện nhỏ... Nếu tin vào luật nhân quả, xin lưu lại một lượt theo dõi...".
9. GIAO THỨC CHỐNG AI: Phá vỡ cấu trúc 3 phần rập khuôn. CẤM DÙNG các từ nối máy móc: "Hơn nữa", "Ngoài ra", "Bên cạnh đó", "Kết quả là", "Tóm lại". Nối các đoạn bằng hành động cụ thể hoặc sự chuyển biến của cảnh vật thiên nhiên. Cá tính hóa nhân vật bằng các thói quen nhỏ, nỗi sợ thầm kín.`;

    const response = await callGeminiWithRetry(
      `Hãy viết câu chuyện cổ phong cực kỳ đồ sộ có độ dài tối thiểu 3000 từ và tối đa 3500 từ cho tiêu đề "${title}". Chú ý phân bổ cốt truyện chậm rãi, tả cảnh sắc thiên nhiên cực kỳ chi tiết, khắc họa đời sống nhân vật thật tỉ mỉ để đạt đủ độ dài tối thiểu từ 3000 đến 3500 từ tiếng Việt.`,
      {
        systemInstruction,
        temperature: 0.85,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            story: { type: Type.STRING, description: "Nội dung truyện cổ phong dã sử giàu tính nhân quả triết lý hoài cổ, bắt buộc dài từ 3000 đến 3500 từ tiếng Việt" }
          },
          required: ["title", "story"]
        }
      },
      "gemini-3.5-flash",
      customApiKey
    );

    const result = JSON.parse(response.text.trim());
    return res.json(result);
  } catch (error: any) {
    console.error("Error composing story:", error);
    return res.status(500).json({ error: error.message || "Lỗi khi sáng tác tác phẩm cổ phong" });
  }
});

// API Endpoint to split story into grouped scenes and generate Character - Object - Setting DNA
app.post("/api/process-audio-script", async (req, res) => {
  try {
    const { story } = req.body;
    const customApiKey = req.headers["x-gemini-api-key"] as string | undefined;
    if (!story) {
      return res.status(400).json({ error: "Story content is required" });
    }

    // Helper functions for programmatic, 100% loss-free splitting
    function splitIntoSentences(text: string): string[] {
      const matches = text.match(/[^.!?]+(?:[.!?]+)?/g);
      if (!matches) return [text];
      return matches.map(s => s.trim()).filter(s => s.length > 0);
    }

    function splitByWords(text: string, maxLen: number): string[] {
      const words = text.split(/\s+/);
      const results: string[] = [];
      let current = "";
      for (const word of words) {
        if (current.length + word.length + 1 <= maxLen) {
          current = current ? current + " " + word : word;
        } else {
          if (current) {
            results.push(current);
          }
          current = word;
        }
      }
      if (current) {
        results.push(current);
      }
      return results;
    }

    function splitSentenceIfTooLong(sentence: string, maxLen: number): string[] {
      if (sentence.length <= maxLen) {
        return [sentence];
      }
      const matches = sentence.match(/[^,;:]+(?:[,;:]+)?/g);
      if (!matches) {
        return splitByWords(sentence, maxLen);
      }
      
      const results: string[] = [];
      let current = "";
      for (const part of matches) {
        const trimmedPart = part.trim();
        if (!trimmedPart) continue;
        
        if (current.length + trimmedPart.length + 1 <= maxLen) {
          current = current ? current + " " + trimmedPart : trimmedPart;
        } else {
          if (current) {
            results.push(current);
          }
          if (trimmedPart.length <= maxLen) {
            current = trimmedPart;
          } else {
            const subParts = splitByWords(trimmedPart, maxLen);
            for (const sp of subParts) {
              if (current.length + sp.length + 1 <= maxLen) {
                current = current ? current + " " + sp : sp;
              } else {
                if (current) {
                  results.push(current);
                }
                current = sp;
              }
            }
          }
        }
      }
      if (current) {
        results.push(current);
      }
      return results;
    }

    // Split story into scenes under 240 chars to ensure safety margin under 250
    const sentences = splitIntoSentences(story);
    const preSplitScenes: string[] = [];
    let currentScene = "";

    for (const sentence of sentences) {
      const pieces = splitSentenceIfTooLong(sentence, 230);
      for (const piece of pieces) {
        if (currentScene.length + piece.length + 1 <= 240) {
          currentScene = currentScene ? currentScene + " " + piece : piece;
        } else {
          if (currentScene) {
            preSplitScenes.push(currentScene);
          }
          currentScene = piece;
        }
      }
    }
    if (currentScene) {
      preSplitScenes.push(currentScene);
    }

    // Format numbered scenes for Gemini analysis
    const scenesListText = preSplitScenes.map((text, idx) => `Phân cảnh ${idx}: "${text}"`).join("\n");

    const systemInstruction = `Bạn là biên tập viên kịch bản âm thanh và thiết kế mỹ thuật trò chơi cổ phong cao cấp.
Nhiệm vụ của bạn là đọc kỹ câu chuyện cổ phong cùng danh sách các phân cảnh (đã được cắt nhỏ sẵn để đảm bảo độ bảo toàn văn bản 100%) và thực hiện các nhiệm vụ sau:

PHẦN A: ĐỊNH VỊ NHÂN VẬT CHO TỪNG PHÂN CẢNH
Với mỗi phân cảnh được liệt kê trong danh sách đầu vào, hãy xác định chính xác danh sách tên các nhân vật xuất hiện hoạt động trong phân cảnh đó.

PHẦN B: HỒ SƠ ADN ĐỒNG NHẤT HÌNH ẢNH (CHARACTER - OBJECT - SETTING DNA) - VIẾT BẰNG TIẾNG ANH CHUYÊN SÂU
Rà soát toàn bộ các phân cảnh và thiết lập hồ sơ ADN bằng TIẾNG ANH:
1. Quy chuẩn ADN Nhân Vật (Character DNA):
Mô tả chi tiết bằng tiếng Anh (Tối thiểu 250 từ cho mỗi nhân vật quan trọng) chỉ rõ:
- Face: Eye color, shape, expression, nose bridge, lips, jawline, beard/facial hair, hair style, color, accessories.
- Body: Height, build, skin complexion.
- Clothing: From head to toe (inner/outer robes, materials like rough linen/silk, state of wear like torn/pristine).
- STYLE BLOCK (BẮT BUỘC DÁN KHÔNG THAY ĐỔI Ở CUỐI MỖI PROFILE - KHÔNG CHỈNH SỬA):
" , Chinese donghua animation style, manhua, modern 2D digital art, clean line art, semi-realistic character design, cel shading mixed with soft shading, muted earth tones palette, painterly background, atmospheric lighting, ancient China setting"

2. Quy chuẩn ADN Đồ Vật (Object DNA):
Phác thảo chi tiết bằng tiếng Anh về chất liệu (material), màu sắc, dấu vết thời gian hao mòn, đặc điểm độc bản của đạo cụ chính.

3. Quy chuẩn ADN Bối Cảnh (Setting DNA):
Mô tả tiếng Anh chi tiết về ánh sáng, thời gian, bầu không khí điện ảnh, kiến trúc, cây cối, bài trí nội thất của các bối cảnh chính xuất hiện trong câu chuyện.`;

    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        sceneCharacters: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              sceneIndex: { type: Type.INTEGER, description: "Chỉ số phân cảnh (0-indexed) tương ứng với danh sách" },
              characters: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Danh sách tên các nhân vật xuất hiện/hoạt động" }
            },
            required: ["sceneIndex", "characters"]
          },
          description: "Mảng gán nhân vật cho từng phân cảnh theo chỉ số index"
        },
        dna: {
          type: Type.OBJECT,
          properties: {
            characters: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING, description: "Tên nhân vật tiếng Việt trong truyện" },
                  profile: { type: Type.STRING, description: "Mô tả chi tiết bằng tiếng Anh tối thiểu 250 từ đặc tả Face, Body, Clothing và dán kèm đoạn STYLE BLOCK ở cuối cùng" }
                },
                required: ["name", "profile"]
              }
            },
            objects: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING, description: "Tên đạo cụ/đồ vật tiếng Việt" },
                  description: { type: Type.STRING, description: "Mô tả đạo cụ bằng tiếng Anh chi tiết chất liệu, độ mòn cũ" }
                },
                required: ["name", "description"]
              }
            },
            settings: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING, description: "Tên địa điểm/bối cảnh tiếng Việt" },
                  description: { type: Type.STRING, description: "Mô tả bối cảnh bằng tiếng Anh chi tiết ánh sáng, kiến trúc, không khí hoài cổ" }
                },
                required: ["name", "description"]
              }
            }
          },
          required: ["characters", "objects", "settings"]
        }
      },
      required: ["sceneCharacters", "dna"]
    };

    const userPrompt = `Đọc câu chuyện sau đây và danh sách các phân cảnh đã được chia nhỏ nguyên văn từ câu chuyện đó.
Nhiệm vụ của bạn là:
1. Tạo Hồ Sơ ADN Đồng Nhất Hình Ảnh (Character - Object - Setting DNA) bằng Tiếng Anh.
2. Với mỗi phân cảnh, hãy gán danh sách tên các nhân vật tiếng Việt hoạt động trong phân cảnh đó.

CÂU CHUYỆN:
${story}

DANH SÁCH CÁC PHÂN CẢNH CỦA CÂU CHUYỆN:
${scenesListText}`;

    const response = await callGeminiWithRetry(
      userPrompt,
      {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema
      },
      "gemini-3.5-flash",
      customApiKey
    );

    const result = JSON.parse(response.text.trim());

    // Map Gemini character assignments back to our programmatically split scenes
    const characterMap = new Map<number, string[]>();
    if (result && Array.isArray(result.sceneCharacters)) {
      for (const item of result.sceneCharacters) {
        if (item && typeof item.sceneIndex === "number" && Array.isArray(item.characters)) {
          characterMap.set(item.sceneIndex, item.characters);
        }
      }
    }

    const scenes = preSplitScenes.map((text, index) => {
      const characters = characterMap.get(index) || [];
      return { text, characters };
    });

    return res.json({
      scenes,
      dna: result.dna
    });
  } catch (error: any) {
    console.error("Error processing audio script and DNA:", error);
    return res.status(500).json({ error: error.message || "Lỗi khi tách phân cảnh và lập hồ sơ ADN" });
  }
});

// API Endpoint to generate detailed prompt parameters for a batch of 6 scenes
app.post("/api/generate-prompts-batch", async (req, res) => {
  try {
    const { scenes, dna } = req.body;
    const customApiKey = req.headers["x-gemini-api-key"] as string | undefined;
    if (!scenes || !Array.isArray(scenes) || !dna) {
      return res.status(400).json({ error: "Tham số thiếu hụt (scenes, dna)" });
    }

    const systemInstruction = `Bạn là một chuyên gia kỹ thuật câu lệnh (Prompt Engineer) hàng đầu thế giới về tạo ảnh AI Midjourney/Stable Diffusion nghệ thuật cổ phong Việt Nam dã sử, mang đậm tính lịch sử, chân thực và đầy chất thơ nghệ thuật.
Dựa vào danh sách phân cảnh âm thanh bằng tiếng Việt và hồ sơ ADN bối cảnh, hãy trích xuất và sinh ra các thông số sáng tạo tiếng Anh đặc trưng cho từng phân cảnh để ghép nối thành câu lệnh hoàn chỉnh.

Đối với từng phân cảnh được truyền vào, hãy phân tích sáng tạo:
- subjectAction: Miêu tả bằng tiếng Anh chi tiết hành động, tư thế, biểu cảm cụ thể của chủ thể trong cảnh này.
- style: Phong cách nghệ thuật bằng tiếng Anh phù hợp hoàn hảo với yêu cầu và bối cảnh (ví dụ: "cinematic film still, historical Vietnamese aesthetic, high fidelity, realistic details, fine art oil painting, deeply atmospheric").
- camera: Góc máy, tiêu cự, chuyển động máy ảnh phù hợp điện ảnh (ví dụ: "Close-up shot, eye-level, shallow depth of field").
- settingDetail: Các yếu tố phụ họa không gian bối cảnh cụ thể của phân cảnh này.
- mood: Cảm xúc chủ đạo của phân cảnh (ví dụ: "melancholic", "tense", "joyful", "suspenseful").
- lighting: Kiểu ánh sáng bổ trợ điện ảnh (ví dụ: "dramatic chiaroscuro", "soft moonlight", "warm candlelight").
- composition: Mô tả bố cục khung hình (ví dụ: "cinematic wide composition, golden ratio").

Hãy chỉ rõ:
- usedCharacters: Tên chính xác các nhân vật (khớp tên tiếng Việt trong hồ sơ ADN) xuất hiện hoạt động trong phân cảnh này.
- usedObjects: Tên các đạo cụ xuất hiện hoạt động trong phân cảnh này.
- usedSetting: Tên bối cảnh/địa điểm diễn ra phân cảnh này.`;

    const responseSchema = {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          sceneIndex: { type: Type.INTEGER },
          subjectAction: { type: Type.STRING, description: "Action, gestures, and facial expressions of characters in English" },
          style: { type: Type.STRING, description: "The visual art style in English, matching the prompt requirements (e.g. realistic, ancient fine art, oil painting, cinematic film still)" },
          camera: { type: Type.STRING, description: "Camera settings, cinematic framing, focus and angle in English" },
          settingDetail: { type: Type.STRING, description: "Specific spatial background details in English for this shot" },
          mood: { type: Type.STRING, description: "Emotional tone in English" },
          lighting: { type: Type.STRING, description: "Lighting style and direction in English" },
          composition: { type: Type.STRING, description: "Visual composition, aspect ratio and layouts in English" },
          usedCharacters: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Tên nhân vật khớp tiếng Việt trong hồ sơ ADN" },
          usedObjects: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Tên đạo cụ khớp tiếng Việt trong hồ sơ ADN" },
          usedSetting: { type: Type.STRING, description: "Tên địa danh khớp tiếng Việt trong hồ sơ ADN" }
        },
        required: [
          "sceneIndex",
          "subjectAction",
          "style",
          "camera",
          "settingDetail",
          "mood",
          "lighting",
          "composition",
          "usedCharacters",
          "usedObjects",
          "usedSetting"
        ]
      }
    };

    const promptText = `Hãy phân tích thông số tạo ảnh cho các phân cảnh sau:\n${JSON.stringify(scenes, null, 2)}\n\nDựa trên cơ sở dữ liệu ADN này để nhận diện khớp tên:\n${JSON.stringify(dna, null, 2)}`;

    const response = await callGeminiWithRetry(
      promptText,
      {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema
      },
      "gemini-3.5-flash",
      customApiKey
    );

    const batchResult = JSON.parse(response.text.trim());

    // Stitch the full prompt programmatically to ensure 100% exact DNA preservation and avoid AI shorthand!
    const prompts = batchResult.map((item: any) => {
      // Find corresponding character DNAs and clean/join them
      const charDnas = item.usedCharacters
        .map((charName: string) => {
          const matched = dna.characters?.find(
            (c: any) =>
              c.name.toLowerCase().includes(charName.toLowerCase()) ||
              charName.toLowerCase().includes(c.name.toLowerCase())
          );
          return matched ? matched.profile : "";
        })
        .filter(Boolean)
        .join(" ");

      // Find object DNAs
      const objDnas = item.usedObjects
        .map((objName: string) => {
          const matched = dna.objects?.find(
            (o: any) =>
              o.name.toLowerCase().includes(objName.toLowerCase()) ||
              objName.toLowerCase().includes(o.name.toLowerCase())
          );
          return matched ? matched.description : "";
        })
        .filter(Boolean)
        .join(". ");

      // Find setting DNA
      const settingMatched = dna.settings?.find(
        (s: any) =>
          s.name.toLowerCase().includes(item.usedSetting.toLowerCase()) ||
          item.usedSetting.toLowerCase().includes(s.name.toLowerCase())
      );
      const settingDna = settingMatched ? settingMatched.description : "";

      const adnCharText = charDnas ? charDnas.trim() : "No characters present";
      
      const partsObjSetting = [];
      if (objDnas) partsObjSetting.push(objDnas.trim());
      if (settingDna) partsObjSetting.push(settingDna.trim());
      const adnObjSettingText = partsObjSetting.join(". ") || "Ancient Vietnamese countryside setting";

      // Build 11-part string formatted strictly with brackets and vertical bars
      const promptStr = `Scene ${item.sceneIndex} | [${item.subjectAction}] | ADN Character: [${adnCharText}] | ADN Object/Setting: [${adnObjSettingText}] | Style: [${item.style || "historical Vietnamese aesthetic, cinematic film still, detailed painting"}] | Camera: [${item.camera}] | Setting: [${item.settingDetail}] | Mood: [${item.mood}] | Lighting: [${item.lighting}] | Detail Level: [High resolution, 8k] | Composition: [${item.composition}]`;

      return {
        sceneIndex: item.sceneIndex,
        prompt: promptStr
      };
    });

    return res.json({ prompts });
  } catch (error: any) {
    console.error("Error generating prompts batch:", error);
    return res.status(500).json({ error: error.message || "Lỗi khi sản xuất chuỗi prompt tạo ảnh" });
  }
});

// API Endpoint to generate YouTube Description for two stories
app.post("/api/generate-youtube-desc", async (req, res) => {
  try {
    const { story1, story2 } = req.body;
    const customApiKey = req.headers["x-gemini-api-key"] as string | undefined;
    if (!story1 || !story2) {
      return res.status(400).json({ error: "Cần cung cấp thông tin của 2 câu chuyện khác nhau" });
    }

    const systemInstruction = `Bạn là chuyên gia thiết kế nội dung video và tối ưu hóa SEO YouTube chuyên nghiệp cho thể loại truyện dã sử, cổ tích nhân quả và xã hội xưa.
Hãy viết phần mô tả video cho 2 câu chuyện cổ phong:
Truyện 1: "${story1.title}"
Truyện 2: "${story2.title}"

CÁC TIÊU CHUẨN THIẾT KẾ MÔ TẢ:
1. TIÊU ĐỀ CHUNG: Viết một tiêu đề video hấp dẫn bao quát đạo lý nhân quả cốt lõi của cả 2 truyện, độ dài dưới 70 ký tự. BẮT BUỘC viết hoa các từ khóa kịch tính hành động dồn dập (ví dụ: QUẢ BÁO, LUẬT NHÂN QUẢ, THIÊN CỔ KỲ ÁN...).
2. TÓM TẮT NỘI DUNG KỊCH TÍNH:
- Tóm tắt điểm thắt nút kịch tính chính của câu chuyện thứ nhất trong tối đa 3 câu văn. Tạo sự tò mò mãnh liệt bằng các câu hỏi lửng lơ, TUYỆT ĐỐI KHÔNG tiết lộ cái kết cục của truyện.
- Tóm tắt điểm thắt nút kịch tính chính của câu chuyện thứ hai trong tối đa 3 câu văn. Tạo sự tò mò mãnh liệt bằng các câu hỏi lửng lơ, TUYỆT ĐỐI KHÔNG tiết lộ cái kết cục của truyện.
3. BỘ HASHTAG CHUẨN SEO: Đề xuất đúng 15 hashtag viết liền không dấu, bắt đầu bằng dấu #. Gồm các hashtag cố định: #luatnhanqua #cauchuyncuocsong #giadinh và thêm các thẻ từ khóa đặc trưng được phân tích trực tiếp từ nội dung 2 truyện.`;

    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING, description: "Tiêu đề video dưới 70 ký tự có từ khóa VIẾT HOA kịch tính" },
        summary1: { type: Type.STRING, description: "Tóm tắt kịch tính truyện 1 tối đa 3 câu, giữ bí mật kết cục" },
        summary2: { type: Type.STRING, description: "Tóm tắt kịch tính truyện 2 tối đa 3 câu, giữ bí mật kết cục" },
        hashtags: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Đúng 15 hashtag chuẩn SEO viết liền không dấu" }
      },
      required: ["title", "summary1", "summary2", "hashtags"]
    };

    const response = await callGeminiWithRetry(
      `Hãy lập nội dung mô tả cho hai truyện:\n1. Title: ${story1.title}\nStory Content: ${story1.story}\n\n2. Title: ${story2.title}\nStory Content: ${story2.story}`,
      {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema
      },
      "gemini-3.5-flash",
      customApiKey
    );

    const parsed = JSON.parse(response.text.trim());

    // Programmatically construct final plain text output to ensure 100% exact protection of the Copyright Disclaimer!
    const warningText = `📌 CẢNH BÁO NỘI DUNG:
Toàn bộ nội dung câu chuyện là hư cấu, được sáng tạo để gửi gắm bài học về luật nhân quả. Mọi sự trùng hợp về tên tuổi, nhân vật hay địa danh ngoài đời thực đều là ngẫu nhiên.
Video có sử dụng hình ảnh minh họa từ công nghệ AI kết hợp cùng tư liệu thực tế để tăng tính trải nghiệm. Kính mong quý khán giả hoan hỉ đón nhận thông điệp của video!`;

    const supportBlockText = `🔔 ỦNG HỘ VÀ KẾT NỐI VỚI KÊNH:
- Theo dõi Fanpage chính thức: [...]
- Tham gia cộng đồng Zalo chia sẻ: [...]
- Tham khảo giỏ hàng Shopee/TikTok Shop hỗ trợ sức khỏe & đời sống: [...]`;

    const joinedHashtags = parsed.hashtags.map((h: string) => (h.startsWith("#") ? h : `#${h}`)).slice(0, 15).join(" ");

    const formattedDescription = `🎬 TIÊU ĐỀ VIDEO:
${parsed.title}

===========================================

📖 TÓM TẮT TRUYỆN 1: ${story1.title.toUpperCase()}
${parsed.summary1}

📖 TÓM TẮT TRUYỆN 2: ${story2.title.toUpperCase()}
${parsed.summary2}

===========================================

${warningText}

===========================================

${supportBlockText}

===========================================

🏷️ HASHTAGS SEO:
${joinedHashtags}`;

    return res.json({
      title: parsed.title,
      summary1: parsed.summary1,
      summary2: parsed.summary2,
      hashtags: parsed.hashtags,
      fullDescription: formattedDescription
    });
  } catch (error: any) {
    console.error("Error generating Youtube Description:", error);
    return res.status(500).json({ error: error.message || "Lỗi khi tổng hợp mô tả Youtube" });
  }
});

// Serve static assets in production, otherwise Vite dev server handles it
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
