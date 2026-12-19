import { useTranslation } from "react-i18next";
import { CONFIG } from "src/config-global";
import { GroupSharesSettingsView } from "./GroupSharesSettingsView";

export default function GroupSharesSettingsPage() {
  const { t } = useTranslation();

  return (
    <>
      <title>{`${t("groups.share.manage_button")} - ${CONFIG.appName}`}</title>
      <GroupSharesSettingsView />
    </>
  );
}
