import { SignInForm } from "@/components/AuthForms";

type Props = {
  searchParams: Promise<{ status?: string | string[] }>;
};

export const instant = false;

export default async function SignInPage({ searchParams }: Props) {
  const params = await searchParams;
  const status = Array.isArray(params.status)
    ? params.status[0]
    : params.status;
  return <SignInForm status={status} />;
}
