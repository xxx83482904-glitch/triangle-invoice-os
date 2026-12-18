import type { FeatureAccess } from "@/lib/member-features";
import type { AccountingCategory, BankAccount, BankReconciliation, BankRule, BankSyncRun, BankSyncState, BankTransaction, BankTransfer } from "@/lib/banking-types";

export type UserRole =
  | "ADMIN"
  | "ACCOUNTING"
  | "CHIEF_DESIGNER"
  | "PROJECT_MANAGER"
  | "MAIL_EDITOR"
  | "BILLING_EDITOR"
  | "DESIGNER"
  | "GUEST";

export type ProjectStatus =
  | "PLANNING"
  | "IN_PROGRESS"
  | "WAITING"
  | "COMPLETED"
  | "ARCHIVED";

export type IssuedInvoiceStatus =
  | "DRAFT"
  | "ISSUED"
  | "SENT"
  | "WAITING_PAYMENT"
  | "PARTIALLY_PAID"
  | "PAID"
  | "OVERDUE"
  | "CANCELED"
  | "REISSUED";

export type ReceivedInvoiceStatus =
  | "RECEIVED"
  | "OCR_PENDING"
  | "REVIEWING"
  | "APPROVAL_PENDING"
  | "SCHEDULED"
  | "PAID"
  | "ON_HOLD"
  | "REJECTED"
  | "ARCHIVED";

export type PaymentType = "INCOME" | "EXPENSE";

export type TaxRate = 10 | 8 | 0 | -1;

export type MailDocumentCategory =
  | "INVOICE"
  | "CONTRACT"
  | "ESTIMATE"
  | "DELIVERY_NOTE"
  | "RECEIPT"
  | "NOTICE"
  | "CUSTOMS"
  | "OTHER";

export type SelectOptionGroup =
  | "PROJECT_STAGE"
  | "PROJECT_STATUS"
  | "ISSUED_INVOICE_STATUS"
  | "RECEIVED_INVOICE_STATUS"
  | "TAX_RATE";

export type User = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  featureAccess?: FeatureAccess;
  accessStatus?: "PENDING" | "ACTIVE" | "DISABLED" | "REJECTED";
  sessionVersion?: number;
  passwordChangedAt?: string;
  approvedById?: string;
  approvedAt?: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
  // The company card (a CARD bank account) this person pays with; their card receipts are matched to its rows.
  /** Legacy single company card; read together with companyCardAccountIds. */
  companyCardAccountId?: string;
  companyCardAccountIds?: string[];
  /** Payees on one of the person's cards that never need a receipt (subscriptions etc.). Hidden from the missing list. */
  cardReceiptExemptions?: Array<{ accountId: string; key: string; label: string; createdAt: string }>;
};

export type BankPartyAlias = { id: string; company: "JAPAN" | "CHINA"; accountId: string; content: string; confirmedById: string; createdAt: string };
export type InvoiceInstallment = { id: string; dueDate: string; amount: number; note?: string };

export type Client = {
  id: string;
  company?: "CHINA" | "JAPAN";
  companyName: string;
  bankAliases?: BankPartyAlias[];
  contactName?: string;
  email?: string;
  phone?: string;
  address?: string;
  invoiceRegistrationNumber?: string;
  memo?: string;
  sortOrder?: number;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
};

export type Vendor = {
  id: string;
  company?: "CHINA" | "JAPAN";
  companyName: string;
  obligationKind?: ObligationKind;
  bankAliases?: BankPartyAlias[];
  contactName?: string;
  email?: string;
  phone?: string;
  address?: string;
  invoiceRegistrationNumber?: string;
  bankName?: string;
  branchName?: string;
  accountType?: string;
  accountNumber?: string;
  accountHolder?: string;
  memo?: string;
  sortOrder?: number;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
};

export type ObligationKind = "TAX" | "SOCIAL_INSURANCE" | "NONE";
export type ObligationExclusion = {
  id: string; company: "JAPAN" | "CHINA"; targetId: string;
  snapshot: { title: string; party: string; source: "received" | "mail" | "manual"; amount?: number };
  reason: string; createdById: string; createdAt: string; updatedAt: string;
  restoredAt?: string; restoredById?: string; restoreReason?: string;
};
export type ManualObligation = {
  id: string; company: "JAPAN" | "CHINA"; title: string; party: string; amount: number; dueDate: string; memo: string;
  status: "OPEN" | "PAID" | "CANCELED"; paidAt?: string;
  createdById: string; createdAt: string; updatedAt: string;
  history: Array<{ action: "CREATE" | "PAY" | "REOPEN" | "CANCEL" | "RESTORE"; reason: string; at: string; byId: string; paymentDate?: string }>;
};

