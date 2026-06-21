import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { type NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/protected";

  // Google/Supabase가 code 대신 error를 돌려보낸 경우 실제 원인을 그대로 노출
  const oauthError = searchParams.get("error_description") ?? searchParams.get("error");
  if (oauthError) {
    redirect(`/auth/error?error=${encodeURIComponent(oauthError)}`);
  }

  if (code) {
    const supabase = await createClient();

    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      // 인증 성공 시 지정된 경로 또는 보호된 페이지로 이동
      redirect(next);
    } else {
      // 코드 교환 실패 시 에러 페이지로 이동
      redirect(`/auth/error?error=${error.message}`);
    }
  }

  // 인증 코드가 없으면 에러 페이지로 이동
  redirect(`/auth/error?error=No code provided`);
}
