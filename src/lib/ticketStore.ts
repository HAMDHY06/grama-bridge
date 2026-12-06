import { promises as fs } from "fs";
import path from "path";
import {
  addDoc,
  collection,
  doc,
  getDocs,
  orderBy,
  query,
  updateDoc,
} from "firebase/firestore";
import { getFirebaseDb, isFirebaseConfigured } from "./firebase";
import { maskNic } from "./nic";
import { SupportedLang, WorkflowId } from "./workflows";

export type TicketStatus =
  | "pending_review"
  | "verified_ready"
  | "needs_documents"
  | "completed";

export interface CivicTicket {
  id: string;
  ticketCode: string;
  workflowId: WorkflowId;
  lang: SupportedLang;
  citizenName: string;
  nicMasked: string;
  gnDivision: string;
  purposeOrSummary: string;
  crossCheckStatus: "matched" | "mismatch_flagged" | "not_checked";
  crossCheckNotes: string;
  status: TicketStatus;
  officerNote?: string;
  createdAt: string;
  expiresAt: string;
}

const LOCAL_STORE_PATH = path.join(process.cwd(), ".grama-tickets.json");

async function readLocalTickets(): Promise<CivicTicket[]> {
  try {
    const raw = await fs.readFile(LOCAL_STORE_PATH, "utf-8");
    return JSON.parse(raw) as CivicTicket[];
  } catch {
    return [];
  }
}

async function writeLocalTickets(tickets: CivicTicket[]): Promise<void> {
  await fs.writeFile(LOCAL_STORE_PATH, JSON.stringify(tickets, null, 2), "utf-8");
}

export async function createCivicTicket(
  input: Omit<CivicTicket, "id" | "ticketCode" | "createdAt" | "expiresAt" | "status"> & {
    nicRaw?: string;
  }
): Promise<{ ticket: CivicTicket; backend: "firebase" | "local" }> {
  const now = new Date();
  const expires = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const ticketCode = `GB-${now.getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

  const baseTicket: Omit<CivicTicket, "id"> = {
    ticketCode,
    workflowId: input.workflowId,
    lang: input.lang,
    citizenName: input.citizenName,
    nicMasked: input.nicRaw ? maskNic(input.nicRaw) : input.nicMasked,
    gnDivision: input.gnDivision,
    purposeOrSummary: input.purposeOrSummary,
    crossCheckStatus: input.crossCheckStatus,
    crossCheckNotes: input.crossCheckNotes,
    status: "pending_review",
    officerNote: "",
    createdAt: now.toISOString(),
    expiresAt: expires.toISOString(),
  };

  const db = getFirebaseDb();
  if (db && isFirebaseConfigured()) {
    const ref = await addDoc(collection(db, "grama_tickets"), baseTicket);
    return { ticket: { id: ref.id, ...baseTicket }, backend: "firebase" };
  }

  const localTickets = await readLocalTickets();
  const created: CivicTicket = { id: ticketCode, ...baseTicket };
  localTickets.unshift(created);
  await writeLocalTickets(localTickets);
  return { ticket: created, backend: "local" };
}

export async function listCivicTickets(): Promise<{
  tickets: CivicTicket[];
  backend: "firebase" | "local";
}> {
  const db = getFirebaseDb();
  if (db && isFirebaseConfigured()) {
    const q = query(collection(db, "grama_tickets"), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    const tickets = snap.docs.map(
      (d) => ({ id: d.id, ...(d.data() as Omit<CivicTicket, "id">) })
    );
    return { tickets, backend: "firebase" };
  }

  const tickets = await readLocalTickets();
  return { tickets, backend: "local" };
}

export async function updateCivicTicketStatus(
  id: string,
  status: TicketStatus,
  officerNote?: string
): Promise<{ ok: boolean; backend: "firebase" | "local" }> {
  const db = getFirebaseDb();
  if (db && isFirebaseConfigured()) {
    await updateDoc(doc(db, "grama_tickets", id), {
      status,
      ...(officerNote !== undefined ? { officerNote } : {}),
    });
    return { ok: true, backend: "firebase" };
  }

  const tickets = await readLocalTickets();
  const idx = tickets.findIndex((t) => t.id === id || t.ticketCode === id);
  if (idx === -1) return { ok: false, backend: "local" };
  tickets[idx] = {
    ...tickets[idx],
    status,
    ...(officerNote !== undefined ? { officerNote } : {}),
  };
  await writeLocalTickets(tickets);
  return { ok: true, backend: "local" };
}
