import { useState, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { AddWidgetModal } from "@/components/Widgets/AddWidgetModal";

const NAV_ITEMS = [
  { to: "/", label: "Dashboard", icon: "📊" },
  { to: "/settings", label: "Settings", icon: "⚙️" },
];

const LEAVE_DELAY_MS = 250;
const EXPANDED_WIDTH_REM = 14; // w-56

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const location = useLocation();
  const leaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleMouseEnter = () => {
    if (leaveTimerRef.current !== null) {
      clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
    setCollapsed(false);
  };

  const handleMouseLeave = () => {
    leaveTimerRef.current = setTimeout(() => {
      setCollapsed(true);
    }, LEAVE_DELAY_MS);
  };

  return (
    <>
      <aside
        className={`fixed left-0 top-0 z-30 flex h-screen flex-col border-r border-gray-200 bg-gray-50 shadow-lg transition-transform duration-300 ease-out will-change-transform dark:border-gray-800 dark:bg-gray-900 ${
          collapsed
            ? "-translate-x-[calc(100%-4rem)]"
            : "translate-x-0 shadow-xl"
        }`}
        style={{ width: `${EXPANDED_WIDTH_REM}rem` }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <div className="flex h-14 items-center border-b border-gray-200 dark:border-gray-800 px-3">
          <span className="flex-1 text-left text-lg font-bold text-primary-500 whitespace-nowrap">
            DataViz
          </span>
          <span className="w-8 text-center text-lg font-bold text-primary-500">
            DV
          </span>
        </div>

        <nav className="flex-1 space-y-1 p-2">
          {NAV_ITEMS.map((item) => {
            const isActive = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center rounded-lg px-3 py-2 text-sm transition-colors ${
                  isActive
                    ? "bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 font-medium"
                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <span className="flex-1 text-left whitespace-nowrap">
                  {item.label}
                </span>
                <span className="w-8 text-center text-lg">{item.icon}</span>
              </Link>
            );
          })}

          {/* Add Widget button */}
          <button
            onClick={() => setShowAddModal(true)}
            className={`flex items-center rounded-lg px-3 py-2 text-sm transition-colors w-full text-left
              text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 font-medium`}
          >
            <span className="flex-1 whitespace-nowrap">Add Widget</span>
            <span className="w-8 text-center text-lg">+</span>
          </button>
        </nav>

        <div className="border-t border-gray-200 dark:border-gray-800 px-3 py-3">
          <div className="flex items-center text-xs text-gray-400">
            <span className="flex-1 text-left whitespace-nowrap">
              DataViz v1.0
            </span>
            <span className="w-8 text-center">v1</span>
          </div>
        </div>
      </aside>

      <AddWidgetModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
      />
    </>
  );
}
