import { Clock01Icon, Home01Icon, Settings02Icon } from "@hugeicons/core-free-icons";
import { isSettled } from "../lib/types";
import { useApp, type Tab } from "../stores/useApp";
import { Icon } from "./Icon";
import { Segmented } from "./Segmented";

/** Home, History and Settings, as pill tabs in the title bar. */
export function SectionTabs() {
  const tab = useApp((s) => s.tab);
  const setTab = useApp((s) => s.setTab);
  // Running downloads, so they stay in view from History and Settings.
  const active = useApp((s) => s.queue.filter((e) => !isSettled(e.status)).length);

  return (
    <Segmented<Tab>
      label="Sections"
      size="sm"
      value={tab}
      onChange={setTab}
      options={[
        {
          value: "downloads",
          count: active,
          label: (
            <>
              <Icon icon={Home01Icon} size={16} /> Home
            </>
          ),
        },
        {
          value: "history",
          label: (
            <>
              <Icon icon={Clock01Icon} size={16} /> History
            </>
          ),
        },
        {
          value: "settings",
          label: (
            <>
              <Icon icon={Settings02Icon} size={16} /> Settings
            </>
          ),
        },
      ]}
    />
  );
}
