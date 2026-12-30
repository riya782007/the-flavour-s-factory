import type { Customer, LedgerEntry, MenuCategory, MenuItem, MessageLog, Offer, Order, Settings } from "../types";

export type NewOrder = Omit<Order, "id" | "token" | "createdAt" | "updatedAt">;

export interface Store {
  readonly kind: "memory" | "postgres";
  getMenu(): Promise<{ categories: MenuCategory[]; items: MenuItem[] }>;
  updateItem(id: string, patch: Partial<Pick<MenuItem, "available" | "pricePaise" | "tags" | "name" | "description">>): Promise<MenuItem | null>;

  listOffers(): Promise<Offer[]>;
  getOfferByCode(code: string): Promise<Offer | null>;
  upsertOffer(offer: Offer): Promise<Offer>;

  getSettings(): Promise<Settings>;
  updateSettings(patch: Partial<Settings>): Promise<Settings>;

  createOrder(o: NewOrder): Promise<Order>;
  getOrder(id: string): Promise<Order | null>;
  findOrderByRazorpayId(rzpOrderId: string): Promise<Order | null>;
  listOrders(opts: { sinceIso?: string; statuses?: string[]; limit?: number }): Promise<Order[]>;
  updateOrder(id: string, patch: Partial<Order>): Promise<Order | null>;

  getCustomer(phone: string): Promise<Customer | null>;
  getCustomerByReferral(code: string): Promise<Customer | null>;
  upsertCustomer(c: Customer): Promise<Customer>;
  listCustomers(opts: { limit?: number; lapsedDays?: number; search?: string }): Promise<Customer[]>;
  customerOrders(phone: string, limit?: number): Promise<Order[]>;
  /** Writes a ledger row and moves the balance in one step. Returns new balance. */
  applyPoints(e: Omit<LedgerEntry, "id" | "createdAt">): Promise<number>;
  ledger(phone: string, limit?: number): Promise<LedgerEntry[]>;

  logMessage(m: Omit<MessageLog, "id" | "createdAt">): Promise<MessageLog>;
  updateMessageStatus(providerId: string, status: MessageLog["status"], error?: string): Promise<void>;
  listMessages(limit?: number): Promise<MessageLog[]>;

  saveOtp(phone: string, codeHash: string, expiresAt: string): Promise<void>;
  /** Returns true and deletes the code when it matches; counts failed attempts (max 5). */
  checkOtp(phone: string, codeHash: string): Promise<boolean>;
}
