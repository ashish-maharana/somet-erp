export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type AnyTable = {
  Row: Record<string, any>;
  Insert: Record<string, any>;
  Update: Record<string, any>;
  Relationships: any[];
};

export type Database = {
  public: {
    Tables: Record<string, AnyTable>;
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      erp_inquiry_stage: "new_inquiry" | "drawing_stage" | "quotation_stage" | "order_confirmed" | "lost" | "archived";
      erp_project_status: "active" | "closed" | "archived";
      erp_workflow_step_status: "pending" | "in_progress" | "completed" | "blocked" | "skipped";
      erp_service_urgency: "normal" | "urgent" | "emergency";
      erp_service_status: "open" | "assigned" | "in_progress" | "resolved" | "closed";
    };
  };
};
