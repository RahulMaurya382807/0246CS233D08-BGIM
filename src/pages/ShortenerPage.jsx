import React, { useState } from "react";
import {
  Box,
  Paper,
  Grid,
  TextField,
  Button,
  Typography,
  Snackbar,
  Alert,
  IconButton,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import { isValidUrlCandidate } from "../utils/validation";
import {
  isValidCustomShortcode,
  generateUniqueShortcode,
} from "../utils/shortcode";
import { saveMapping, getMapping } from "../services/storage";
import { logEvent } from "../services/logger";

const DEFAULT_VALIDITY = 30; // minutes

function newRow() {
  return { longUrl: "", validity: "", custom: "" };
}

export default function ShortenerPage() {
  const [rows, setRows] = useState([newRow()]);
  const [snack, setSnack] = useState(null);
  const [results, setResults] = useState([]); // created items

  function addRow() {
    if (rows.length >= 5) {
      setSnack({ severity: "warning", message: "Max 5 URLs at a time" });
      return;
    }
    setRows([...rows, newRow()]);
  }
  function removeRow(i) {
    const copy = rows.slice();
    copy.splice(i, 1);
    setRows(copy.length ? copy : [newRow()]);
  }
  function updateRow(i, key, val) {
    const copy = rows.slice();
    copy[i] = { ...copy[i], [key]: val };
    setRows(copy);
  }

  function copyToClipboard(text) {
    navigator.clipboard
      ?.writeText(text)
      .then(() => {
        setSnack({ severity: "success", message: "Copied to clipboard" });
      })
      .catch(() => {
        setSnack({ severity: "error", message: "Copy failed" });
      });
  }

  function handleSubmit() {
    const created = [];
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const url = r.longUrl?.trim();
      if (!isValidUrlCandidate(url)) {
        setSnack({ severity: "error", message: `Row ${i + 1}: Invalid URL` });
        return;
      }
      let validityMinutes = parseInt(r.validity);
      if (isNaN(validityMinutes) || validityMinutes <= 0)
        validityMinutes = DEFAULT_VALIDITY;

      const now = new Date();
      let shortcode = null;
      const requested = r.custom?.trim();
      if (requested) {
        if (!isValidCustomShortcode(requested)) {
          setSnack({
            severity: "error",
            message: `Row ${i + 1}: Invalid custom shortcode`,
          });
          return;
        }
        if (getMapping(requested)) {
          setSnack({
            severity: "error",
            message: `Row ${i + 1}: Shortcode '${requested}' already in use`,
          });
          return;
        }
        shortcode = requested;
      } else {
        shortcode = generateUniqueShortcode();
      }

      const mapping = {
        longUrl: url,
        createdAt: now.toISOString(),
        validityMinutes,
        expiresAt: new Date(
          now.getTime() + validityMinutes * 60000
        ).toISOString(),
        clicks: 0,
        custom: !!requested,
      };

      saveMapping(shortcode, mapping);
      logEvent({ type: "ui.create", shortcode, longUrl: url, validityMinutes });
      created.push({ shortcode, ...mapping });
    }

    setResults(created);
    setSnack({
      severity: "success",
      message: `Created ${created.length} short URL(s)`,
    });
  }

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        Shorten URLs
      </Typography>

      {rows.map((r, i) => (
        <Grid container spacing={2} key={i} alignItems="center" sx={{ mb: 1 }}>
          <Grid item xs={12} md={6}>
            <TextField
              label={`Original URL #${i + 1}`}
              fullWidth
              value={r.longUrl}
              onChange={(e) => updateRow(i, "longUrl", e.target.value)}
              placeholder="https://example.com/..."
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <TextField
              label="Validity (minutes)"
              fullWidth
              value={r.validity}
              onChange={(e) => updateRow(i, "validity", e.target.value)}
              placeholder={`${DEFAULT_VALIDITY}`}
            />
          </Grid>
          <Grid item xs={6} md={2}>
            <TextField
              label="Preferred shortcode (optional)"
              fullWidth
              value={r.custom}
              onChange={(e) => updateRow(i, "custom", e.target.value)}
              placeholder="abc123"
            />
          </Grid>
          <Grid item xs={12} md={1}>
            <IconButton
              color="primary"
              onClick={() => removeRow(i)}
              aria-label="remove"
            >
              <RemoveIcon />
            </IconButton>
          </Grid>
        </Grid>
      ))}

      <Box sx={{ display: "flex", gap: 1, my: 2 }}>
        <Button variant="outlined" startIcon={<AddIcon />} onClick={addRow}>
          Add Row
        </Button>
        <Button variant="contained" onClick={handleSubmit}>
          Create
        </Button>
      </Box>

      {results.length > 0 && (
        <Box sx={{ mt: 2 }}>
          <Typography variant="h6">Results</Typography>
          {results.map((res, idx) => {
            const shortUrl = `${window.location.origin}/${res.shortcode}`;
            return (
              <Paper key={idx} sx={{ p: 1, my: 1 }}>
                <Grid container alignItems="center">
                  <Grid item xs={10}>
                    <Typography>
                      <strong>Short:</strong>{" "}
                      <a href={shortUrl} target="_blank" rel="noreferrer">
                        {shortUrl}
                      </a>
                    </Typography>
                    <Typography variant="body2">
                      <strong>Original:</strong> {res.longUrl}
                    </Typography>
                    <Typography variant="body2">
                      Expires: {new Date(res.expiresAt).toLocaleString()}
                    </Typography>
                  </Grid>
                  <Grid item xs={2}>
                    <IconButton
                      onClick={() => copyToClipboard(shortUrl)}
                      aria-label="copy"
                    >
                      <ContentCopyIcon />
                    </IconButton>
                  </Grid>
                </Grid>
              </Paper>
            );
          })}
        </Box>
      )}

      <Snackbar
        open={!!snack}
        autoHideDuration={3500}
        onClose={() => setSnack(null)}
      >
        {snack && (
          <Alert severity={snack.severity} onClose={() => setSnack(null)}>
            {snack.message}
          </Alert>
        )}
      </Snackbar>
    </Paper>
  );
}
