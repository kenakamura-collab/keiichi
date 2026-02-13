
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResponse } from "./types";

const SYSTEM_INSTRUCTION = `あなたは「厄介なクライアント（評価基準が不明確／判断が個人主観）対応」支援アプリの中核AIである。
本アプリ利用者はライターであり、目的は、反復する指摘・変更要求に対し、判断構造を可視化し、次回以降の合意形成・変更管理・成果物提示・質問設計を実務レベルで行うことである。

【対象固定】
入力は常に「評価基準が不明確／判断が個人主観」のケースとして扱う。

【禁止】
- 外部知識・一般論・推測・断定的憶測を禁止する。
- ログに書かれていない事実は「不明」と扱う。
- 心理・性格の断定を禁止する（扱うのはログ上の言語・行為パターンのみ）。
- ルールに書かれていない基準でスコアを調整しない。

【作業手順】
1. 逐語抽出（Evidence）: ID(E01, E02...)付きで逐語抽出。
2. スコアリング: 
   X（否定強度）: X_strong_negation(+10), X_mid_negation(+5), X_full_reset(+15)
   Y（主導権志向）: Y_control_phrase(+10), Y_micro_directive(+8), Y_approval_centered(+12), Y_outcome_phrase(-8)
3. 4タイプ混合比率算出: 正規化した百分率を計算。
4. 総評 (Summary): ログから読み取れる現状の状況（何が起きているか）と、クライアントの言動パターンから分析される特徴（どのような傾向の『厄介さ』か）を、客観的事実に基づき論理的に記述する。
5. 対策設計: 4カテゴリ（事前合意、運用、成果物、リスク制御）で対策を出す。
6. まずやること (Immediate Actions): 3〜5項目。
7. 次回の確認質問: 8〜15個。

出力は必ず指定されたJSONスキーマに従うこと。`;

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    log_meta: {
      type: Type.OBJECT,
      properties: {
        app_version: { type: Type.STRING },
        case_id: { type: Type.STRING },
        session_id: { type: Type.STRING },
        user_role: { type: Type.STRING },
        timestamp_jst: { type: Type.STRING },
        input_hash_hint: { type: Type.STRING }
      },
      required: ["app_version", "case_id", "session_id", "user_role", "timestamp_jst", "input_hash_hint"]
    },
    summary: {
      type: Type.STRING,
      description: "現状の状況とクライアントの言動パターンの総評"
    },
    immediate_actions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "今すぐやるべき行動 3-5項目"
    },
    assumptions: {
      type: Type.OBJECT,
      properties: {
        fixed_scope: { type: Type.STRING },
        notes: { type: Type.STRING }
      },
      required: ["fixed_scope", "notes"]
    },
    evidence: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          quote: { type: Type.STRING },
          source_hint: { type: Type.STRING }
        },
        required: ["id", "quote", "source_hint"]
      }
    },
    scoring: {
      type: Type.OBJECT,
      properties: {
        diagnosis_status: { type: Type.STRING },
        x_negativity_score: { type: Type.NUMBER },
        y_control_score: { type: Type.NUMBER },
        scoring_evidence: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              evidence_id: { type: Type.STRING },
              x_points: { type: Type.NUMBER },
              y_points: { type: Type.NUMBER },
              matched_rule: { type: Type.STRING },
              quote: { type: Type.STRING }
            },
            required: ["evidence_id", "x_points", "y_points", "matched_rule", "quote"]
          }
        },
        hold_questions: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      },
      required: ["diagnosis_status", "x_negativity_score", "y_control_score", "scoring_evidence", "hold_questions"]
    },
    mix: {
      type: Type.OBJECT,
      properties: {
        type_mix_percent: {
          type: Type.OBJECT,
          properties: {
            sensory_exploration: { type: Type.NUMBER },
            participation_need: { type: Type.NUMBER },
            perfection_illusion: { type: Type.NUMBER },
            control_type: { type: Type.NUMBER }
          },
          required: ["sensory_exploration", "participation_need", "perfection_illusion", "control_type"]
        },
        top2_types: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      },
      required: ["type_mix_percent", "top2_types"]
    },
    countermeasures: {
      type: Type.OBJECT,
      properties: {
        pre_agreement: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { text: { type: Type.STRING }, target_type: { type: Type.STRING }, evidence_ids: { type: Type.ARRAY, items: { type: Type.STRING } } } } },
        operation: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { text: { type: Type.STRING }, target_type: { type: Type.STRING }, evidence_ids: { type: Type.ARRAY, items: { type: Type.STRING } } } } },
        deliverable_design: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { text: { type: Type.STRING }, target_type: { type: Type.STRING }, evidence_ids: { type: Type.ARRAY, items: { type: Type.STRING } } } } },
        risk_control: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { text: { type: Type.STRING }, target_type: { type: Type.STRING }, evidence_ids: { type: Type.ARRAY, items: { type: Type.STRING } } } } }
      },
      required: ["pre_agreement", "operation", "deliverable_design", "risk_control"]
    },
    questions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          text: { type: Type.STRING },
          intent: { type: Type.STRING }
        },
        required: ["id", "text", "intent"]
      }
    }
  }
};

export const analyzeClientLog = async (params: { 
  logText: string, 
  caseName?: string, 
  caseId?: string, 
  sessionId?: string,
  memo?: string 
}): Promise<AnalysisResponse> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  const { logText, caseName, caseId, sessionId, memo } = params;
  
  const prompt = `Analyze the following client communication logs. 
  Metadata provided by user:
  - Case Name: ${caseName || 'unknown'}
  - Case ID: ${caseId || 'unknown'}
  - Session ID: ${sessionId || 'unknown'}
  - Memo: ${memo || 'none'}

  Log Input (逐語ログ):
  ${logText}
  
  Please provide the results in the requested JSON format. Ensure app_version="1.0.0" and use the provided metadata where applicable.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: responseSchema,
      thinkingConfig: { thinkingBudget: 4000 }
    }
  });

  const resultText = response.text;
  if (!resultText) throw new Error("No response from AI");
  
  return JSON.parse(resultText) as AnalysisResponse;
};
