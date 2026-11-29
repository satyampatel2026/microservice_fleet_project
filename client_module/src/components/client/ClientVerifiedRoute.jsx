import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { getClientProfile } from "../../services/clientService";
import { getVehicles } from "../../services/vehicleService";

export default function ClientVerifiedRoute() {
  const [state, setState] = useState("checking");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function checkVerification() {
      setState("checking");

      try {
        const [profileResult, vehiclesResult] = await Promise.all([
          getClientProfile(),
          getVehicles(),
        ]);

        const profileVerified =
          profileResult.data?.business_verification_status === "verified";

        const vehicles = Array.isArray(vehiclesResult.data)
          ? vehiclesResult.data
          : [];

        const hasVerifiedVehicle = vehicles.some(
          (vehicle) => vehicle.approval_status === "verified"
        );

        if (cancelled) return;

        if (!profileVerified) {
          setState("profile");
        } else if (!hasVerifiedVehicle) {
          setState("vehicle");
        } else {
          setState("ready");
        }
      } catch {
        if (!cancelled) setState("error");
      }
    }

    checkVerification();

    return () => {
      cancelled = true;
    };
  }, [retry]);

  if (state === "checking") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#090b12] text-sm text-white">
        Checking profile and vehicle verification...
      </main>
    );
  }

  if (state === "error") {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#090b12] p-6 text-white">
        <p>Unable to check your verification status.</p>
        <button
          type="button"
          onClick={() => setRetry((value) => value + 1)}
          className="rounded-lg bg-violet-500 px-4 py-2"
        >
          Retry
        </button>
      </main>
    );
  }

  if (state === "profile") {
    return <Navigate to="/client/profile" replace />;
  }

  if (state === "vehicle") {
    return <Navigate to="/client/vehicles" replace />;
  }

  return <Outlet />;
}