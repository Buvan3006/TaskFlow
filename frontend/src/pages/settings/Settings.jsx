
import { useEffect, useState } from "react";
import "./Settings.css";

const SETTINGS_KEY = "taskflow_settings";

const defaultSettings = {
  theme: "light",
  notifications: true,
  emailUpdates: false,
  compactView: false,
};

function Settings() {
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY);
      return saved
        ? { ...defaultSettings, ...JSON.parse(saved) }
        : defaultSettings;
    } catch {
      return defaultSettings;
    }
  });

  const [savedMessage, setSavedMessage] = useState("");

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));

    const timer = setTimeout(() => setSavedMessage(""), 2500);
    return () => clearTimeout(timer);
  }, [settings]);

  const updateSetting = (key, value) => {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));
    setSavedMessage("Settings saved");
  };

  const resetSettings = () => {
    setSettings(defaultSettings);
    setSavedMessage("Settings restored to default");
  };

  return (
    <div className="settings-page">
      <div className="settings-header">
        <div>
          <span className="settings-eyebrow">PREFERENCES</span>
          <h1>Settings</h1>
          <p>Customize your TaskFlow experience.</p>
        </div>

        {savedMessage && (
          <span className="settings-saved-message">
            ✓ {savedMessage}
          </span>
        )}
      </div>

      <div className="settings-content">
        <section className="settings-section">
          <div className="settings-section-heading">
            <span className="settings-section-icon purple">◐</span>
            <div>
              <h2>Appearance</h2>
              <p>Choose how TaskFlow looks on your device.</p>
            </div>
          </div>

          <div className="settings-option">
            <div>
              <h3>Theme</h3>
              <p>Select your preferred interface theme.</p>
            </div>

            <div className="theme-options">
              <button
                className={`theme-option ${
                  settings.theme === "light" ? "selected" : ""
                }`}
                onClick={() => updateSetting("theme", "light")}
              >
                <span className="theme-preview light-preview">☀</span>
                Light
              </button>

              <button
                className={`theme-option ${
                  settings.theme === "dark" ? "selected" : ""
                }`}
                onClick={() => updateSetting("theme", "dark")}
              >
                <span className="theme-preview dark-preview">☾</span>
                Dark
              </button>
            </div>
          </div>

          <div className="settings-option">
            <div>
              <h3>Compact View</h3>
              <p>Reduce spacing to display more content.</p>
            </div>

            <button
              className={`settings-toggle ${
                settings.compactView ? "active" : ""
              }`}
              role="switch"
              aria-checked={settings.compactView}
              onClick={() =>
                updateSetting("compactView", !settings.compactView)
              }
            >
              <span />
            </button>
          </div>
        </section>

        <section className="settings-section">
          <div className="settings-section-heading">
            <span className="settings-section-icon green">♧</span>
            <div>
              <h2>Notifications</h2>
              <p>Manage your notification preferences.</p>
            </div>
          </div>

          <div className="settings-option">
            <div>
              <h3>Task Notifications</h3>
              <p>Enable reminders and task-related notifications.</p>
            </div>

            <button
              className={`settings-toggle ${
                settings.notifications ? "active" : ""
              }`}
              role="switch"
              aria-checked={settings.notifications}
              onClick={() =>
                updateSetting("notifications", !settings.notifications)
              }
            >
              <span />
            </button>
          </div>

          <div className="settings-option">
            <div>
              <h3>Email Updates</h3>
              <p>Enable email productivity updates.</p>
            </div>

            <button
              className={`settings-toggle ${
                settings.emailUpdates ? "active" : ""
              }`}
              role="switch"
              aria-checked={settings.emailUpdates}
              onClick={() =>
                updateSetting("emailUpdates", !settings.emailUpdates)
              }
            >
              <span />
            </button>
          </div>
        </section>

        <section className="settings-section settings-danger-section">
          <div className="settings-section-heading">
            <span className="settings-section-icon orange">↻</span>
            <div>
              <h2>Reset Preferences</h2>
              <p>Restore all settings to their default values.</p>
            </div>
          </div>

          <button
            className="settings-reset-btn"
            onClick={() => {
              if (window.confirm("Reset all TaskFlow settings?")) {
                resetSettings();
              }
            }}
          >
            Reset Settings
          </button>
        </section>

        <p className="settings-footer">
          Your preferences are saved automatically in this browser.
        </p>
      </div>
    </div>
  );
}

export default Settings;
