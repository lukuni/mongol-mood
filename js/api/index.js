// Мэдээллийн давхарга: Supabase (cloud) эсвэл браузер дотрох демо (demo)
import { SUPABASE_URL, SUPABASE_KEY } from '../config.js';
export const MODE = SUPABASE_URL && SUPABASE_KEY ? 'cloud' : 'demo';
export const api = (await import(MODE === 'cloud' ? './cloud.js' : './demo.js')).default;

// алдааны мессежийг монгол болгох
const ERR = [
  [/invalid login credentials/i, 'Имэйл эсвэл нууц үг буруу байна.'],
  [/user already registered/i, 'Энэ имэйлээр бүртгэл аль хэдийн байна. «Нэвтрэх» хэсгээр орно уу.'],
  [/password should be at least|weak password/i, 'Нууц үг хамгийн багадаа 6 тэмдэгт байх ёстой.'],
  [/email not confirmed/i, 'Имэйлээ баталгаажуулаагүй байна. Supabase дээр «Confirm email»-ийг унтраах эсвэл имэйлээ шалгана уу.'],
  [/unable to validate email|invalid email/i, 'Имэйл хаяг буруу байна.'],
  [/different from the old password/i, 'Шинэ нууц үг хуучнаасаа өөр байх ёстой.'],
  [/auth session missing|session.*expired|jwt expired/i, 'Нэвтрэлтийн хугацаа дууссан. Дахин нэвтэрч эсвэл нууц үг сэргээх хүсэлтээ дахин илгээнэ үү.'],
  [/for security purposes|over_email_send_rate_limit/i, 'Саяхан хүсэлт илгээсэн байна. 1 минут орчим хүлээгээд дахин оролдоно уу.'],
  [/not authorized|email_address_not_authorized|error sending recovery/i, 'Энэ имэйл рүү одоогоор илгээж чадсангүй. Админд (санал хүсэлтээр) хандана уу.'],
  [/demo_reset/, 'Демо горимд имэйл илгээх боломжгүй. Supabase холбогдсон үед ажиллана.'],
  [/rate limit|too many/i, 'Хэт олон оролдлого хийлээ. Түр хүлээгээд дахин оролдоно уу.'],
  [/profiles_username_key|username_taken|duplicate key.*username/i, 'Энэ хэрэглэгчийн нэр аль хэдийн бүртгэлтэй байна.'],
  [/profiles_username_check|username_invalid/i, 'Хэрэглэгчийн нэр 3–20 тэмдэгт, зөвхөн латин жижиг үсэг, тоо, _ байна.'],
  [/not_friends/, 'Зөвхөн найзтайгаа чатлах боломжтой.'],
  [/blocked/, 'Энэ хэрэглэгчтэй харилцах боломжгүй (хаагдсан).'],
  [/code_not_found/, 'Урилгын код олдсонгүй.'],
  [/own_code/, 'Энэ бол таны өөрийн урилгын код.'],
  [/title_required/, 'Бүлгийн нэрийг бичнэ үү.'],
  [/members_required/, 'Дор хаяж нэг найзаа сонгоно уу.'],
  [/row-level security|not_allowed|permission denied/i, 'Энэ үйлдлийг хийх эрхгүй байна.'],
  [/feedback_empty/, 'Санал хүсэлтээ бичнэ үү.'],
  [/feedback_limit/, 'Өнөөдөр хэт олон санал илгээсэн байна. Маргааш дахин илгээнэ үү.'],
  [/ai_quota/, 'Өнөөдрийн AI хүсэлтийн хязгаар дууслаа. Маргааш дахин оролдоно уу.'],
  [/ai_unavailable/, 'AI туслах хараахан тохируулагдаагүй байна (Vercel дээр GEMINI_API_KEY нэмнэ).'],
  [/ai_busy/, 'AI түр завгүй байна. Хэдэн секундийн дараа дахин оролдоно уу.'],
  [/ai_failed/, 'AI хариулж чадсангүй. Дахин оролдоно уу.'],
  [/ai_timeout/, 'AI удаан хариулсангүй. Дахин оролдоно уу.'],
  [/ai_local/, 'AI туслах зөвхөн Vercel дээр ажиллана (компьютер дээр python серверээр ажиллахгүй).'],
  [/ai_demo|ai_needs_supabase/, 'AI туслах Supabase холбогдсон үед ажиллана.'],
  [/failed to fetch|network/i, 'Интернэт холболтоо шалгана уу.'],
];
export function errText(e) {
  const m = String(e?.message || e || '');
  for (const [re, t] of ERR) if (re.test(m)) return t;
  return m || 'Алдаа гарлаа.';
}
