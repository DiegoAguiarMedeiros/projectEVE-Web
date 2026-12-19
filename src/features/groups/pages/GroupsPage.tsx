import { useTranslation } from "react-i18next";
import { CONFIG } from "src/config-global";
import { GroupsView } from "./GroupsView";

export default function GroupsPage() {
  const { t } = useTranslation();
  return (
    <>
      <title>{`${t("groups.title")} - ${CONFIG.appName}`}</title>
      <GroupsView />
    </>
  );
}
