import { useAuth } from "@/hooks/useAuth";
import { isEarlyAccessUser } from "@/lib/public-entry";
import { PropsWithChildren } from "react";
import { Navigate, useLocation, useSearchParams } from "react-router-dom";

export default function BlankLayout({ children }: PropsWithChildren) {
  const { isAuth, user } = useAuth();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const isWaitlistUser = isEarlyAccessUser(user);

  if (isWaitlistUser && location.pathname !== "/early-access") {
    return <Navigate to="/early-access" replace />;
  }

  if (isAuth && !isWaitlistUser) {
    return <Navigate to={searchParams.get("returnUrl") ?? "/dashboard"} />;
  }

  return <div className="min-h-screen">{children}</div>;
}
