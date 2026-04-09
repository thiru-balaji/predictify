import { Outlet } from "react-router-dom";

import TopNav from "./TopNav.jsx";

export default function AppShell({
  user,
  onLogout,
  userTag
}) {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[1500px] flex-col gap-6 px-4 py-5 sm:px-6 lg:px-8">
      <TopNav
        user={user}
        onLogout={onLogout}
        userTag={userTag}
      />

      <Outlet />
    </div>
  );
}