export type SelectOption = {
  id: string;
  company?: "CHINA" | "JAPAN";
  group: SelectOptionGroup;
  value: string;
  label: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
};

export type Project = {
  id: string;
  name: string;
  clientId: string;
  company?: "CHINA" | "JAPAN";
  managerId: string;
  memberIds: string[];
  status: ProjectStatus;
  stage?: string;
  contractAmount?: number;
  billingCount?: number;
  contractFileUrl?: string;
  contractOriginalFileName?: string;
  contractMimeType?: string;
  contractOcrText?: string;
  contractExtractedAmount?: number;
  contractExtractedBillingCount?: number;
  contractUploadedAt?: string;
  startDate?: string;
  endDate?: string;
  memo?: string;
  sortOrder?: number;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
};

// Presentation choices for the generated PDF; amounts and items are never affected.
export type InvoicePdfLayout = {
  density?: "relaxed" | "standard" | "compact";
  fontSize?: "small" | "standard" | "large";
  margin?: "narrow" | "standard" | "wide";
  fitOnePage?: boolean;
  showNotes?: boolean;
  showBank?: boolean;
  showDueDate?: boolean;
  showSeal?: boolean;
  pageBreakBefore?: number;
};

// Wording printed on the generated PDF for this document only; an empty string hides that wording.
export type InvoicePdfTextKey = "title" | "recipient" | "subject" | "greeting" | "issuerName" | "issuerPostalCode" | "issuerAddress" | "issuerBuilding" | "issuerPhone" | "issuerRegistration" | "bankLine" | "accountName" | "feeNote" | "numberLabel" | "dateLabel" | "amountLabel" | "subjectLabel" | "descriptionHeader" | "quantityHeader" | "unitPriceHeader" | "amountHeader" | "subtotalLabel" | "taxLabel" | "totalLabel" | "notesLabel" | "bankLabel" | "dueLabel" | "validityLabel" | "continuedLabel";
export type InvoicePdfText = Partial<Record<InvoicePdfTextKey, string>>;

export type ExpenseClaimStatus = "SUBMITTED" | "RETURNED" | "APPROVED" | "PAID" | "WITHDRAWN";
export type ExpensePaidWith = "CASH" | "PERSONAL_CARD" | "OTHER";
export type ExpenseClaimAction = "SUBMIT" | "EDIT" | "RESUBMIT" | "WITHDRAW" | "APPROVE" | "RETURN" | "PAY" | "UNPAY" | "LINK_BANK" | "UNLINK_BANK";
// A receipt for something paid with the person's company card. Nothing is reimbursed: the receipt is attached
// (as an Attachment) to the matching use on that card's statement, automatically when exactly one use fits.
export type CardReceipt = {
  id: string; company: "JAPAN" | "CHINA"; submittedById: string; accountId: string;
  spentOn: string; amount: number; payee: string; purpose: string; projectId?: string; categoryId?: string; memo?: string;
  registrationNumber?: string; taxBreakdown?: { rate10?: number; rate8?: number };
  fileUrl: string; originalFileName: string; mimeType: string; ocrText?: string;
  transactionId?: string; attachmentId?: string; linkedAt?: string; linkedBy?: "AUTO" | "SELF";
  // Rows accounting detached this receipt from; never matched again automatically.
  excludedTransactionIds?: string[];
  createdAt: string; updatedAt: string; deletedAt?: string | null;
};
// The bank row that paid a settled claim back. Claims settled together for one person share the row; the evidence detects later bank edits.
export type ExpensePayoutLink = { transactionId: string; evidence: string; linkedAt: string; linkedById: string };
// One receipt a staff member paid for and wants back: submitted, reviewed by accounting, then settled.
export type RailTrip = {
  from: string; to: string; ticket: "IC" | "TICKET"; roundTrip: boolean; oneWay: number;
};

