// ============================================
// إعدادات Supabase - ضع بيانات مشروعك هنا
// ============================================

const SUPABASE_URL = 'https://qgztmnzljmmjhrbfdhlf.supabase.co/rest/v1/'          // ← ضع Project URL هنا
const SUPABASE_ANON_KEY = 'sb_publishable_TNwLifGBjBDO_MAUww-TpQ_jqU1rPlX'  // ← ضع anon public key هنا

// التحقق من أن المستخدم وضع المفاتيح
const isSupabaseConfigured = () => {
  return SUPABASE_URL && 
         !SUPABASE_URL.includes('xxxxxxxx') && 
         SUPABASE_ANON_KEY && 
         !SUPABASE_ANON_KEY.includes('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...')
}

// إنشاء عميل Supabase
let supabase = null

if (typeof window !== 'undefined' && window.supabase) {
  if (isSupabaseConfigured()) {
    supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    console.log('✅ Supabase متصل')
  } else {
    console.warn('⚠️ Supabase غير مُعدّ بعد. يتم استخدام البيانات المحلية.')
  }
}

// ============================================
// دوال القوالب (Templates)
// ============================================

async function sbGetTemplates() {
  if (!supabase) return null
  const { data, error } = await supabase
    .from('templates')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) {
    console.error('خطأ في جلب القوالب:', error.message)
    return null
  }
  return data
}

async function sbGetActiveTemplates() {
  if (!supabase) return null
  const { data, error } = await supabase
    .from('templates')
    .select('*')
    .eq('status', 'active')
    .order('created_at', { ascending: false })
  if (error) {
    console.error('خطأ في جلب القوالب النشطة:', error.message)
    return null
  }
  return data
}

async function sbAddTemplate(template) {
  if (!supabase) return { error: 'Supabase غير متصل' }
  const { data, error } = await supabase
    .from('templates')
    .insert([template])
    .select()
  return { data: data ? data[0] : null, error }
}

async function sbUpdateTemplate(id, updates) {
  if (!supabase) return { error: 'Supabase غير متصل' }
  const { data, error } = await supabase
    .from('templates')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
  return { data: data ? data[0] : null, error }
}

async function sbDeleteTemplate(id) {
  if (!supabase) return { error: 'Supabase غير متصل' }
  const { error } = await supabase
    .from('templates')
    .delete()
    .eq('id', id)
  return { error }
}

// ============================================
// دوال الطلبات (Orders)
// ============================================

async function sbCreateOrder(order) {
  if (!supabase) return { error: 'Supabase غير متصل' }
  const { data, error } = await supabase
    .from('orders')
    .insert([order])
    .select()
  return { data: data ? data[0] : null, error }
}

async function sbGetOrders() {
  if (!supabase) return null
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) {
    console.error('خطأ في جلب الطلبات:', error.message)
    return null
  }
  return data
}

// ============================================
// تسجيل دخول الإدمن عبر Supabase Auth (اختياري)
// ============================================

async function sbAdminLogin(email, password) {
  if (!supabase) return { error: 'Supabase غير متصل' }
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  return { data, error }
}

async function sbAdminLogout() {
  if (!supabase) return
  await supabase.auth.signOut()
}

async function sbGetSession() {
  if (!supabase) return null
  const { data: { session } } = await supabase.auth.getSession()
  return session
}
