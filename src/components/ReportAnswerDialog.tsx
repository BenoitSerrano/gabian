import { useState } from 'react';
import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControl,
    FormControlLabel,
    FormLabel,
    Radio,
    RadioGroup,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import { api, useApiCall } from '../lib/api';
import { useAlert } from '../lib/alert';
import { GENDER_OPTIONS, guessGender } from '../lib/genders';
import { directionType, genderType, languageType, natureType } from '../types';

/**
 * Signalement d'une mauvaise réponse que l'utilisateur estime correcte. Pour un nom, il
 * précise le genre (pré-rempli d'après l'article tapé). Un admin examinera le signalement.
 */
function ReportAnswerDialog(props: {
    open: boolean;
    onClose: () => void;
    onReported: () => void;
    wordId: string;
    direction: directionType;
    answer: string;
    answerLanguage: languageType;
    nature: natureType;
}) {
    const isNoun = props.nature === 'noun';
    const [gender, setGender] = useState<genderType | null>(() =>
        guessGender(props.answerLanguage, props.answer),
    );
    const [comment, setComment] = useState('');
    const { displayAlert } = useAlert();

    const reportApiCall = useApiCall({
        apiCall: api.reportAnswer,
        onSuccess: () => {
            displayAlert({ variant: 'success', text: 'Merci ! Ton signalement sera examiné.' });
            props.onReported();
        },
    });

    return (
        <Dialog
            open={props.open}
            onClose={props.onClose}
            aria-labelledby="report-answer-title"
            maxWidth="xs"
            fullWidth
        >
            <form
                onSubmit={(event) => {
                    event.preventDefault();
                    submit();
                }}
            >
                <DialogTitle id="report-answer-title">Signaler ma réponse</DialogTitle>
                <DialogContent>
                    <Stack spacing={4}>
                        <Typography color="text.secondary">
                            Tu penses que ta réponse aurait dû être acceptée ? Un admin va
                            l’examiner.
                        </Typography>
                        <TextField
                            label="Ta réponse"
                            value={props.answer}
                            slotProps={{
                                htmlInput: { readOnly: true, lang: props.answerLanguage },
                            }}
                        />
                        {isNoun && (
                            <FormControl required>
                                <FormLabel id="report-gender-label">Genre du mot</FormLabel>
                                <RadioGroup
                                    row
                                    aria-labelledby="report-gender-label"
                                    value={gender ?? ''}
                                    onChange={(event) =>
                                        setGender(event.target.value as genderType)
                                    }
                                >
                                    {GENDER_OPTIONS[props.answerLanguage].map((option) => (
                                        <FormControlLabel
                                            key={option.gender}
                                            value={option.gender}
                                            control={<Radio />}
                                            label={option.label}
                                        />
                                    ))}
                                </RadioGroup>
                            </FormControl>
                        )}
                        <TextField
                            label="Commentaire (facultatif)"
                            placeholder="Par exemple : c’est un synonyme courant"
                            multiline
                            minRows={2}
                            value={comment}
                            onChange={(event) => setComment(event.target.value)}
                            slotProps={{ htmlInput: { maxLength: 500 } }}
                        />
                    </Stack>
                </DialogContent>
                <DialogActions sx={{ px: 6, pb: 6 }}>
                    <Button onClick={props.onClose}>Annuler</Button>
                    <Button
                        type="submit"
                        variant="contained"
                        loading={reportApiCall.isLoading}
                        disabled={isNoun && !gender}
                    >
                        Envoyer
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );

    function submit() {
        if (isNoun && !gender) {
            return;
        }
        reportApiCall.perform({
            wordId: props.wordId,
            direction: props.direction,
            answer: props.answer,
            gender: isNoun ? gender : null,
            comment: comment.trim(),
        });
    }
}

export { ReportAnswerDialog };