export type ExpenseClaim = {
  id: string; company: "JAPAN" | "CHINA"; submittedById: string;
  spentOn: string; amount: number; payee: string; purpose: string;
  rail?: RailTrip;
  categoryId?: string; projectId?: string; paidWith?: ExpensePaidWith;
  fileUrl?: string; originalFileName?: string; mimeType?: string; ocrText?: string;
  // 適格請求書の登録番号 (T + 13 digits) and the consumption tax printed per rate, as read from the receipt.
  registrationNumber?: string; taxBreakdown?: { rate10?: number; rate8?: number };
  status: ExpenseClaimStatus;
  reviewedById?: string; reviewedAt?: string; reviewNote?: string;
  paidAt?: string; paidById?: string; paymentMemo?: string; payout?: ExpensePayoutLink;
  memo?: string;
  history: Array<{ action: ExpenseClaimAction; at: string; byId: string; note?: string }>;
  createdAt: string; updatedAt: string; deletedAt?: string | null;
};

export type IssuedInvoiceItem = {
  id: string;
  invoiceId: string;
  description: string;
  details?: string;
  quantity: number;
  unitPrice: number;
  taxRate: TaxRate;
  amount: number;
  createdAt: string;
  updatedAt: string;
};

export type IssuedInvoice = {
  id: string;
  estimateId?: string;
  installmentSchedule?: InvoiceInstallment[];
  invoiceNumber: string;
  projectId: string;
  clientId: string;
  issueDate: string;
  dueDate: string;
  transactionDate: string;
  subtotal: number;
  taxTotal: number;
  taxRounding?: "PER_RATE";
  total: number;
  status: IssuedInvoiceStatus;
  pdfUrl?: string;
  fileUrl?: string;
  originalFileName?: string;
  mimeType?: string;
  fileHash?: string;
  ocrText?: string;
  ocrConfidence?: number;
  ocrWarnings?: string[];
  ocrClientName?: string;
  billingLabel?: string;
  needsReview?: boolean;
  notes?: string;
  internalMemo?: string;
  pdfLayout?: InvoicePdfLayout;
  pdfText?: InvoicePdfText;
  createdById: string;
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
};

export type EstimateItem = Pick<IssuedInvoiceItem, "id" | "description" | "details" | "quantity" | "unitPrice" | "taxRate" | "amount">;
export type Estimate = {
  id: string;
  billingLabel?: string;
  estimateNumber: string;
  projectId: string;
  clientId: string;
  issueDate: string;
  validUntil: string;
  status: "DRAFT" | "SENT" | "ACCEPTED" | "DECLINED" | "CONVERTED";
  items: EstimateItem[];
  subtotal: number;
  taxTotal: number;
  taxRounding?: "PER_RATE";
  total: number;
  notes?: string;
  internalMemo?: string;
  pdfLayout?: InvoicePdfLayout;
  pdfText?: InvoicePdfText;
  invoiceId?: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
};

export type ReceivedInvoice = {
  id: string;
  vendorId: string;
  projectId: string;
  folderMonth?: string;
  receivedDate: string;
  issueDate: string;
  dueDate: string;
  subtotal: number;
  taxTotal: number;
  total: number;
  grossAmount?: number;
  withholdingAmount?: number;
  status: ReceivedInvoiceStatus;
  fileUrl?: string;
  originalFileName?: string;
  mimeType?: string;
  ocrText?: string;
  mailProcessed?: boolean;
  approvedById?: string;
  paidAt?: string;
  paymentMethod?: string;
  memo?: string;
  importShipmentId?: string;
  importDocumentKind?: ImportDocumentKind;
  // Debt group: 請求書 → 再請求 → 督促 → 領収書 of one debt share a debtGroupId; only the latest payable role is paid.
  debtGroupId?: string;
  debtRole?: DebtRole;
  // 合計請求書: amount billed this time versus the balance carried over from earlier statements.
  statementCurrentAmount?: number;
  statementCarriedOver?: number;
  uploadedById: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
};
export type DebtRole = "INVOICE" | "REISSUE" | "REMINDER" | "STATEMENT" | "RECEIPT";

