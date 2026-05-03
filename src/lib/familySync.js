import { createClient } from "@supabase/supabase-js";

const rawSupabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || "";
// 自动适配当前页面协议，避免 HTTPS 页面请求 HTTP API 的混合内容问题
const supabaseUrl = rawSupabaseUrl ? rawSupabaseUrl.replace(/^http:/, location.protocol) : "";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || "";
const familyCode = import.meta.env.VITE_FAMILY_SPACE_CODE?.trim() || "local";

let supabase = null;
try {
  if (supabaseUrl && supabaseAnonKey) {
    supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
  }
} catch (error) {
  console.error("Supabase client initialization failed:", error);
}

export function getFamilyCode() {
  return familyCode;
}

export async function getAuthSession() {
  if (!supabase) return null;
  const { data: { session }, error } = await supabase.auth.getSession();
  if (error) throw error;
  return session;
}

export function subscribeToAuthChanges(callback) {
  if (!supabase) return () => {};
  const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session);
  });
  return () => subscription.unsubscribe();
}

export async function signInWithEmail(email, password) {
  if (!supabase) throw new Error("Supabase not configured");
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function signOutAuth() {
  if (!supabase) return;
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function loadCloudFamilyState() {
  if (!supabase) return null;
  const timeoutMs = 8000;
  const fetchPromise = supabase
    .from("family_spaces")
    .select("state_json, updated_at")
    .eq("code", familyCode)
    .maybeSingle();

  const timeoutPromise = new Promise((_, reject) => {
    setTimeout(() => reject(new Error("Cloud connection timeout")), timeoutMs);
  });

  const { data, error } = await Promise.race([fetchPromise, timeoutPromise]);

  if (error) throw error;

  if (!data?.state_json) return null;

  return {
    state: data.state_json,
    updatedAt: data.updated_at || null,
  };
}

export async function saveCloudFamilyState(state) {
  if (!supabase) return null;
  const payload = {
    code: familyCode,
    state_json: state,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from("family_spaces")
    .upsert(payload)
    .select("updated_at")
    .single();

  if (error) throw error;

  return data?.updated_at || payload.updated_at;
}

/* ============================================================
   Storage  helpers — 图片/语音文件上传与删除
   ============================================================ */

function getStoragePathPrefix(memberId, dateKey) {
  return `${familyCode}/${dateKey}/${memberId}`;
}

export async function uploadLogFile(file, memberId, dateKey) {
  if (!supabase) throw new Error("Supabase not configured");
  const ext = file.name.split(".").pop() || "bin";
  const path = `${getStoragePathPrefix(memberId, dateKey)}/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { data, error } = await supabase.storage
    .from("family-logs")
    .upload(path, file, { upsert: true });

  if (error) {
    // bucket 不存在时给出友好提示
    if (error.message?.includes("bucket") || error.message?.includes("Bucket")) {
      throw new Error("Storage bucket 'family-logs' 不存在，请在 Supabase 控制台创建。");
    }
    throw error;
  }

  const { data: urlData } = supabase.storage.from("family-logs").getPublicUrl(data.path);
  return urlData.publicUrl;
}

export async function deleteLogFileByUrl(url) {
  if (!supabase || !url) return;
  try {
    const urlObj = new URL(url);
    const pathParts = urlObj.pathname.split("/");
    // 去掉前面的 /storage/v1/object/public/family-logs/ 前缀
    const bucketIndex = pathParts.findIndex((p) => p === "family-logs");
    const path = pathParts.slice(bucketIndex + 1).join("/");
    if (path) {
      await supabase.storage.from("family-logs").remove([path]);
    }
  } catch {
    // 静默处理删除失败，不影响主流程
  }
}