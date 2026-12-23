import crypto from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL || '';
// Strictly separate service-role vs anon key; prefer service role on backend only if explicitly set
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || '';
const activeKey = supabaseServiceKey || supabaseAnonKey;

let supabase = null;
let isConfigured = false;

if (supabaseUrl && activeKey) {
  try {
    supabase = createClient(supabaseUrl, activeKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    isConfigured = true;
    console.log(
      `✅ [Supabase] Connected (${supabaseServiceKey ? 'service-role backend' : 'anon key'})`
    );
  } catch (error) {
    console.warn('⚠️ [Supabase] Initialization failed:', error.message);
  }
} else {
  console.log('ℹ️ [Supabase] Credentials not set in server/.env. Using local persistence fallback.');
}

// In-memory repository for local fallback mode (inquiries, samples, users, audit logs)
export const localStore = {
  inquiries: [],
  samples: [],
  users: [],
  auditLogs: [],

  addInquiry: (data) => {
    const record = {
      id: `inq_${crypto.randomUUID().slice(0, 8)}`,
      ...data,
      created_at: new Date().toISOString(),
      status: 'new',
    };
    localStore.inquiries.unshift(record);
    return record;
  },

  updateInquiryStatus: (id, status) => {
    const found = localStore.inquiries.find((i) => i.id === id);
    if (!found) return null;
    found.status = status;
    found.updated_at = new Date().toISOString();
    return found;
  },

  addSample: (data) => {
    const record = {
      id: `smp_${crypto.randomUUID().slice(0, 8)}`,
      ...data,
      created_at: new Date().toISOString(),
      status: 'pending',
    };
    localStore.samples.unshift(record);
    return record;
  },

  updateSampleStatus: (id, status) => {
    const found = localStore.samples.find((s) => s.id === id);
    if (!found) return null;
    found.status = status;
    found.updated_at = new Date().toISOString();
    return found;
  },

  addUser: (data) => {
    const record = {
      id: `usr_${crypto.randomUUID().slice(0, 12)}`,
      ...data,
      created_at: new Date().toISOString(),
    };
    localStore.users.push(record);
    return record;
  },

  findUserByEmail: (email) =>
    localStore.users.find((u) => u.email === String(email || '').toLowerCase()) || null,

  findUserById: (id) => localStore.users.find((u) => u.id === id) || null,

  addAuditLog: ({ actorEmail, actorRole, action, resource, ip }) => {
    const entry = {
      id: `log_${crypto.randomUUID().slice(0, 8)}`,
      actor_email: actorEmail || 'anonymous',
      actor_role: actorRole || 'public',
      action,
      resource: resource || '',
      ip: ip || 'unknown',
      created_at: new Date().toISOString(),
    };
    localStore.auditLogs.unshift(entry);
    if (localStore.auditLogs.length > 200) {
      localStore.auditLogs.length = 200;
    }
    return entry;
  },
};

export { supabase, isConfigured };