export type MailDocument = {
  id: string;
  company?: "CHINA" | "JAPAN";
  category: MailDocumentCategory;
  folderMonth?: string;
  title: string;
  senderName?: string;
  fileUrl: string;
  originalFileName: string;
  mimeType: string;
  ocrText?: string;
  confidence?: number;
  fileHash?: string;
  duplicateOfMailDocumentId?: string;
  duplicateOfReceivedInvoiceId?: string;
  duplicateReason?: string;
  duplicateScore?: number;
  relatedReceivedInvoiceId?: string;
  mailProcessed?: boolean;
  memo?: string;
  // Import paperwork: which shipment this belongs to and what it is within that shipment.
  importShipmentId?: string;
  importDocumentKind?: ImportDocumentKind;
  uploadedById: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
};

export type MailFolder = {
  id: string;
  company?: "CHINA" | "JAPAN";
  month: string;
  label?: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
};

export type PaymentHistoryEntry = {
  at: string;
  byId: string;
  kind: "RECORDED" | "ADJUSTED" | "CANCELED";
  reason?: string;
  before?: { amount: number; paymentDate: string };
  after?: { amount: number; paymentDate: string };
};

export type Payment = {
  id: string;
  // MANUAL = explicit entry by a person; BANK_RECONCILIATION = created while matching a bank row;
  // INVOICE_STATUS = legacy issued-invoice status flow. Older rows without a source are read as legacy.
  source?: "INVOICE_STATUS" | "BANK_RECONCILIATION" | "MANUAL";
  type: PaymentType;
  issuedInvoiceId?: string;
  receivedInvoiceId?: string;
  amount: number;
  paymentDate: string;
  method?: string;
  memo?: string;
  // Breakdown when a transfer fee was deducted by the payer: amount = bank receipt + feeAmount.
  feeAmount?: number;
  feeCategoryId?: string;
  history?: PaymentHistoryEntry[];
  createdById: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
};

export type Attachment = {
  id: string;
  relatedType: string;
  relatedId: string;
  fileUrl: string;
  fileName: string;
  mimeType: string;
  uploadedById: string;
  createdAt: string;
  deletedAt?: string | null;
  // Set when the attachment points at an existing record's file instead of an upload (e.g. a mail scan linked to a bank row).
  sourceType?: "MailDocument" | "CardReceipt";
  sourceId?: string;
};

export type AuditLog = {
  id: string;
  userId: string;
  action: string;
  targetType: string;
  targetId: string;
  beforeJson?: unknown;
  beforeStateJson?: unknown;
  afterJson?: unknown;
  createdAt: string;
  undoneAt?: string;
  undoneById?: string;
  undoOfAuditLogId?: string;
  // Who or what made the change. Absent on rows written before this field existed (a signed-in person or a system job).
  origin?: AuditOrigin;
};

export type AuditOrigin = { kind: "user" | "agent" | "sync" | "ai"; tokenId?: string; reason?: string };

export type ApiTokenScope = "bank:read" | "integrity:read" | "bank:write" | "reconcile:write" | "payments:write" | "received:write" | "mail:write" | "partners:write";
export type ApiToken = {
  id: string;
  userId: string;
  name: string;
  tokenHash: string;
  prefix: string;
  scopes: ApiTokenScope[];
  company: "JAPAN";
  expiresAt: string;
  lastUsedAt?: string;
  revokedAt?: string | null;
  createdById: string;
  createdAt: string;
  updatedAt: string;
};
export type AgentRequest = { id: string; tokenId: string; idempotencyKey: string; requestHash: string; result: unknown; createdAt: string; expiresAt: string };

export type InvoiceNumberSetting = {
  id: string;
  prefix: string;
  nextNumber: number;
  fiscalYear: number;
  createdAt: string;
  updatedAt: string;
};

