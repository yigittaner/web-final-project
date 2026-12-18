// Admin → "Messages" sekmesi: cevaplanmamış ürün soruları (en eski üstte: önce bekleyene önce cevap).
// Cevaplanan soru listeden çıkar ve sekmedeki sayaç bir azalır (onAnswered).
import { useEffect, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { Alert, Box, Button, Link, Paper, Skeleton, Stack, TextField, Typography } from "@mui/material";
import MarkChatReadOutlinedIcon from "@mui/icons-material/MarkChatReadOutlined";
import { getUnansweredQuestions, answerQuestion } from "../../services/adminService";
import { useNotify } from "../../context/NotificationContext";
import { apiErrorMessage } from "../../utils/apiError";
import { formatDate } from "../../utils/format";

const MAX_LENGTH = 1000; // Backend'deki AnswerRequest @Size(max = 1000) ile aynı

// Tek bir soru kartı: kendi cevap metnini ve gönderim durumunu kendisi tutar
function QuestionCard({ question, onAnswered }) {
  const notify = useNotify();
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim()) {
      setError("Write an answer first");
      return;
    }
    setSending(true);
    try {
      await answerQuestion(question.id, text.trim());
      notify("Answer published");
      onAnswered(question.id);
    } catch (err) {
      // 409: başka bir admin (ya da başka sekme) bu arada cevaplamış olabilir
      setError(apiErrorMessage(err));
      setSending(false);
    }
  }

  return (
    <Paper variant="outlined" sx={{ p: 2.5 }}>
      <Stack direction="row" sx={{ justifyContent: "space-between", flexWrap: "wrap", gap: 1 }}>
        <Link component={RouterLink} to={`/products/${question.productId}`} underline="hover" sx={{ fontWeight: 600 }}>
          {question.productName}
        </Link>
        <Typography variant="caption" color="text.secondary">
          {question.askedBy} · {formatDate(question.createdAt)}
        </Typography>
      </Stack>
      <Typography sx={{ mt: 1, mb: 2 }}>{question.questionText}</Typography>

      <Box component="form" onSubmit={handleSubmit} noValidate>
        <TextField
          fullWidth multiline minRows={2} label="Your answer" value={text}
          onChange={(e) => { setText(e.target.value); setError(""); }}
          error={!!error} helperText={error || `${text.length}/${MAX_LENGTH}`}
          slotProps={{ htmlInput: { maxLength: MAX_LENGTH } }}
        />
        <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 1 }}>
          <Button type="submit" variant="contained" disabled={sending}>
            {sending ? "Sending..." : "Publish answer"}
          </Button>
        </Box>
      </Box>
    </Paper>
  );
}

export default function QuestionsInbox({ onAnswered }) {
  const [questions, setQuestions] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getUnansweredQuestions()
      .then(setQuestions)
      .catch((err) => setError(apiErrorMessage(err)));
  }, []);

  function handleAnswered(id) {
    setQuestions((list) => list.filter((q) => q.id !== id));
    onAnswered?.();
  }

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!questions) return <Skeleton variant="rounded" height={200} />;

  if (questions.length === 0) {
    return (
      <Box sx={{ textAlign: "center", py: 8 }}>
        <MarkChatReadOutlinedIcon sx={{ fontSize: 56, color: "text.secondary" }} />
        <Typography variant="h6" sx={{ mt: 1 }}>All caught up</Typography>
        <Typography color="text.secondary">Every customer question has an answer.</Typography>
      </Box>
    );
  }

  return (
    <Stack spacing={2}>
      {questions.map((q) => <QuestionCard key={q.id} question={q} onAnswered={handleAnswered} />)}
    </Stack>
  );
}
