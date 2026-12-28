"use client";

import { LogInButton } from "@/components/logInButton";
import { FundingNotice } from "@/components/funding-notice";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import {
  LoginResponse,
  useGetUser,
  useLogin,
  UserObject,
} from "@/hooks/api/users";
import { apiClient } from "@/lib/api";
import { useAuth0 } from "@auth0/auth0-react";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { bebas } from "@/app/fonts";
import { OnboardingProcess } from "@/components/onboarding-process/component";
import { OnboardingProcessProvider } from "@/components/onboarding-process/context";

// Define the context type that includes the user data and token
export interface UserContextType {
  user: UserObject | null;
  logout: () => void;
}

export const UserContext = createContext<UserContextType | null>(null);

export const UserContextProvider = UserContext.Provider;

interface UserProviderProps {
  children: React.ReactNode;
}

export function UserProvider({ children }: UserProviderProps) {
  const {
    user: auth0User,
    isLoading,
    logout,
    isAuthenticated,
    getAccessTokenSilently,
  } = useAuth0();
  const [loggedUser, setLoggedUser] = useState<LoginResponse | null>(null);
  const { data: userData } = useGetUser({
    userId: loggedUser?.id,
  });
  const {
    mutate: loginUser,
    isError,
    isPending,
  } = useLogin({
    onSuccess: (data) => setLoggedUser(data),
  });

  // Auth0 returns a new user object each time it renews the token, so the effect
  // depends on the values: logging in again would remount the page in use.
  const externalId = auth0User?.sub;
  const email = auth0User?.email ?? "";
  const emailVerified = auth0User?.email_verified ?? false;

  useEffect(() => {
    if (externalId) {
      apiClient.setTokenProvider(() => getAccessTokenSilently());
      loginUser({ email, externalId, emailVerified });
    }
  }, [externalId, email, emailVerified, loginUser, getAccessTokenSilently]);

  const useMemoProjectSomaLogo = useMemo(() => {
    return (
      <div className="flex items-center justify-center">
        <h1
          className={cn(
            bebas.className,
            "md:text-8xl text-6xl font-bold text-primary",
          )}
        >
          PROJECT SOMA
        </h1>
      </div>
    );
  }, []);

  // The pages wait for the login: what they load depends on who is asking
  const isLoggingIn = isAuthenticated && !loggedUser && !isError;

  if (isLoading || isPending || isLoggingIn) {
    return (
      <div className="flex flex-col items-center justify-center h-screen gap-4">
        {useMemoProjectSomaLogo}
        <Spinner />
        <p>Carregant...</p>
      </div>
    );
  }

  if (isError && !userData) {
    return (
      <div className="flex flex-col items-center justify-center h-screen gap-4">
        {useMemoProjectSomaLogo}
        <h1 className="text-2xl font-bold">Error</h1>
        <p className="text-gray-600">No s&apos;ha pogut iniciar la sessió</p>
        <LogInButton label="Reintentar" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-dvh flex-col">
        <div className="flex flex-1 flex-col items-center justify-center gap-4">
          {useMemoProjectSomaLogo}
          <LogInButton label="Iniciar sessió" />
        </div>
        <FundingNotice className="px-6 pb-8" />
      </div>
    );
  }

  return (
    <UserContext.Provider
      value={{
        user: userData || null,
        logout: () =>
          logout({
            logoutParams: {
              returnTo: window.location.origin,
            },
          }),
      }}
    >
      {userData && userData.onboardingCompletedAt == null ? (
        <OnboardingProcessProvider>
          <OnboardingProcess />
        </OnboardingProcessProvider>
      ) : (
        children
      )}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
}
