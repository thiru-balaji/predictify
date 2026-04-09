import AuthForm from "../components/AuthForm.jsx";
import { useNavigate } from "react-router-dom";

export default function LoginPage({ onAuthenticate, loading, error }) {
  const navigate = useNavigate();

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[1400px] items-center px-4 py-6 sm:px-6 lg:px-8">
      <AuthForm
        onAuthenticate={async (mode, payload) => {
          const ok = await onAuthenticate(mode, payload);
          if (ok) {
            navigate("/explore", { replace: true });
          }
        }}
        loading={loading}
        error={error}
      />
    </main>
  );
}
