
export type DiagnosisStatus = 'ok' | 'hold';
export type IntentType = 'fix_criteria' | 'bound_change' | 'reduce_negativity' | 'delegate_control';
export type ClientType = 'sensory_exploration' | 'participation_need' | 'perfection_illusion' | 'control_type';

export interface LogMeta {
  app_version: string;
  case_id: string;
  session_id: string;
  user_role: string;
  timestamp_jst: string;
  input_hash_hint: string;
}

export interface Evidence {
  id: string;
  quote: string;
  source_hint: string;
}

export interface ScoringEvidence {
  evidence_id: string;
  x_points: number;
  y_points: number;
  matched_rule: string;
  quote: string;
}

export interface Scoring {
  diagnosis_status: DiagnosisStatus;
  x_negativity_score: number;
  y_control_score: number;
  scoring_evidence: ScoringEvidence[];
  hold_questions: string[];
}

export interface TypeMixPercent {
  sensory_exploration: number;
  participation_need: number;
  perfection_illusion: number;
  control_type: number;
}

export interface Mix {
  type_mix_percent: TypeMixPercent;
  top2_types: ClientType[];
}

export interface Countermeasure {
  text: string;
  target_type: ClientType;
  evidence_ids: string[];
}

export interface Countermeasures {
  pre_agreement: Countermeasure[];
  operation: Countermeasure[];
  deliverable_design: Countermeasure[];
  risk_control: Countermeasure[];
}

export interface Question {
  id: string;
  text: string;
  intent: IntentType;
}

export interface AnalysisResponse {
  log_meta: LogMeta;
  summary: string;
  immediate_actions: string[];
  assumptions: {
    fixed_scope: string;
    notes: string;
  };
  evidence: Evidence[];
  scoring: Scoring;
  mix: Mix;
  countermeasures: Countermeasures;
  questions: Question[];
}
