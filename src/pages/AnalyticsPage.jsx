import React, { useState, useEffect } from "react";
import { allMappingsArray, deleteMapping } from "../services/storage";
import {
  Box,
  Paper,
  Typography,
  TableContainer,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  IconButton,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";

export default function AnalyticsPage() {
  const [items, setItems] = useState([]);

  function load() {
    setItems(allMappingsArray());
  }

  useEffect(() => {
    load();
    window.addEventListener("urlshortener:log", load);
    return () => window.removeEventListener("urlshortener:log", load);
  }, []);

  function handleDelete(code) {
    if (!window.confirm(`Delete ${code}?`)) return;
    deleteMapping(code);
    load();
  }

  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="h5" gutterBottom>
        Analytics
      </Typography>
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Short</TableCell>
              <TableCell>Original</TableCell>
              <TableCell>Clicks</TableCell>
              <TableCell>Expires</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((it) => (
              <TableRow key={it.shortcode}>
                <TableCell>
                  <a href={`/${it.shortcode}`} target="_blank" rel="noreferrer">
                    {it.shortcode}
                  </a>
                </TableCell>
                <TableCell>
                  <a href={it.longUrl} target="_blank" rel="noreferrer">
                    {it.longUrl}
                  </a>
                </TableCell>
                <TableCell>{it.clicks || 0}</TableCell>
                <TableCell>{new Date(it.expiresAt).toLocaleString()}</TableCell>
                <TableCell>
                  <IconButton onClick={() => handleDelete(it.shortcode)}>
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
            {items.length === 0 && (
              <TableRow>
                <TableCell colSpan={5}>
                  <Typography>No data yet</Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}
