import { useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Layout from "../components/Layout";
import { useLanguage } from "../i18n/LanguageContext";

export default function PrivacyPolicy() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  return (
    <Layout showFooter={false}>
      <Box sx={{ width: "100%", px: 2, pb: 2, display: "flex", flexDirection: "column", gap: 2 }}>
        <Typography variant="h4" sx={{ color: "#fff", fontWeight: 800, mt: 1 }}>
          {t.menuPrivacy}
        </Typography>

        {/* Mismo look que las secciones de la Home ("¿Qué es Minados?",
            "¿Cómo jugar?", FAQ) — una card oscura translúcida por sección,
            en vez de inventar un estilo nuevo solo para esta página. */}
        {t.privacySections.map((section) => (
          <Box key={section.heading} component="section" sx={{ backgroundColor: "rgba(0,0,0,0.18)", borderRadius: 4, px: 2, py: 2.5 }}>
            <Typography variant="h6" sx={{ fontWeight: 800, color: "#fff", mb: 1 }}>
              {section.heading}
            </Typography>
            <Typography sx={{ color: "rgba(255,255,255,0.85)", lineHeight: 1.7 }}>
              {section.body}
            </Typography>
          </Box>
        ))}

        <Button onClick={() => navigate("/")} sx={{ color: "#fff", alignSelf: "center" }}>
          {t.backHome}
        </Button>
      </Box>
    </Layout>
  );
}
