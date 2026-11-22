
import { Card, CardHeader, CardContent, Divider, List, ListItemButton, ListItemIcon, ListItemText, Box } from "@mui/material";
import { useTranslation } from "react-i18next";
import { useNavigate, useLocation } from "react-router-dom";
import { _langs } from "src/_mock";
import {
    DEFAULT_LANG,
    SUPPORTED_LANGS,
    SupportedLang,
    getLang,
    getPath,
    getRouteKeyFromSegment,
} from "src/routes/paths";

export function ProfileLanguageSettings() {
    const { t, i18n } = useTranslation();
    const navigate = useNavigate();
    const location = useLocation();

    const handleChangeLang = (nextLang: string) => {
        if (!SUPPORTED_LANGS.includes(nextLang as SupportedLang)) {
            i18n.changeLanguage(nextLang);
            return;
        }
        const newLang = nextLang as SupportedLang;
        const currentLangCode = getLang(i18n.language);
        const parts = location.pathname.replace(/^\//, "").split("/");
        const segment = currentLangCode === DEFAULT_LANG ? (parts[0] ?? "") : (parts[1] ?? "");
        const routeKey = getRouteKeyFromSegment(currentLangCode, segment);
        const newPath = routeKey ? getPath(newLang, routeKey) : getPath(newLang, "home");
        const search = location.search ?? "";
        const hash = location.hash ?? "";
        i18n.changeLanguage(newLang);
        navigate(`${newPath}${search}${hash}`, { replace: true });
    };

    return (
        <Card sx={{ border: `1px solid var(--layout-nav-border-color)` }}>
            <CardHeader title={t('profile.language.title')} />
            <Divider />
            <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
                <List disablePadding>
                    {_langs.map((option) => (
                        <ListItemButton
                            key={option.value}
                            selected={option.value === i18n.language}
                            onClick={() => handleChangeLang(option.value)}
                        >
                            <ListItemIcon sx={{ mr: 1, minWidth: 'unset' }}>
                                <Box
                                    component="img"
                                    alt={option.label}
                                    src={option.icon}
                                    sx={{ width: 26, height: 22, borderRadius: 0.5, objectFit: "cover" }}
                                />
                            </ListItemIcon>
                            <ListItemText primary={option.label} />
                        </ListItemButton>
                    ))}
                </List>
            </CardContent>
        </Card>
    );
}
