
import Grid from "@mui/material/Grid";
import { DashboardContent } from "src/layouts/dashboard";
import { ProfileInfoForm } from "src/features/profile/components/organisms/ProfileInfoForm";
import { ProfilePasswordForm } from "src/features/profile/components/organisms/ProfilePasswordForm";
import { ProfileAppearanceSettings } from "src/features/profile/components/organisms/ProfileAppearanceSettings";
import { ProfileLocaleSettings } from "src/features/profile/components/organisms/ProfileLocaleSettings";
import { ProfileFormatSettings } from "src/features/profile/components/organisms/ProfileFormatSettings";
import { ProfileDeleteAccount } from "src/features/profile/components/organisms/ProfileDeleteAccount";

export function ProfileView() {
    return (
        <DashboardContent sx={{ p: 1 }}>
            <Grid container spacing={1}>
                <Grid size={{ xs: 12, sm: 6 }} sx={{ display: 'flex', flexDirection: 'column' }}>
                    <ProfileInfoForm sx={{ flex: 1 }} />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }} sx={{ display: 'flex', flexDirection: 'column' }}>
                    <ProfilePasswordForm sx={{ flex: 1 }} />
                </Grid>

                <Grid size={{ xs: 12, sm: 6, lg: 4 }} sx={{ display: 'flex', flexDirection: 'column' }}>
                    <ProfileAppearanceSettings sx={{ flex: 1 }} />
                </Grid>

                <Grid size={{ xs: 12, sm: 6, lg: 4 }} sx={{ display: 'flex', flexDirection: 'column' }}>
                    <ProfileLocaleSettings sx={{ flex: 1 }} />
                </Grid>

                <Grid size={{ xs: 12, sm: 12, lg: 4 }} sx={{ display: 'flex', flexDirection: 'column' }}>
                    <ProfileFormatSettings sx={{ flex: 1 }} />
                </Grid>

                <Grid size={{ xs: 12 }}>
                    <ProfileDeleteAccount />
                </Grid>
            </Grid>
        </DashboardContent>
    );
}
