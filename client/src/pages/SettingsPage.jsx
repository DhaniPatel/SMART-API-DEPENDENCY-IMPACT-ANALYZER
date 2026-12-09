
import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";

export function SettingsPage() {
  const { user, updateProfile, changePassword, logout } = useAuth();

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const [profileMessage, setProfileMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [profileError, setProfileError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const inputClass =
    "mt-2 w-full rounded-lg border border-slate-600 bg-slate-950 px-4 py-3 text-white placeholder-slate-400 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20";

  async function handleProfileSubmit(event) {
    event.preventDefault();
    setProfileMessage("");
    setProfileError("");

    try {
      setProfileLoading(true);
      await updateProfile({ name, email });
      setProfileMessage("Profile updated successfully.");
    } catch (error) {
      setProfileError(
        error.response?.data?.message || error.message || "Unable to update profile."
      );
    } finally {
      setProfileLoading(false);
    }
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();
    setPasswordMessage("");
    setPasswordError("");

    if (newPassword.length < 8) {
      setPasswordError("New password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirm password do not match.");
      return;
    }

    try {
      setPasswordLoading(true);
      await changePassword({ currentPassword, newPassword });

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordMessage("Password changed successfully.");
    } catch (error) {
      setPasswordError(
        error.response?.data?.message || error.message || "Unable to change password."
      );
    } finally {
      setPasswordLoading(false);
    }
  }

  const createdDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString()
    : "Not available";

  return (
    <section className="mx-auto max-w-5xl space-y-8 text-white">
      <div>
        <p className="text-sm font-semibold uppercase tracking-widest text-cyan-400">
          Account Management
        </p>
        <h1 className="mt-2 text-3xl font-bold text-white">Settings</h1>
        <p className="mt-2 text-white">
          Manage your profile, password and account information.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-700 bg-slate-900 p-6">
        <h2 className="text-xl font-semibold text-white">Profile Information</h2>
        <p className="mt-1 text-sm text-white">
          Update your personal account details.
        </p>

        <form onSubmit={handleProfileSubmit} className="mt-6 space-y-5">
          <div>
            <label className="font-medium text-white">Full Name</label>
            <input
              className={inputClass}
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoComplete="name"
              required
              minLength={2}
              maxLength={100}
            />
          </div>

          <div>
            <label className="font-medium text-white">Email Address</label>
            <input
              className={inputClass}
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </div>

          {profileMessage && (
            <p className="text-sm text-green-400">{profileMessage}</p>
          )}
          {profileError && (
            <p className="text-sm text-red-400">{profileError}</p>
          )}

          <button
            type="submit"
            disabled={profileLoading}
            className="rounded-lg bg-cyan-500 px-5 py-3 font-semibold text-white hover:bg-cyan-600 disabled:opacity-50"
          >
            {profileLoading ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>

      <div className="rounded-2xl border border-slate-700 bg-slate-900 p-6">
        <h2 className="text-xl font-semibold text-white">Change Password</h2>
        <p className="mt-1 text-sm text-white">
          Use your current password to set a new one.
        </p>

        <form onSubmit={handlePasswordSubmit} className="mt-6 space-y-5">
          <div>
            <label className="font-medium text-white">Current Password</label>
            <input
              className={inputClass}
              type="password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          <div>
            <label className="font-medium text-white">New Password</label>
            <input
              className={inputClass}
              type="password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
            />
          </div>

          <div>
            <label className="font-medium text-white">Confirm New Password</label>
            <input
              className={inputClass}
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              autoComplete="new-password"
              required
            />
          </div>

          {passwordMessage && (
            <p className="text-sm text-green-400">{passwordMessage}</p>
          )}
          {passwordError && (
            <p className="text-sm text-red-400">{passwordError}</p>
          )}

          <button
            type="submit"
            disabled={passwordLoading}
            className="rounded-lg bg-cyan-500 px-5 py-3 font-semibold text-white hover:bg-cyan-600 disabled:opacity-50"
          >
            {passwordLoading ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>

      <div className="rounded-2xl border border-slate-700 bg-slate-900 p-6">
        <h2 className="text-xl font-semibold text-white">Account Information</h2>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm text-white">Account Role</p>
            <p className="mt-1 font-semibold text-white">
              {user?.role || "Not available"}
            </p>
          </div>

          <div>
            <p className="text-sm text-white">Member Since</p>
            <p className="mt-1 font-semibold text-white">{createdDate}</p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-red-500/30 bg-slate-900 p-6">
        <h2 className="text-xl font-semibold text-white">Logout</h2>
        <p className="mt-1 text-sm text-white">
          Sign out of your Smart API Dependency Impact Analyzer account.
        </p>

        <button
          type="button"
          onClick={logout}
          className="mt-5 rounded-lg border border-red-500 px-5 py-3 font-semibold text-white hover:bg-red-500/20"
        >
          Logout
        </button>
      </div>
    </section>
  );
}
