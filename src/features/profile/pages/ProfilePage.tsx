
import { CONFIG } from "src/config-global";
import { ProfileView } from "src/features/profile/pages/ProfileView";

export default function Page() {
    return (
        <>
            <title> {`Meu Perfil - ${CONFIG.appName}`}</title>
            <ProfileView />
        </>
    );
}
