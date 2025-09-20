import React, { useEffect, useState } from "react";
import { readLogs } from "../services/logger";
import {
  Box,
  Paper,
  Typography,
  List,
  ListItem,
  ListItemText,
} from "@mui/material";

export default function LoggerPanel() {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    setLogs(readLogs(50));
    const handler = () => setLogs(readLogs(50));
    window.addEventListener("urlshortener:log", handler);
    return () => window.removeEventListener("urlshortener:log", handler);
  }, []);

  return (
    <Box
      sx={{
        position: "fixed",
        right: 8,
        bottom: 8,
        width: 320,
        maxHeight: "40vh",
        overflow: "auto",
      }}
    >
      <Paper elevation={6} sx={{ p: 1 }}>
        <Typography variant="subtitle2">Logs</Typography>
        <List dense>
          {logs.map((l) => (
            <ListItem key={l.id} divider>
              <ListItemText
                primary={`${l.type} — ${l.shortcode || ""}`}
                secondary={new Date(l.timestamp).toLocaleTimeString()}
              />
            </ListItem>
          ))}
          {logs.length === 0 && (
            <Typography variant="body2" sx={{ p: 1 }}>
              No logs yet
            </Typography>
          )}
        </List>
      </Paper>
    </Box>
  );
}
