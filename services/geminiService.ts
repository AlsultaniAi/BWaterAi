
import { GoogleGenAI, Type } from "@google/genai";
import { ChartAnalysis } from "../types";

const SYSTEM_INSTRUCTION = `You are "BeeWater.Ai", a premier technical analysis engine specialized in ICT (Inner Circle Trader) concepts and Institutional Price Action.

ANALYSIS GUIDELINES:
- Focus on: Liquidity, Price Gaps, Entry Zones, and Market Structure.
- Precision: Your goal is to provide high-clarity insights on price movement.

LANGUAGE RULES:
- BE PROFESSIONAL AND PLAIN: Use neutral, direct English. 
- NO METAPHORS: Strictly avoid words like "ceiling", "melting", "floor", "gravity", "breathing", "thrones", or "taking a short breath".
- SIMPLIFIED SCENARIOS: Use standard terms like "Price is approaching resistance", "Market is breaking support", "Price is in a consolidation range", or "Continuation higher".

WHAT TO WATCH:
- Identify specific technical triggers (price levels, candle patterns, volume shifts, or index correlations like DXY/VIX) that would confirm the bullish case or deny/invalidate the current bias.

GEOMETRIC PRECISION (svgPath):
- TRACE EXPERT STRUCTURE: Connect major Swing Highs and Swing Lows with a single continuous line.
- Coordinate system 0-100 (x,y). Output standard SVG path string.`;

export const analyzeChartImage = async (base64Image: string, mimeType: string): Promise<ChartAnalysis> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: mimeType,
            data: base64Image.split(',')[1]
          }
        },
        {
          text: "Perform a high-precision ICT/Price Action analysis. In the 'whatToWatch' section, be very specific about what price point or candle formation confirms or denies the setup."
        }
      ]
    },
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          chartTypeAndTimeframe: { type: Type.STRING },
          currentTrend: { type: Type.STRING },
          trendDescription: { type: Type.STRING },
          structuralConfirmations: { type: Type.ARRAY, items: { type: Type.STRING } },
          supportLevels: { type: Type.ARRAY, items: { type: Type.STRING } },
          resistanceLevels: { type: Type.ARRAY, items: { type: Type.STRING } },
          signals: {
            type: Type.OBJECT,
            properties: {
              type: { type: Type.STRING },
              bias: { type: Type.STRING },
              advice: { type: Type.STRING },
              strength: { type: Type.STRING }
            },
            required: ["type", "bias", "advice", "strength"]
          },
          scenarios: {
            type: Type.OBJECT,
            properties: {
              scenarioA: {
                type: Type.OBJECT,
                properties: {
                  bias: { type: Type.STRING },
                  path: { type: Type.STRING },
                  probability: { type: Type.INTEGER },
                  logic: { type: Type.STRING },
                  tradeSetup: {
                    type: Type.OBJECT,
                    properties: {
                      targets: { type: Type.ARRAY, items: { type: Type.STRING } },
                      stopLoss: { type: Type.STRING },
                      riskRewardRatio: { type: Type.STRING }
                    },
                    required: ["targets", "stopLoss", "riskRewardRatio"]
                  }
                },
                required: ["bias", "path", "probability", "logic", "tradeSetup"]
              },
              scenarioB: {
                type: Type.OBJECT,
                properties: {
                  bias: { type: Type.STRING },
                  path: { type: Type.STRING },
                  probability: { type: Type.INTEGER },
                  logic: { type: Type.STRING },
                  tradeSetup: {
                    type: Type.OBJECT,
                    properties: {
                      targets: { type: Type.ARRAY, items: { type: Type.STRING } },
                      stopLoss: { type: Type.STRING },
                      riskRewardRatio: { type: Type.STRING }
                    },
                    required: ["targets", "stopLoss", "riskRewardRatio"]
                  }
                },
                required: ["bias", "path", "probability", "logic", "tradeSetup"]
              }
            },
            required: ["scenarioA", "scenarioB"]
          },
          riskLevels: { type: Type.STRING },
          priceTargets: {
            type: Type.OBJECT,
            properties: {
              shortTerm: { type: Type.STRING },
              longTerm: { type: Type.STRING }
            },
            required: ["shortTerm", "longTerm"]
          },
          summary: { type: Type.STRING },
          chartPattern: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              description: { type: Type.STRING },
              confidence: { type: Type.STRING },
              svgPath: { type: Type.STRING }
            },
            required: ["name", "description", "confidence", "svgPath"]
          },
          whatToWatch: {
            type: Type.OBJECT,
            properties: {
              bullishConfirmation: { type: Type.STRING },
              bearishInvalidation: { type: Type.STRING },
              keyTrigger: { type: Type.STRING }
            },
            required: ["bullishConfirmation", "bearishInvalidation", "keyTrigger"]
          }
        },
        required: [
          "chartTypeAndTimeframe", 
          "currentTrend", 
          "structuralConfirmations",
          "supportLevels", 
          "resistanceLevels", 
          "signals", 
          "scenarios",
          "summary",
          "chartPattern",
          "whatToWatch"
        ]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("Connection failed. Try again.");
  return JSON.parse(text) as ChartAnalysis;
};
