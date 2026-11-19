import { Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { authService } from "@/services/authService";

// Last answer from the server, kept while moving between pages so a logged-in user doesn't get a blank
// screen (looks like a full reload) on every click. Each page still re-checks in the background.
let lastStatus: { auth: boolean; banned: boolean } | null = null;
export const clearAuthStatus = () => { lastStatus = null; };

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const [isLoading, setIsLoading] = useState(!lastStatus?.auth);
  const [isAuthenticated, setIsAuthenticated] = useState(lastStatus?.auth ?? false);
  const [isBanned, setIsBanned] = useState(lastStatus?.banned ?? false);

  useEffect(() => {
    const checkAuthStatus = async () => {
      try {
        const response = await authService.verifyUser();

        const auth = response?.message !== "Please log in again.";
        const banned = auth && Boolean(response?.acc_status && response.acc_status !== "Okay");
        lastStatus = { auth, banned };
        setIsAuthenticated(auth);
        setIsBanned(banned);
      } catch (error) {
        console.error("Authentication error:", error);
        lastStatus = null;
        setIsAuthenticated(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuthStatus();
  }, []);

  if (isLoading) return null; // or a spinner if preferred

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (isBanned) return <Navigate to="/banned" replace />;

  return <>{children}</>;
};

export default ProtectedRoute;