export type ImportDocumentKind = "PURCHASE_ORDER" | "SUPPLIER_INVOICE" | "PACKING_LIST" | "WAYBILL" | "IMPORT_PERMIT" | "BROKER_INVOICE" | "TAX_PAYMENT" | "OTHER";
export type ImportShipmentStatus = "OPEN" | "CLEARED" | "CLOSED";
export type ImportOrderItemKind = "BAG" | "PRINTED" | "BOX" | "TEXTILE" | "LIGHTING" | "FURNITURE" | "OTHER";
export type ImportOrderItem = {
  id: string; name: string; quantity?: number; unit?: string; note?: string; requestedDeliveryDate?: string; kind?: ImportOrderItemKind;
};
export type ImportOrder = {
  id: string; clientId?: string; orderNumber?: string; orderedAt?: string; requestedDeliveryDate?: string; memo?: string; items: ImportOrderItem[];
};
export type ImportStage = { key: string; label: string; startedAt?: string; plannedAt?: string; completedAt?: string; memo?: string };
export type ImportFieldSource = "DOCUMENT" | "MANUAL";
// Shared here so provenance and the client-safe fill helpers use the same keys without a circular import.
export type ImportFillKey = "permitNumber" | "permitDate" | "arrivalDate" | "supplierName" | "goodsValue" | "dutyAmount"
  | "importTaxNational" | "importTaxLocal" | "brokerFee" | "blNumber" | "invoiceNumber" | "brokerVendorId";
// One import (便): the customs figures of a shipment plus the paper trail attached from mail and received invoices.
export type ImportShipment = {
  id: string; company: "JAPAN" | "CHINA"; title: string; projectId?: string; supplierName?: string; brokerVendorId?: string;
  permitNumber?: string; permitDate?: string; arrivalDate?: string; folderMonth?: string;
  blNumber?: string; invoiceNumber?: string;   // reference numbers shared by the papers of one shipment
  goodsValue?: number; dutyAmount?: number; importTaxNational?: number; importTaxLocal?: number; brokerFee?: number; otherCost?: number;
  status: ImportShipmentStatus; memo?: string;
  orders?: ImportOrder[]; stages?: ImportStage[]; fieldSources?: Partial<Record<ImportFillKey, ImportFieldSource>>;
  createdById: string; createdAt: string; updatedAt: string; deletedAt?: string | null;
};

export type AppData = {
  appEdition?: "JAPAN" | "CHINA";
  seedVersion?: number;
  users: User[];
  clients: Client[];
  vendors: Vendor[];
  selectOptions: SelectOption[];
  projects: Project[];
  estimates: Estimate[];
  issuedInvoices: IssuedInvoice[];
  issuedInvoiceItems: IssuedInvoiceItem[];
  receivedInvoices: ReceivedInvoice[];
  mailFolders: MailFolder[];
  mailDocuments: MailDocument[];
  payments: Payment[];
  bankAccounts: BankAccount[];
  bankTransactions: BankTransaction[];
  accountingCategories: AccountingCategory[];
  bankRules: BankRule[];
  bankSyncStates: BankSyncState[];
  bankReconciliations: BankReconciliation[];
  bankTransfers?: BankTransfer[];
  bankSyncRuns?: BankSyncRun[];
  bankAiUsage?: Partial<Record<"JAPAN" | "CHINA", { day: string; count: number; lastRequestedAt: string }>>;
  attachments: Attachment[];
  auditLogs: AuditLog[];
  invoiceNumberSettings: InvoiceNumberSetting[];
  apiTokens?: ApiToken[];
  agentRequests?: AgentRequest[];
  obligationExclusions?: ObligationExclusion[];
  manualObligations?: ManualObligation[];
  payrollSettings?: PayrollSettings[];
  integrityAcknowledgements?: IntegrityAcknowledgement[];
  importShipments?: ImportShipment[];
  expenseClaims?: ExpenseClaim[];
  cardReceipts?: CardReceipt[];
};

export type IntegrityAcknowledgement = {
  id: string; company: "JAPAN" | "CHINA"; issueId: string; kind: import("@/lib/integrity-types").IntegrityKind; fingerprint: string;
  reason: string; batchId: string; createdAt: string; createdById: string; createdByName: string; updatedAt: string;
  revokedAt?: string; revokedById?: string; revokedByName?: string; revokeReason?: string;
};

export type PayrollSettings = {
  id: string; company: "JAPAN" | "CHINA"; mode: "DEFAULT" | "CUSTOM"; categoryIds: string[];
  createdById: string; updatedById: string; createdAt: string; updatedAt: string;
};

export type ProjectMoney = {
  contractAmount: number | null;
  invoicedAmount: number;
  paidIncomeAmount: number;
  unpaidIncomeAmount: number;
  receivedInvoiceTotal: number;
  paidExpenseAmount: number;
  unpaidExpenseAmount: number;
  grossProfit: number;
  grossProfitRate: number;
};
