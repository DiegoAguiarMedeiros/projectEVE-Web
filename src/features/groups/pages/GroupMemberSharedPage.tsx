import { useTranslation } from "react-i18next";
import { CONFIG } from "src/config-global";
import { GroupMemberSharedView } from "./GroupMemberSharedView";

export default function GroupMemberSharedPage() {
  const { t } = useTranslation();
  return (
    <>
      <title>{`${t("groups.tabs.shared")} - ${CONFIG.appName}`}</title>
      <GroupMemberSharedView />
    </>
  );
}
