import type { Database } from "./database.types";

export type Tables = Database["public"]["Tables"];
export type Order = Tables["orders"]["Row"];
export type OrderHistory = Tables["order_history"]["Row"];
export type OrderStatus = Database["public"]["Enums"]["order_status"];
export type ContentRow = Tables["site_content"]["Row"];
export type ContentType = Database["public"]["Enums"]["content_type"];
export type AuditLog = Tables["audit_logs"]["Row"];
export type LoginLog = Tables["login_logs"]["Row"];
