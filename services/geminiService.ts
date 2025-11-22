import { GoogleGenAI } from "@google/genai";
import { SavingsGoal, Transaction } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getFinancialAdvice = async (
  goals: SavingsGoal[],
  transactions: Transaction[],
  userQuery: string,
  goldRate: number = 2900
): Promise<string> => {
  try {
    const today = new Date();
    
    const goalsSummary = goals.map(g => {
      const isGold = g.category === 'altin';
      const unit = isGold ? 'gr' : 'TL';
      
      // Time calculations
      const deadlineDate = new Date(g.deadline);
      const timeDiff = deadlineDate.getTime() - today.getTime();
      const daysLeft = Math.ceil(timeDiff / (1000 * 3600 * 24));
      
      // Money calculations
      const remainingAmount = Math.max(0, g.targetAmount - g.currentAmount);
      const percentage = Math.min((g.currentAmount / g.targetAmount) * 100, 100).toFixed(1);
      
      // Context for AI
      let valueContext = "";
      if (isGold) {
        const currentValueTL = g.currentAmount * goldRate;
        valueContext = `(Güncel TL Değeri: ~${currentValueTL.toLocaleString('tr-TR')} TL, Kur: ${goldRate})`;
      }

      let statusContext = "";
      if (daysLeft > 0) {
          const dailySavingNeeded = remainingAmount / daysLeft;
          statusContext = `Durum: ${daysLeft} gün kaldı. Hedefi tutturmak için günde ortalama ${dailySavingNeeded.toFixed(2)} ${unit} biriktirmeli.`;
      } else {
          statusContext = `Durum: Süre doldu!`;
      }

      return `- Hedef: "${g.title}" (${g.category.toUpperCase()})
        * İlerleme: ${g.currentAmount}/${g.targetAmount} ${unit} (%${percentage})
        * ${valueContext}
        * ${statusContext}`;
    }).join('\n');

    const totalSavingsTL = goals.reduce((sum, g) => {
        if (g.category === 'altin') return sum + (g.currentAmount * goldRate);
        return sum + g.currentAmount;
    }, 0);

    const prompt = `
    Sen uzman, samimi ve motive edici bir kişisel finans koçusun. Kullanıcının birikim verilerini analiz ederek sorularını cevaplayacaksın.

    GENEL PİYASA BİLGİSİ (Context):
    - Güncel Gram Altın Kuru: ~${goldRate} TL olarak baz al.
    
    KULLANICI PORTFÖYÜ:
    - Toplam Tahmini Varlık: ~${totalSavingsTL.toLocaleString('tr-TR')} TL
    
    HEDEFLER DETAYI:
    ${goalsSummary}
    
    KULLANICI SORUSU:
    "${userQuery}"
    
    TALİMATLAR:
    1. Cevabın Türkçe, samimi ve doğrudan olsun. Finansal terimlere boğma.
    2. Matematiksel verileri (kalan gün, gereken günlük miktar) kullanarak somut tavsiyeler ver. "Daha çok biriktir" deme, "Günde X lira kenara koyarsan yetişirsin" de.
    3. Eğer kullanıcı riskli bir durumdaysa (hedefe yetişemeyecekse) nazikçe uyar ve alternatif plan öner (hedefi küçültmek veya süreyi uzatmak gibi).
    4. Altın yatırımı varsa, kur hareketlerinin etkisinden kısaca bahset (yatırım tavsiyesi değildir uyarısı ile).
    5. Cevabın biçimlendirilmiş olsun (madde işaretleri, emojiler kullan). Kısa paragraflar kur.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Üzgünüm, şu anda bir tavsiye oluşturamıyorum.";
  } catch (error) {
    console.error("Gemini API Hatası:", error);
    return "Bağlantı hatası oluştu. Lütfen daha sonra tekrar deneyin.";
  }
};