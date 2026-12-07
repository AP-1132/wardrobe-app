import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import Button from "../components/common/Button";

export default function AccountPage() {
  const { currentUser, logout, updateName } = useAuth();
  const navigate = useNavigate();

  const currentName = currentUser?.displayName?.trim() || "User";
  const [isEditingName, setIsEditingName] = useState(false);
  const [draftName, setDraftName] = useState(currentName);
  const [isSaving, setIsSaving] = useState(false);

  const initials = currentName
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleSaveName = async (event) => {
    event.preventDefault();
    if (!draftName.trim()) return;

    try {
      setIsSaving(true);
      await updateName(draftName.trim());
      setIsEditingName(false);
    } catch (err) {
      console.error("Failed to update display name:", err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Account</h1>
          <p className="page-header__subtitle">
            Manage your profile and wardrobe preferences.
          </p>
        </div>
      </div>

      <div className="account-profile-header">
        <span className="avatar avatar--lg">{initials}</span>
        <div>
          <h2 className="account-profile-header__name">{currentName}</h2>
          <p className="account-profile-header__email">{currentUser?.email}</p>
        </div>
      </div>

      <div className="account-grid">
        <div className="info-card">
          <div className="info-card__top">
            <h2 className="info-card__heading">Account Information</h2>
            {!isEditingName && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setDraftName(currentName);
                  setIsEditingName(true);
                }}
              >
                Edit Name
              </Button>
            )}
          </div>

          <dl className="account-fields">
            <div className="account-fields__item">
              <dt>NAME</dt>
              <dd>
                {isEditingName ? (
                  <form className="account-name-form" onSubmit={handleSaveName}>
                    <input
                      type="text"
                      className="form-input"
                      value={draftName}
                      disabled={isSaving}
                      onChange={(event) => setDraftName(event.target.value)}
                    />
                    <Button type="submit" size="sm" disabled={isSaving}>
                      Save
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={isSaving}
                      onClick={() => setIsEditingName(false)}
                    >
                      Cancel
                    </Button>
                  </form>
                ) : (
                  currentName
                )}
              </dd>
            </div>

            <div className="account-fields__item">
              <dt>EMAIL</dt>
              <dd>{currentUser?.email}</dd>
            </div>
          </dl>
        </div>

        <div className="info-card">
          <h2 className="info-card__heading">Your session</h2>
          <p className="info-card__sub">
            You&apos;re signed in as {currentName}. Logging out won&apos;t
            remove your wardrobe or saved outfits.
          </p>
          <div className="account-session-actions">
            <Button variant="secondary" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
