// Ürün detay sayfasındaki "Questions & answers" bölümü:
// herkes soruları ve cevapları görür; giriş yapan kullanıcı yeni soru sorabilir.
import { useEffect, useState } from "react";
import { Link as RouterLink, useLocation } from "react-router-dom";
import {
  Alert, Box, Button, Chip, Divider, Paper, Skeleton, Stack, TextField, Typography,
} from "@mui/material";
import QuestionAnswerOutlinedIcon from "@mui/icons-material/QuestionAnswerOutlined";
import { getQuestions, askQuestion } from "../services/productService";
import { useAuth } from "../context/AuthContext";
import { useNotify } from "../context/NotificationContext";
import { apiErrorMessage } from "../utils/apiError";
import { formatDate } from "../utils/format";

const MAX_LENGTH = 1000; // Backend'deki @Size(max = 1000) ile aynı

export default function ProductQuestions({ productId }) {
  const { user } = useAuth();
  const notify = useNotify();
  const location = useLocation();

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getQuestions(productId)
      .then(setQuestions)
      .catch(() => setQuestions([]))
      .finally(() => setLoading(false));
  }, [productId]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim()) {
      setError("Write your question first.");
      return;
    }
    setSending(true);
    setError("");
    try {
      const created = await askQuestion(productId, text.trim());
      setQuestions((prev) => [created, ...prev]); // Yeni soru listenin en üstüne
      setText("");
      notify("Question sent. We'll answer it soon.");
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setSending(false);
    }
  }

  return (
    <Box sx={{ mt: 6 }}>
      <Typography variant="h5" sx={{ fontWeight: 700, display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
        <QuestionAnswerOutlinedIcon color="primary" /> Questions &amp; answers
        {!loading && <Chip size="small" label={questions.length} />}
      </Typography>

      {/* Soru sorma formu: sadece giriş yapmış kullanıcıya */}
      <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
        {user ? (
          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              fullWidth multiline minRows={2} placeholder="Is this tent suitable for winter camping?"
              label="Ask a question about this product"
              value={text} onChange={(e) => { setText(e.target.value); setError(""); }}
              error={!!error} helperText={error || `${text.length}/${MAX_LENGTH}`}
              slotProps={{ htmlInput: { maxLength: MAX_LENGTH } }}
            />
            <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 1 }}>
              <Button type="submit" variant="contained" disabled={sending}>
                {sending ? "Sending..." : "Ask question"}
              </Button>
            </Box>
          </Box>
        ) : (
          <Typography color="text.secondary">
            Have a question?{" "}
            <Button component={RouterLink} to="/login" state={{ from: location }} size="small">
              Sign in to ask
            </Button>
          </Typography>
        )}
      </Paper>

      {loading && <Skeleton variant="rounded" height={80} />}

      {!loading && questions.length === 0 && (
        <Alert severity="info" variant="outlined">No questions yet. Be the first to ask.</Alert>
      )}

      <Stack divider={<Divider flexItem />} spacing={2}>
        {questions.map((q) => (
          <Box key={q.id}>
            <Typography sx={{ fontWeight: 600 }}>Q: {q.questionText}</Typography>
            <Typography variant="caption" color="text.secondary">
              {q.askedBy} · {formatDate(q.createdAt)}
            </Typography>
            {q.answered ? (
              <Box sx={{ mt: 1, pl: 2, borderLeft: 3, borderColor: "primary.main" }}>
                <Typography>A: {q.answerText}</Typography>
                <Typography variant="caption" color="text.secondary">
                  TNR Camping team · {formatDate(q.answeredAt)}
                </Typography>
              </Box>
            ) : (
              <Chip label="Awaiting answer" size="small" variant="outlined" sx={{ mt: 1 }} />
            )}
          </Box>
        ))}
      </Stack>
    </Box>
  );
}
