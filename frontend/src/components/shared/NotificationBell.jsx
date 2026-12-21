import { useState, useEffect } from "react";
import { Bell } from "lucide-react";
import api from "../../api/client.js";

export default function NotificationBell({ appSlug }) {
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);

  const load = async () => {
    try {
      const url = appSlug ? "/notifications?app=" + encodeURIComponent(appSlug) : "/notifications";
      const res = await api.get(url);
      const d = res?.data?.data || res?.data;
      const items = Array.isArray(d?.items) ? d.items : (Array.isArray(d) ? d : []);
      setNotifications(items);
    } catch (e) {}
  };

  useEffect(() => {
    load();
    const timer = setInterval(load, 30000);
    return () => clearInterval(timer);
  }, [appSlug]);

  const markRead = async (id) => {
    try {
      await api.post("/notifications/" + id + "/read");
      setNotifications((prev) => prev.filter((n) => n._id !== id));
    } catch (e) {}
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Notifications"
        className="relative p-2 text-theme-muted hover:text-theme-text rounded-lg hover:bg-background-alt"
      >
        <Bell className="w-[18px] h-[18px]" />
        {notifications.length > 0 && (
          <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
            {notifications.length}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto bg-background border border-theme-border rounded-xl shadow-xl z-50">
          <div className="px-4 py-2.5 border-b border-theme-border text-xs font-semibold text-theme-text">
            Notifications
          </div>
          {notifications.length === 0 ? (
            <div className="p-4 text-xs text-theme-muted text-center">No notifications</div>
          ) : (
            <ul className="divide-y divide-theme-border">
              {notifications.map((n) => (
                <li
                  key={n._id}
                  onClick={() => markRead(n._id)}
                  className="px-4 py-3 hover:bg-background-alt cursor-pointer"
                >
                  <div className="text-sm font-semibold text-theme-text">{n.title}</div>
                  {n.body && (
                    <div className="text-xs text-theme-muted mt-0.5 whitespace-pre-wrap">{n.body}</div>
                  )}
                  <div className="text-[10px] text-theme-muted mt-1">
                    {n.createdAt ? new Date(n.createdAt).toLocaleString() : ""}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
