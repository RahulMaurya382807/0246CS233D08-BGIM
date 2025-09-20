import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getMapping, incrementClicks } from "../services/storage";
import { logEvent } from "../services/logger";
import { Paper, Typography, Button } from "@mui/material";

export default function RedirectHandler() {
  const { shortcode } = useParams();
  const [state, setState] = useState({ loading: true, message: "" });

  useEffect(() => {
    (async () => {
      const map = getMapping(shortcode);
      if (!map) {
        setState({ loading: false, message: "Shortcode not found" });
        return;
      }
      const now = new Date();
      const expires = new Date(map.expiresAt);
      if (expires < now) {
        setState({ loading: false, message: "This link has expired" });
        logEvent({ type: "redirect.expired", shortcode });
        return;
      }
      // increment clicks and log
      incrementClicks(shortcode);
      logEvent({ type: "redirect", shortcode, url: map.longUrl });
      // redirect the browser
      window.location.href = map.longUrl;
    })();
  }, [shortcode]);

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h6">Redirecting...</Typography>
      {state.message && (
        <>
          <Typography sx={{ mt: 2 }}>{state.message}</Typography>
          <Button href="/" sx={{ mt: 2 }}>
            Go home
          </Button>
        </>
      )}
    </Paper>
  );
}
