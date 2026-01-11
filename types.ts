
export interface TradeParameters {
  targets: string[];
  stopLoss: string;
  riskRewardRatio: string;
}

export interface ChartAnalysis {
  chartTypeAndTimeframe: string;
  currentTrend: string;
  trendDescription: string;
  structuralConfirmations: string[];
  supportLevels: string[];
  resistanceLevels: string[];
  signals: {
    type: 'buy' | 'sell' | 'hold';
    advice: string;
    strength: string;
  };
  scenarios: {
    scenarioA: {
      path: string;
      probability: number;
      logic: string;
      tradeSetup: TradeParameters;
    };
    scenarioB: {
      path: string;
      probability: number;
      logic: string;
      tradeSetup: TradeParameters;
    };
  };
  riskLevels: string;
  priceTargets: {
    shortTerm: string;
    longTerm: string;
  };
  summary: string;
  chartPattern: {
    name: string;
    description: string;
    confidence: string;
    svgPath: string;
  };
  whatToWatch: {
    bullishConfirmation: string;
    bearishInvalidation: string;
    keyTrigger: string;
  };
}

export enum AnalysisStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}
